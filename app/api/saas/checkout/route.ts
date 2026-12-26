import { NextResponse } from "next/server";

import { AVISO_PAGAMENTO, registrarAceite } from "@/lib/aceite-servidor";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createAdminClient, getUserFromRequest, logAudit, stripeReq } from "@/lib/saas";

export const runtime = "nodejs";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://gitanalytica.sysresearch.com.br";

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  if (!(await rateLimit(`checkout:${clientIp(req)}`, 10, 60_000)).ok) return NextResponse.json({ error: "Muitas tentativas. Espere um minuto." }, { status: 429 });

  const { slug, cycle, aceite } = await req.json().catch(() => ({}));
  if (aceite !== true) return NextResponse.json({ error: "Aceite os termos para continuar." }, { status: 400 });
  if (typeof slug !== "string" || !slug || slug === "free") return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  const interval = cycle === "year" ? "year" : "month";

  const admin = createAdminClient();
  const { data: plan } = await admin.from("app_plans").select("*").eq("slug", slug).maybeSingle();
  if (!plan) return NextResponse.json({ error: "plan_not_found" }, { status: 404 });
  const amount = interval === "year" ? plan.price_year : plan.price_month;
  if (!amount || amount <= 0) return NextResponse.json({ error: "invalid_amount" }, { status: 400 });
  const priceId = interval === "year" ? plan.stripe_price_year : plan.stripe_price_month;

  // reaproveita customer existente
  const { data: sub } = await admin.from("app_subscriptions").select("stripe_customer_id,stripe_subscription_id,status").eq("user_id", user.id).maybeSingle();
  if (sub?.stripe_subscription_id && ["active", "trialing", "past_due"].includes(sub.status))
    return NextResponse.json({ error: "Você já tem uma assinatura. Use o botão Gerenciar para trocar de plano." }, { status: 409 });

  const params: Record<string, string> = {
    mode: "subscription",
    "line_items[0][quantity]": "1",
    // usa o preço de catálogo (produto com descrição) quando disponível; senão price_data inline
    ...(priceId
      ? { "line_items[0][price]": priceId }
      : {
          "line_items[0][price_data][currency]": "brl",
          "line_items[0][price_data][unit_amount]": String(amount),
          "line_items[0][price_data][recurring][interval]": interval,
          "line_items[0][price_data][product_data][name]": `GitAnalytica ${plan.name} (${interval === "year" ? "anual" : "mensal"})`,
        }),
    success_url: `${APP_URL}/assinatura?success=1`,
    cancel_url: `${APP_URL}/assinatura?canceled=1`,
    allow_promotion_codes: "true",
    "custom_text[submit][message]": AVISO_PAGAMENTO.assinatura,
    "metadata[user_id]": user.id,
    "metadata[slug]": slug,
    "metadata[cycle]": interval,
    "metadata[app]": "gitanalytica",
    "subscription_data[metadata][user_id]": user.id,
    "subscription_data[metadata][slug]": slug,
  };
  if (sub?.stripe_customer_id) params["customer"] = sub.stripe_customer_id;
  else params["customer_email"] = user.email || "";

  await registrarAceite(admin, user, `pagamento:${slug}`);
  const session = await stripeReq("checkout/sessions", "POST", params);
  if (!session?.url) {
    console.error("checkout", session?.error?.code);
    return NextResponse.json({ error: "Não foi possível abrir o pagamento agora." }, { status: 502 });
  }

  await logAudit({ actor: user.email, actor_id: user.id, action: "billing.checkout", target: slug, detail: { cycle: interval } });
  return NextResponse.json({ url: session.url });
}
