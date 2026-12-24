import { randomBytes } from "node:crypto";

import { NextResponse } from "next/server";

import { createAdminClient, getAccessForUser, getUserFromRequest, logAudit } from "@/lib/saas";

export const runtime = "nodejs";

/** Dashboards compartilhados (Team+): GET lista · POST cria · DELETE remove. */
export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.shared_dashboards) return NextResponse.json({ error: "plan_required", feature: "shared_dashboards", plan: access.plan_slug }, { status: 402 });
  const admin = createAdminClient();
  const { data } = await admin
    .from("shared_dashboards")
    .select("id,token,title,kind,active,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  return NextResponse.json({ shares: data ?? [] });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.shared_dashboards) return NextResponse.json({ error: "plan_required", feature: "shared_dashboards", plan: access.plan_slug }, { status: 402 });

  const body = await req.json().catch(() => ({}));
  const title = String(body.title || "Métricas do time").slice(0, 80);
  const kind = body.kind === "dora" ? "dora" : "overview";

  const admin = createAdminClient();
  const { count } = await admin.from("shared_dashboards").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("active", true);
  if ((count ?? 0) >= 20) return NextResponse.json({ error: "too_many_shares" }, { status: 400 });

  const token = randomBytes(16).toString("hex");
  const { data, error } = await admin
    .from("shared_dashboards")
    .insert({ user_id: user.id, token, title, kind })
    .select("id,token,title,kind,active,created_at")
    .single();
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });
  await logAudit({ actor: user.email, actor_id: user.id, action: "share.create", target: token });
  return NextResponse.json({ ok: true, share: data });
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });
  const admin = createAdminClient();
  await admin.from("shared_dashboards").delete().eq("id", id).eq("user_id", user.id);
  await logAudit({ actor: user.email, actor_id: user.id, action: "share.delete", target: id });
  return NextResponse.json({ ok: true });
}
