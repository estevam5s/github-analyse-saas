import { NextResponse } from "next/server";

import { guardarLigacao } from "@/lib/gh-guardar";
import { ligacaoGitHub } from "@/lib/gh-server";
import { createAdminClient, getUserFromRequest, logAudit } from "@/lib/saas";

export const runtime = "nodejs";

/** Situação da ligação, para a tela dizer por que não há repositórios. */
export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const l = await ligacaoGitHub(user.id);
  return NextResponse.json({ estado: l.estado, username: "username" in l ? l.username : null }, { headers: { "Cache-Control": "no-store" } });
}

/** Conecta uma conta GitHub via Personal Access Token (PAT). */
export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { token } = await req.json().catch(() => ({}));
  if (!token || typeof token !== "string") return NextResponse.json({ error: "token_required" }, { status: 400 });

  const r = await guardarLigacao(user, token.trim(), "pat");
  if ("erro" in r) return NextResponse.json({ error: r.erro }, { status: r.status });
  return NextResponse.json(r);
}

/** Desconecta a conta GitHub. */
export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const admin = createAdminClient();
  await admin.from("github_connections").delete().eq("user_id", user.id);
  await logAudit({ actor: user.email, actor_id: user.id, action: "github.disconnect" });
  return NextResponse.json({ ok: true });
}
