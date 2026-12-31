import { ConnectGitHub } from "@/components/dashboard/connect-github";
import { PageTitle } from "@/components/dashboard/ui";
import { Visao, type Extras } from "@/components/painel/visao";
import { cuidados } from "@/lib/atividade";
import { buscarDados, donoValido } from "@/lib/gh-dados";
import { getAiUsageThisMonth, ligacaoGitHub } from "@/lib/gh-server";
import { hojeSP, lerPeriodo } from "@/lib/periodo";
import { getAccessForUser } from "@/lib/saas";
import { createSupabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata = { title: "Visão geral" };

export default async function DashboardOverview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const { data: { user } } = await (await createSupabaseServer()).auth.getUser();
  const [access, gh] = await Promise.all([getAccessForUser(user!.id, user!.email ?? null), ligacaoGitHub(user!.id)]);
  if (gh.estado !== "ok") return <><PageTitle title="Visão geral" desc="Ligue o GitHub para os números aparecerem." /><ConnectGitHub falhou={typeof q.github === "string"} /></>;

  const p = lerPeriodo(q, access.limits.history_days), dono = donoValido(q.dono), login = gh.username ?? "", c = gh.client;
  const [dados, repos, cal, revisar, meus, comigo, ia] = await Promise.all([
    buscarDados(c, login, p, dono), c.listRepos(), c.calendario(),
    c.search(`is:pr is:open archived:false review-requested:${login}`, 5), c.search(`is:pr is:open archived:false author:${login}`, 5), c.search(`is:issue is:open archived:false user:${login}`, 5), getAiUsageThisMonth(user!.id),
  ]);
  const meusRepos = dono ? repos.filter((r) => r.owner.login === dono) : repos;
  const extras: Extras = {
    login, donos: [...new Set([...(dados?.donos ?? []), ...repos.map((r) => r.owner.login)])],
    repos: { total: meusRepos.length, privados: meusRepos.filter((r) => r.private).length, estrelas: meusRepos.reduce((a, r) => a + r.stargazers_count, 0), forks: meusRepos.reduce((a, r) => a + r.forks_count, 0), abertas: meusRepos.reduce((a, r) => a + r.open_issues_count, 0), arquivados: meusRepos.filter((r) => r.archived).length },
    recentes: meusRepos.slice(0, 8).map((r) => ({ nome: r.full_name, privado: r.private, lingua: r.language, quando: r.pushed_at, estrelas: r.stargazers_count })),
    semanas: cal?.viewer.contributionsCollection.contributionCalendar.weeks.map((w) => w.contributionDays.map((d) => ({ data: d.date, n: d.contributionCount }))) ?? [],
    cuidados: cuidados(meusRepos).map((x) => ({ titulo: x.titulo, porque: x.porque, n: x.repos.length, repos: x.repos.slice(0, 3).map((r) => r.full_name) })),
    fila: [["PRs pedindo a sua revisão", revisar, "/dashboard/pulls"], ["PRs seus em aberto", meus, "/dashboard/pulls"], ["Issues abertas nos seus repositórios", comigo, "/dashboard/issues"]].map(([nome, r, href]: any) => ({ nome, href, n: r?.total_count ?? null, itens: (r?.items ?? []).slice(0, 2).map((i: any) => ({ titulo: i.title, url: i.html_url, repo: i.repository_url.split("/repos/")[1] })) })),
    ia: { usado: ia, limite: access.limits.ai_per_month }, historico: access.limits.history_days,
  };
  return <Visao dados={dados} p={p} dono={dono} hoje={hojeSP()} quando={new Date().toISOString()} x={extras} />;
}
