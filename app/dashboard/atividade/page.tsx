import Link from "next/link";

import { Barras, Calendario, Curva } from "@/components/dashboard/graficos";
import { BarRow, Panel, PanelHeader, PageTitle, Stat } from "@/components/dashboard/ui";
import { comparar, descrever, haQuanto, porDiaDaSemana, sequencias } from "@/lib/atividade";
import { comGitHub } from "@/lib/painel";
import { fmtInt } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Atividade" };

const horaSP = (iso: string) => Number(new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(new Date(iso)));

export default async function AtividadePage() {
  const g = await comGitHub("Atividade");
  if (!("client" in g)) return g.tela;
  const [cal, eventos] = await Promise.all([g.client.calendario(), g.client.events(g.login)]);
  const c = cal?.viewer.contributionsCollection;
  const semanas = c?.contributionCalendar.weeks.map((w) => w.contributionDays.map((d) => ({ data: d.date, n: d.contributionCount }))) ?? [];
  const dias = semanas.flat(), seq = sequencias(dias), mes = comparar(dias, 30);
  const feitos = eventos.map((e) => ({ e, d: descrever(e) })).filter((x) => x.d);
  const repos = [...eventos.reduce((m, e) => m.set(e.repo.name, (m.get(e.repo.name) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const faixas = eventos.reduce((a, e) => { a[Math.floor(horaSP(e.created_at) / 3)]++; return a; }, Array(8).fill(0) as number[]);

  return (
    <>
      <PageTitle title="Atividade" desc={`O que @${g.login} fez no GitHub nos últimos 12 meses.`} />
      {c ? (
        <>
          <div className="sx-stats grid grid-cols-2 lg:grid-cols-5">
            <Stat label="Contribuições no ano" value={fmtInt(c.contributionCalendar.totalContributions)} sub={c.restrictedContributionsCount ? `${fmtInt(c.restrictedContributionsCount)} em privados` : undefined} />
            <Stat label="Últimos 30 dias" value={fmtInt(mes.agora)} sub={mes.variacao === null ? "sem base para comparar" : `${mes.variacao > 0 ? "+" : ""}${mes.variacao}% sobre os 30 anteriores`} />
            <Stat label="Sequência atual" value={`${seq.atual} ${seq.atual === 1 ? "dia" : "dias"}`} sub={`a maior foi de ${seq.maior}`} />
            <Stat label="Dias com atividade" value={fmtInt(seq.ativos)} sub={`de ${dias.length}`} />
            <Stat label="Melhor dia" value={fmtInt(seq.melhor?.n ?? 0)} sub={seq.melhor ? new Date(`${seq.melhor.data}T12:00:00`).toLocaleDateString("pt-BR") : undefined} />
          </div>
          <Panel className="mt-5"><PanelHeader title="Calendário" hint="cada quadrado é um dia" /><Calendario semanas={semanas} /></Panel>
          <div className="mt-3 grid gap-3 xl:grid-cols-3">
            <Panel className="xl:col-span-2"><PanelHeader title="Últimos 30 dias" hint="tracejado: os 30 dias anteriores" /><div className="px-5 pb-5"><Curva atual={dias.slice(-30).map((d) => d.n)} anterior={dias.slice(-60, -30).map((d) => d.n)} rotulos={[29, 20, 10, 0].map((n) => { const d = dias.at(-1 - n); return d ? `${d.data.slice(8)}/${d.data.slice(5, 7)}` : ""; })} unidade="Contribuições por dia" /></div></Panel>
            <Panel><PanelHeader title="Do que é feito" /><div className="px-5 pb-5">{[["Commits", c.totalCommitContributions], ["Pull requests", c.totalPullRequestContributions], ["Revisões", c.totalPullRequestReviewContributions], ["Issues", c.totalIssueContributions]].map(([n, v]) => <BarRow key={n} label={String(n)} value={Number(v)} max={Math.max(c.totalCommitContributions, c.totalPullRequestContributions, c.totalPullRequestReviewContributions, c.totalIssueContributions, 1)} suffix={fmtInt(Number(v))} />)}</div></Panel>
          </div>
        </>
      ) : <p className="rounded-[14px] bg-surface-card px-5 py-4 text-[14px] text-ink">O GitHub não entregou o calendário para esta ligação. O restante continua abaixo.</p>}
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {dias.length > 0 && <Panel><PanelHeader title="Por dia da semana" hint="12 meses" /><div className="px-5 pb-5"><Barras valores={porDiaDaSemana(dias)} /></div></Panel>}
        <Panel><PanelHeader title="Por horário" hint="eventos recentes, hora de Brasília" /><div className="px-5 pb-5"><Barras valores={faixas} rotulos={faixas.map((_, i) => `${i * 3}h`)} /></div></Panel>
        <Panel><PanelHeader title="Onde você mais mexeu" hint="eventos recentes" /><div className="px-5 pb-5">{repos.length ? repos.map(([n, v]) => <Link key={n} href={`/dashboard/repositorios/${n}`} className="block hover:opacity-75"><BarRow label={n.split("/")[1] ?? n} value={v} max={repos[0][1]} suffix={fmtInt(v)} /></Link>) : <p className="text-[14px] text-mute">Nada nos últimos 90 dias.</p>}</div></Panel>
      </div>
      <Panel className="mt-5"><PanelHeader title="Linha do tempo" hint="o GitHub guarda até 300 eventos dos últimos 90 dias" />{feitos.length ? <ul className="divide-y divide-hairline">{feitos.slice(0, 60).map(({ e, d }) => <li key={e.id} className="grid items-center gap-x-4 px-5 py-2.5 text-[14px] hover:bg-surface-soft sm:grid-cols-[110px_1fr_auto]"><span className="text-[12.5px] font-medium text-mute">{d!.tipo}</span><span className="min-w-0"><a href={d!.url} target="_blank" rel="noopener noreferrer" className="text-ink underline-offset-4 hover:underline">{d!.oque}</a> <span className="text-mute">em {e.repo.name}</span></span><span className="text-[12.5px] text-mute">{haQuanto(e.created_at)}</span></li>)}</ul> : <p className="px-5 pb-5 text-[14px] text-mute">Nenhum evento recente.</p>}</Panel>
    </>
  );
}
