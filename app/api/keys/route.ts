import { createHash, randomBytes } from "node:crypto";

import { NextResponse } from "next/server";

import { createAdminClient, getAccessForUser, getUserFromRequest, logAudit } from "@/lib/saas";

export const runtime = "nodejs";

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** Chaves de API do usuário (Pro+). A chave completa só é exibida na criação. */
export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.api_access) return NextResponse.json({ error: "plan_required", feature: "api_access", plan: access.plan_slug }, { status: 402 });
  const admin = createAdminClient();
  const { data } = await admin
    .from("user_api_keys")
    .select("id,name,prefix,active,last_used_at,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  return NextResponse.json({ keys: data ?? [] });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.api_access) return NextResponse.json({ error: "plan_required", feature: "api_access", plan: access.plan_slug }, { status: 402 });

  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "Chave").slice(0, 60);

  const admin = createAdminClient();
  const { count } = await admin.from("user_api_keys").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("active", true);
  if ((count ?? 0) >= 10) return NextResponse.json({ error: "too_many_keys" }, { status: 400 });

  const secret = `gan_${randomBytes(24).toString("hex")}`;
  const { data, error } = await admin
    .from("user_api_keys")
    .insert({ user_id: user.id, name, prefix: secret.slice(0, 12) + "…", key_hash: sha256(secret) })
    .select("id,name,prefix,created_at")
    .single();
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });
  await logAudit({ actor: user.email, actor_id: user.id, action: "apikey.create", target: name });
  // devolve a chave completa UMA única vez
  return NextResponse.json({ ok: true, key: secret, record: data });
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });
  const admin = createAdminClient();
  await admin.from("user_api_keys").delete().eq("id", id).eq("user_id", user.id);
  await logAudit({ actor: user.email, actor_id: user.id, action: "apikey.revoke", target: id });
  return NextResponse.json({ ok: true });
}
