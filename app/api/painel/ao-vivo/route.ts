import { NextResponse } from "next/server";

import { descrever } from "@/lib/atividade";
import { getUserGitHub } from "@/lib/gh-server";
import type { GhEvento } from "@/lib/github";
import { porHora } from "@/lib/numeros";
import { hojeSP } from "@/lib/periodo";
import { getUserFromRequest } from "@/lib/saas";

export async function GET(req: Request) {
  const u = await getUserFromRequest(req);
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const gh = await getUserGitHub(u.id);
  if (!gh?.username) return NextResponse.json({ error: "github_not_connected" }, { status: 409 });
  const hoje = hojeSP();
  const [ev, dia, repos] = await Promise.all([gh.client.get<GhEvento[]>(`/users/${gh.username}/events`, { per_page: "60" }, 20), gh.client.commitsDoDia(gh.username, hoje), gh.client.listRepos()]);
  // Actions dos repositórios que receberam código há menos de um dia
  const quentes = repos.filter((r) => Date.now() - Date.parse(r.pushed_at) < 86_400_000).slice(0, 12);
  const runs = (await Promise.all(quentes.map((r) => gh.client.get<{ workflow_runs: any[] }>(`/repos/${r.full_name}/actions/runs`, { per_page: "5" }, 20)))).flatMap((x) => x?.workflow_runs ?? [])
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 15)
    .map((x) => ({ id: x.id, nome: x.name, titulo: x.display_title, repo: x.repository?.full_name ?? "", url: x.html_url, quando: x.created_at, estado: x.status === "completed" ? x.conclusion : "rodando" }));
  return NextResponse.json({
    hoje, commits: dia?.total ?? null, horas: dia ? porHora(dia.horas) : null, runs,
    enviados: repos.filter((r) => hojeSP(new Date(r.pushed_at)) === hoje).map((r) => ({ nome: r.full_name, quando: r.pushed_at })),
    eventos: (ev ?? []).map((e) => ({ e, d: descrever(e) })).filter((x) => x.d).slice(0, 30).map(({ e, d }) => ({ id: e.id, repo: e.repo.name, quando: e.created_at, ...d! })),
  }, { headers: { "Cache-Control": "no-store" } });
}
