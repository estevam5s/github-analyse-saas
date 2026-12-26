import { NextResponse } from "next/server";

import { createAdminClient, getAccessForUser, getUserFromRequest, logAudit } from "@/lib/saas";

export const runtime = "nodejs";

/** White-label (Enterprise): GET config · POST upsert. */
export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.white_label) return NextResponse.json({ error: "plan_required", feature: "white_label", plan: access.plan_slug }, { status: 402 });
  const admin = createAdminClient();
  const { data } = await admin.from("whitelabel_settings").select("brand_name,logo_url,accent_color,hide_badge").eq("user_id", user.id).maybeSingle();
  return NextResponse.json({ settings: data ?? { brand_name: "", logo_url: "", accent_color: "", hide_badge: false } });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.white_label) return NextResponse.json({ error: "plan_required", feature: "white_label", plan: access.plan_slug }, { status: 402 });

  const body = await req.json().catch(() => ({}));
  const settings = {
    user_id: user.id,
    brand_name: String(body.brand_name || "").slice(0, 60) || null,
    logo_url: /^https:\/\/[^\s"'<>]{4,290}$/.test(String(body.logo_url || "")) ? String(body.logo_url) : null,
    accent_color: /^#[0-9a-fA-F]{3,8}$/.test(String(body.accent_color || "")) ? body.accent_color : null,
    hide_badge: !!body.hide_badge,
    updated_at: new Date().toISOString(),
  };
  const admin = createAdminClient();
  const { error } = await admin.from("whitelabel_settings").upsert(settings);
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });
  await logAudit({ actor: user.email, actor_id: user.id, action: "whitelabel.update" });
  return NextResponse.json({ ok: true });
}
