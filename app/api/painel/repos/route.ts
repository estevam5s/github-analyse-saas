import { NextResponse } from "next/server";

import { getUserGitHub } from "@/lib/gh-server";
import { getUserFromRequest } from "@/lib/saas";

/** Só nome, visibilidade e linguagem, para a busca do painel. */
export async function GET(req: Request) {
  const u = await getUserFromRequest(req);
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const gh = await getUserGitHub(u.id);
  const repos = gh ? await gh.client.listRepos() : [];
  return NextResponse.json({ repos: repos.map((r) => ({ nome: r.full_name, privado: r.private, lingua: r.language })) }, { headers: { "Cache-Control": "private, max-age=120" } });
}
