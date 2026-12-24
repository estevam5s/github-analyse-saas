import { NextResponse } from "next/server";

import { createAdminClient, getAccessForUser, getUserFromRequest, logAudit } from "@/lib/saas";

export const runtime = "nodejs";

/** GET: lista membros · POST {email, role}: convida (respeita limite do plano) · DELETE {id}: remove. */
export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const admin = createAdminClient();
  const { data } = await admin
    .from("team_members")
    .select("id,email,role,status,created_at")
    .eq("owner_id", user.id)
    .order("created_at");
  const access = await getAccessForUser(user.id, user.email ?? null);
  return NextResponse.json({ members: data ?? [], limit: access.limits.members, plan: access.plan_slug });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const role = ["member", "viewer", "admin"].includes(body.role) ? body.role : "member";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  if (email === (user.email ?? "").toLowerCase()) return NextResponse.json({ error: "self_invite" }, { status: 400 });

  const access = await getAccessForUser(user.id, user.email ?? null);
  const admin = createAdminClient();
  const { count } = await admin.from("team_members").select("id", { count: "exact", head: true }).eq("owner_id", user.id);
  // o dono conta como 1 assento
  const seats = (count ?? 0) + 1;
  if (access.limits.members !== -1 && seats >= access.limits.members) {
    return NextResponse.json({ error: "member_limit", limit: access.limits.members, plan: access.plan_slug }, { status: 402 });
  }

  const { data, error } = await admin
    .from("team_members")
    .insert({ owner_id: user.id, email, role })
    .select("id,email,role,status,created_at")
    .single();
  if (error) return NextResponse.json({ error: error.code === "23505" ? "already_invited" : "db_error" }, { status: 400 });
  await logAudit({ actor: user.email, actor_id: user.id, action: "team.invite", target: email });
  return NextResponse.json({ ok: true, member: data });
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });
  const admin = createAdminClient();
  await admin.from("team_members").delete().eq("id", id).eq("owner_id", user.id);
  await logAudit({ actor: user.email, actor_id: user.id, action: "team.remove", target: id });
  return NextResponse.json({ ok: true });
}
