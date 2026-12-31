import { NextResponse } from "next/server";

import { getUserGitHub } from "@/lib/gh-server";
import { getUserFromRequest } from "@/lib/saas";

export async function GET(req: Request) {
  const u = await getUserFromRequest(req);
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const gh = await getUserGitHub(u.id);
  if (!gh?.username) return NextResponse.json({ ligado: false, total: 0, itens: [] });
  const buscas = [["pedem a sua revisão", `is:pr is:open archived:false review-requested:${gh.username}`], ["está com você", `is:issue is:open archived:false assignee:${gh.username}`]];
  const r = await Promise.all(buscas.map(([, q]) => gh.client.search(q, 10)));
  const itens = r.flatMap((x, i) => (x?.items ?? []).map((a) => ({ id: a.id, titulo: a.title, url: a.html_url, repo: a.repository_url.split("/repos/")[1] ?? "", porque: buscas[i][0] })));
  return NextResponse.json({ ligado: true, total: r.reduce((s, x) => s + (x?.total_count ?? 0), 0), itens }, { headers: { "Cache-Control": "private, max-age=60" } });
}
