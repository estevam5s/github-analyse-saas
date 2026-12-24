import { NextResponse } from "next/server";

import { createAdminClient, getAccessForUser, getUserFromRequest, logAudit } from "@/lib/saas";

export const runtime = "nodejs";

/** POST: solicita configuração de SSO (Team+). Abre um ticket de suporte prioritário. */
export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.sso) {
    return NextResponse.json({ error: "plan_required", feature: "sso", plan: access.plan_slug }, { status: 402 });
  }
  const body = await req.json().catch(() => ({}));
  const provider = String(body.provider || "SAML/OIDC").slice(0, 80);
  const admin = createAdminClient();
  await admin.from("saas_support_tickets").insert({
    user_id: user.id,
    email: user.email,
    subject: "SSO sob demanda",
    message: `Solicitação de SSO (${provider}) — plano ${access.plan_slug}.`,
    priority: "high",
  });
  await logAudit({ actor: user.email, actor_id: user.id, action: "sso.request", target: provider });
  return NextResponse.json({ ok: true });
}
