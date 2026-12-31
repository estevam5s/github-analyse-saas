import Link from "next/link";
import { BarChart3 } from "lucide-react";

import { ConnectGitHub } from "@/components/dashboard/connect-github";
import { BarRow, PageTitle, Panel, PanelHeader, Stat } from "@/components/dashboard/ui";
import { Upsell } from "@/components/dashboard/upsell";
import { Colunas, Linha } from "@/components/painel/graficos";
import { diasDesde, haQuanto } from "@/lib/atividade";
import { getUserGitHub } from "@/lib/gh-server";
import { aggregateRepos } from "@/lib/github";
import { quadro } from "@/lib/numeros";
import { agrupar, hojeSP, lerPeriodo } from "@/lib/periodo";
import { getAccessForUser } from "@/lib/saas";
import { createSupabaseServer } from "@/lib/supabase/server";
import { fmtInt } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata = { title: "Analytics" };

/** O retrato da carteira de repositórios. O que muda dia a dia fica na Visão geral e no Explorar. */
export default async function AnalyticsPage() {
  const { data: { user } } = await (await createSupabaseServer()).auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);
  if (!access.limits.advanced_analytics) return <><PageTitle title="Analytics" desc="A sua carteira de repositórios em números." /><Upsell feature="Analytics avançado" plan={access.plan_slug} required="starter" /></>;
  const gh = await getUserGitHub(user!.id);
  if (!gh) return <><PageTitle title="Analytics" desc="Ligue o GitHub para ver as suas métricas." /><ConnectGitHub /></>;

  const p = lerPeriodo({ p: "365" }, access.limits.history_days);
  const [repos, col] = await Promise.all([gh.client.listRepos(), gh.client.contribuicoes(p.de, p.ate)]);
  const m = aggregateRepos(repos), q = col && quadro(col, p.de, p.ate);
  const mes = (v: number[]) => agrupar(q!.dias, v, "mes").map((x) => ({ rotulo: x.rotulo, dica: x.dica, n: x.n }));
  const faixas = [["Hoje", 0, 0], ["7 dias", 1, 7], ["30 dias", 8, 30], ["90 dias", 31, 90], ["1 ano", 91, 365], ["Mais", 366, 1e9]].map(([rotulo, a, b]) => ({ rotulo: String(rotulo), dica: rotulo === "Mais" ? "Há mais de um ano" : rotulo === "Hoje" ? "Hoje" : `Até ${rotulo}`, n: repos.filter((r) => { const d = diasDesde(r.pushed_at); return d >= Number(a) && d <= Number(b); }).length }));
  const anos = [...repos.reduce((x, r) => x.set(r.created_at.slice(0, 4), (x.get(r.created_at.slice(0, 4)) ?? 0) + 1), new Map<string, number>())].sort().map(([a, n]) => ({ rotulo: a, dica: `Criados em ${a}`, n }));
  const donos = [...repos.reduce((x, r) => x.set(r.owner.login, (x.get(r.owner.login) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const pesados = [...repos].sort((a, b) => b.size - a.size).slice(0, 8), estrelas = m.byStars.filter((r) => r.stargazers_count > 0).slice(0, 8);
  const mb = (kb: number) => (kb >= 1_048_576 ? `${(kb / 1_048_576).toFixed(1).replace(".", ",")} GB` : `${fmtInt(Math.round(kb / 1024))} MB`);
  const lista = (l: typeof repos, v: (r: (typeof repos)[0]) => string) => <ul className="px-4 pb-3">{l.map((r) => <li key={r.id} className="flex justify-between gap-3 py-1.5 text-[13.5px]"><Link href={`/dashboard/repositorios/${r.full_name}`} className="pn-link truncate">{r.full_name}</Link><b className="shrink-0 font-semibold tabular-nums">{v(r)}</b></li>)}</ul>;

  return (
    <>
      <PageTitle icone={<BarChart3 />} title="Analytics" desc="O retrato dos seus repositórios"><div className="pn-topo"><Link href="/dashboard/ao-vivo" className="sx-chip claro">Ao vivo</Link><Link href="/dashboard/explorar" className="sx-chip forte bg-ink">Nova exploração</Link></div></PageTitle>
      <div className="sx-stats grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <Stat label="Repositórios" value={fmtInt(m.totalRepos)} sub={`${fmtInt(m.privateRepos)} privados`} /><Stat label="Estrelas" value={fmtInt(m.stars)} /><Stat label="Forks recebidos" value={fmtInt(m.forksCount)} />
        <Stat label="Issues e PRs abertos" value={fmtInt(m.openIssues)} /><Stat label="Arquivados" value={fmtInt(m.archived)} /><Stat label="Parados" value={fmtInt(repos.filter((r) => !r.archived && diasDesde(r.pushed_at) > 180).length)} sub="mais de 180 dias" />
      </div>
      <div className="mt-3 grid gap-3 xl:grid-cols-3">
        {q && <Panel className="min-w-0 p-4 xl:col-span-2"><h2 className="sx-tit">Contribuições por mês</h2><p className="mb-3 mt-1 text-[21px] font-[680] tabular-nums tracking-tight">{fmtInt(q.totais.total)}</p><Linha atual={mes(q.series.total)} nomes={[p.dias === 365 ? "Últimos 365 dias" : `Últimos ${p.dias} dias`]} unidade="Contribuições" aberto /></Panel>}
        <Panel className="p-4"><h2 className="sx-tit mb-4">Último envio de cada repositório</h2><Colunas unidade="Repositórios" pontos={faixas} altura={250} /></Panel>
        <Panel className="p-4"><h2 className="sx-tit mb-2">Linguagens</h2><p className="mb-1 text-[12.5px] text-mute">Pelo tamanho dos repositórios, contando a linguagem principal de cada um</p>{m.topLanguages.map((l) => <BarRow key={l.name} label={l.name} value={l.bytes} max={m.topLanguages[0].bytes} suffix={`${String(l.pct).replace(".", ",")}%`} />)}</Panel>
        <Panel className="p-4"><h2 className="sx-tit mb-2">Repositórios por dono</h2>{donos.map(([n, v]) => <BarRow key={n} label={n} value={v} max={donos[0][1]} suffix={fmtInt(v)} />)}</Panel>
        <Panel className="p-4"><h2 className="sx-tit mb-4">Criados em cada ano</h2><Colunas unidade="Repositórios" pontos={anos} altura={250} /></Panel>
        <Panel><PanelHeader title="Mais estrelas" />{estrelas.length ? lista(estrelas, (r) => fmtInt(r.stargazers_count)) : <p className="pn-vazio">Nenhum repositório com estrela ainda</p>}</Panel>
        <Panel><PanelHeader title="Mais pesados" />{lista(pesados, (r) => mb(r.size))}</Panel>
        <Panel><PanelHeader title="Parados há mais tempo" />{m.staleRepos.length ? lista([...repos].filter((r) => !r.archived).sort((a, b) => Date.parse(a.pushed_at) - Date.parse(b.pushed_at)).slice(0, 8), (r) => haQuanto(r.pushed_at)) : <p className="pn-vazio">Todos receberam código há menos de 180 dias</p>}</Panel>
      </div>
      <p className="mt-4 text-[12.5px] text-mute">Atualizado em {hojeSP().split("-").reverse().join("/")}. As listas usam os repositórios que a sua ligação com o GitHub alcança.</p>
    </>
  );
}
