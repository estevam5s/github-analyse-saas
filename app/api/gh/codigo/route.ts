import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { cifrar, decifrar } from "@/lib/cofre";
import { guardarLigacao } from "@/lib/gh-guardar";
import { rateLimit } from "@/lib/rate-limit";
import { getUserFromRequest } from "@/lib/saas";

export const runtime = "nodejs";

/**
 * Ligação por código (device flow do GitHub). Não passa pelo Supabase: lá, um GitHub com e-mails de
 * duas contas do GitAnalytica é recusado. O segredo do pedido fica num cookie cifrado, preso a quem pediu.
 */
const BASE = process.env.GITHUB_OAUTH_BASE || "https://github.com";
const CLIENTE = process.env.GITHUB_CLIENT_ID || "Ov23liHxWioL6feygoEk"; // público: aparece no endereço da autorização
const COOKIE = "gh-codigo";
const pedir = (caminho: string, corpo: Record<string, string>) =>
  fetch(BASE + caminho, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify({ client_id: CLIENTE, ...corpo }), cache: "no-store", signal: AbortSignal.timeout(12_000) }).then((r) => r.json()).catch(() => null);

/** Começa: devolve o código que a pessoa digita no GitHub. */
export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!(await rateLimit(`gh-codigo:${user.id}`, 10, 600_000)).ok) return NextResponse.json({ error: "muitas" }, { status: 429 });
  const d = await pedir("/login/device/code", { scope: "repo read:org read:user" });
  if (!d?.device_code) return NextResponse.json({ error: "github_fora" }, { status: 502 });
  (await cookies()).set(COOKIE, cifrar(JSON.stringify({ u: user.id, d: d.device_code })), { httpOnly: true, secure: process.env.NODE_ENV === "production" && !BASE.startsWith("http://localhost"), sameSite: "strict", path: "/api/gh/codigo", maxAge: d.expires_in });
  return NextResponse.json({ codigo: d.user_code, intervalo: d.interval, vence: d.expires_in }, { headers: { "Cache-Control": "no-store" } });
}

/** Confere se a pessoa já autorizou e, se sim, guarda a ligação. */
export async function PUT(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const jar = await cookies();
  let p: { u?: string; d?: string } = {};
  try { p = JSON.parse(decifrar(jar.get(COOKIE)?.value) ?? "{}"); } catch { /* cookie estragado: vale como vencido */ }
  if (!p.d || p.u !== user.id) return NextResponse.json({ error: "venceu" }, { status: 410 });
  const d = await pedir("/login/oauth/access_token", { device_code: p.d, grant_type: "urn:ietf:params:oauth:grant-type:device_code" });
  if (!d || d.error === "authorization_pending" || d.error === "slow_down") return NextResponse.json({ esperando: true, intervalo: d?.interval }, { status: 202 });
  jar.set(COOKIE, "", { path: "/api/gh/codigo", maxAge: 0 });
  if (!d.access_token) return NextResponse.json({ error: d.error === "access_denied" ? "negado" : "venceu" }, { status: 410 });
  const r = await guardarLigacao(user, d.access_token, "oauth");
  return "erro" in r ? NextResponse.json({ error: r.erro }, { status: r.status }) : NextResponse.json({ ok: true, username: r.username });
}
