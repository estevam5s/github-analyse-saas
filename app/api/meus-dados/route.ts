import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createAdminClient, getUserFromRequest } from "@/lib/saas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Direitos da LGPD: a pessoa baixa o que guardamos dela e registra pedidos. Tudo parte da sessão:
// nenhum identificador vem do navegador.
const TABELAS: [tabela: string, coluna: string][] = [
  ["profiles", "id"],
  ["app_subscriptions", "user_id"],
  ["app_usage", "user_id"],
  ["ai_jobs", "user_id"],
  ["github_connections", "user_id"],
  ["gh_webhooks", "user_id"],
  ["pr_reviews", "user_id"],
  ["repositories", "user_id"],
  ["vuln_scans", "user_id"],
  ["shared_dashboards", "user_id"],
  ["team_members", "owner_id"],
  ["user_api_keys", "user_id"],
  ["whitelabel_settings", "user_id"],
  ["saas_support_tickets", "user_id"],
  ["saas_audit_logs", "actor_id"],
];
const ESCONDER = /token|secret|password|senha|hash|smtp_|_key$/i; // credenciais não saem no arquivo

const ASSUNTO: Record<string, string> = {
  exclusao: "PEDIDO DE EXCLUSÃO DA CONTA (responder em 15 dias)",
  reembolso: "PEDIDO DE REEMBOLSO (7 dias de arrependimento)",
  duvida: "PEDIDO SOBRE DADOS PESSOAIS (responder em 15 dias)",
};

export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  if (!(await rateLimit(`dados:${user.id}`, 5, 3_600_000)).ok) return NextResponse.json({ error: "Muitos pedidos. Tente de novo em uma hora." }, { status: 429 });
  const db = createAdminClient();
  const dados: Record<string, unknown> = {};
  await Promise.all(TABELAS.map(async ([tabela, coluna]) => {
    const { data } = await db.from(tabela).select("*").eq(coluna, user.id).limit(20000);
    if (data?.length) dados[tabela] = data.map((l: Record<string, unknown>) => Object.fromEntries(Object.entries(l).filter(([c]) => !ESCONDER.test(c))));
  }));
  const corpo = {
    gerado_em: new Date().toISOString(),
    conta: { id: user.id, email: user.email, criada_em: user.created_at, ultimo_acesso: user.last_sign_in_at, cadastro: user.user_metadata, aceites_dos_termos: user.app_metadata?.aceites ?? [] },
    dados,
  };
  return new NextResponse(JSON.stringify(corpo, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": 'attachment; filename="meus-dados.json"', "Cache-Control": "no-store" },
  });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  if (!(await rateLimit(`pedido:${user.id}`, 5, 86_400_000)).ok || !(await rateLimit(`pedido:${clientIp(req)}`, 20, 86_400_000)).ok)
    return NextResponse.json({ error: "Você já enviou vários pedidos hoje. Já vamos responder." }, { status: 429 });
  const corpo = await req.json().catch(() => ({}));
  const assunto = Object.hasOwn(ASSUNTO, String(corpo?.acao)) ? ASSUNTO[String(corpo.acao)] : null;
  if (!assunto) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  const db = createAdminClient();
  const { error } = await db.from("feedback").insert({
    email: user.email ?? null, type: "outro", page: "/meus-dados",
    message: `${assunto}\nConta: ${user.id}\n${String(corpo?.texto ?? "").trim().slice(0, 1500)}`.trim(),
  });
  if (error) { console.error("meus-dados", error.message); return NextResponse.json({ error: "Não foi possível registrar. Escreva para contato@estevamsouza.com.br." }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
