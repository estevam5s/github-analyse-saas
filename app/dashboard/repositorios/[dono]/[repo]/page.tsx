import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ExternalLink, X } from "lucide-react";

import { Anel, Barras, Curva, Selo } from "@/components/dashboard/graficos";
import { BarRow, Panel, PanelHeader, PageTitle, Stat } from "@/components/dashboard/ui";
import { haQuanto, saude } from "@/lib/atividade";
import { comGitHub } from "@/lib/painel";
import { fmtInt } from "@/lib/utils";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ dono: string; repo: string }> }) { return { title: (await params).repo }; }

const NOME = /^[A-Za-z0-9._-]{1,100}$/;
const SITUACAO: Record<string, string> = { success: "passou", failure: "falhou", cancelled: "cancelada", skipped: "pulada", timed_out: "estourou o tempo" };

export default async function RepoPage({ params }: { params: Promise<{ dono: string; repo: string }> }) {
  const { dono, repo } = await params;
  if (!NOME.test(dono) || !NOME.test(repo) || /^\.+$/.test(repo) || /^\.+$/.test(dono)) notFound();
  const g = await comGitHub(repo);
  if (!("client" in g)) return g.tela;
  const c = g.client;
  const r = await c.repo(dono, repo) as any;
  if (!r) notFound();
  const [linguas, pessoas, commits, prs, versoes, ramos, exec, semanas, com, vistas, clones] = await Promise.all([
    c.languages(dono, repo), c.contributors(dono, repo), c.getAll<any>(`/repos/${dono}/${repo}/commits`, { per_page: "15" }, 1), c.pulls(dono, repo, "all"), c.releases(dono, repo), c.branches(dono, repo), c.workflowRuns(dono, repo),
    c.commitActivity(dono, repo), c.community(dono, repo), c.traffic(dono, repo, "views"), c.traffic(dono, repo, "clones"),
  ]);
  const runs: any[] = (exec as any)?.workflow_runs ?? [];
  const prontas = runs.filter((x) => x.conclusion && !["cancelled", "skipped"].includes(x.conclusion));
  const falhas = prontas.filter((x) => x.conclusion !== "success").length;
  const s = saude(r, { arquivos: com?.files ?? null, falhas, execucoes: prontas.length, versoes: versoes.length });
  const bytes = Object.entries(linguas ?? {}), totalB = bytes.reduce((a, [, n]) => a + n, 0) || 1;
  const ano = semanas?.map((w) => w.total) ?? [], dias = semanas?.reduce((a, w) => a.map((n, i) => n + (w.days[i] ?? 0)), Array(7).fill(0) as number[]);
  const abertos = prs.filter((p) => p.state === "open").length, mesclados = prs.filter((p) => p.merged_at);
  const tempos = mesclados.map((p) => (Date.parse(p.merged_at) - Date.parse(p.created_at)) / 3_600_000).sort((a, b) => a - b);
  const meio = tempos.length ? tempos[Math.floor(tempos.length / 2)] : null;
  const maior = pessoas[0]?.contributions ?? 1;

  return (
    <>
      <Link href="/dashboard/repositorios" className="mb-3 inline-flex items-center gap-1.5 text-[13.5px] text-mute hover:text-ink"><ArrowLeft className="size-4" />Repositórios</Link>
      <PageTitle title={r.full_name} desc={r.description ?? "Sem descrição."}>
        <div className="flex flex-wrap items-center gap-2">
          <Selo>{r.private ? "privado" : "público"}</Selo>{r.archived && <Selo>arquivado</Selo>}
          <Link href={`/dashboard/dora?repo=${encodeURIComponent(r.full_name)}`} className="inline-flex h-10 items-center rounded-full border border-hairline bg-canvas px-4 text-[14px] font-medium text-ink">Ver DORA</Link>
          <a href={r.html_url} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-[14px] text-canvas">Abrir no GitHub<ExternalLink className="size-4" /></a>
        </div>
      </PageTitle>

      <div className="sx-stats grid grid-cols-2 lg:grid-cols-5">
        <Stat label="Commits em 12 meses" value={semanas ? fmtInt(ano.reduce((a, b) => a + b, 0)) : "?"} sub={semanas ? undefined : "o GitHub ainda está calculando"} />
        <Stat label="Estrelas" value={fmtInt(r.stargazers_count)} sub={`${fmtInt(r.forks_count)} forks`} />
        <Stat label="PRs abertos" value={fmtInt(abertos)} sub={meio === null ? "nenhum mesclado" : `metade é mesclada em ${meio < 48 ? `${Math.max(1, Math.round(meio))} h` : `${Math.round(meio / 24)} dias`}`} />
        <Stat label="Issues abertas" value={fmtInt(Math.max(0, r.open_issues_count - abertos))} />
        <Stat label="Ramos" value={fmtInt(ramos.length)} sub={`principal: ${r.default_branch}`} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Panel className="xl:col-span-2"><PanelHeader title="Commits por semana" hint="últimas 52 semanas" /><div className="px-5 pb-5 pt-2">{semanas && ano.length ? <Curva atual={ano} rotulos={[0, 17, 34, ano.length - 1].map((i) => semanas[i] ? new Date(semanas[i].week * 1000).toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }) : "")} unidade="Commits por semana" /> : <p className="py-10 text-center text-[14px] text-mute">O GitHub calcula isto na primeira visita. Atualize em um minuto.</p>}</div></Panel>
        <Panel>
          <PanelHeader title="Saúde do repositório" />
          <div className="flex flex-col items-center gap-4 px-5 pb-5"><Anel nota={s.nota} /><ul className="w-full space-y-1.5 text-[13.5px]">{s.itens.map((i) => <li key={i.texto} className="flex items-center gap-2">{i.feito ? <Check className="size-4 shrink-0 text-success" aria-label="sim" /> : <X className="size-4 shrink-0 text-danger" aria-label="não" />}<span className={i.feito ? "text-charcoal" : "text-ink"}>{i.texto}</span><span className="ml-auto tabular-nums text-mute">{i.pontos}</span></li>)}</ul></div>
        </Panel>
        <Panel><PanelHeader title="Linguagens" hint="por bytes de código" /><div className="px-5 pb-5">{bytes.length ? bytes.sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, b]) => <BarRow key={n} label={n} value={b} max={bytes[0][1]} suffix={`${((b / totalB) * 100).toFixed(1).replace(".", ",")}%`} />) : <p className="text-[14px] text-mute">Nenhuma linguagem reconhecida.</p>}</div></Panel>
        <Panel><PanelHeader title="Quem escreve" hint="commits de cada pessoa" /><div className="px-5 pb-5">{pessoas.length ? pessoas.slice(0, 8).map((p: any) => <BarRow key={p.login ?? p.email} label={p.login ?? p.name ?? "sem conta"} value={p.contributions} max={maior} suffix={fmtInt(p.contributions)} />) : <p className="text-[14px] text-mute">Sem commits ainda.</p>}</div></Panel>
        <Panel><PanelHeader title="Dia da semana" hint="commits em 12 meses" /><div className="px-5 pb-5">{dias ? <Barras valores={dias} /> : <p className="text-[14px] text-mute">Ainda sem o cálculo do GitHub.</p>}</div></Panel>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Panel><PanelHeader title="Últimos commits" /><ul className="divide-y divide-hairline">{commits.slice(0, 10).map((x) => <li key={x.sha}><a href={x.html_url} target="_blank" rel="noopener noreferrer" className="block px-5 py-2.5 hover:bg-surface-soft"><span className="line-clamp-1 text-[14px] text-ink">{x.commit?.message?.split("\n")[0]}</span><span className="text-[12.5px] text-mute">{x.author?.login ?? x.commit?.author?.name} · {x.commit?.author?.date ? haQuanto(x.commit.author.date) : ""} · <code>{x.sha.slice(0, 7)}</code></span></a></li>)}</ul></Panel>
        <Panel><PanelHeader title="Actions" hint={prontas.length ? `${Math.round(((prontas.length - falhas) / prontas.length) * 100)}% das últimas ${prontas.length} passaram` : undefined} />{runs.length ? <ul className="divide-y divide-hairline">{runs.slice(0, 10).map((x) => <li key={x.id}><a href={x.html_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-5 py-2.5 hover:bg-surface-soft"><span aria-hidden className={`size-2.5 shrink-0 rounded-full ${x.conclusion === "success" ? "bg-success" : x.conclusion === "failure" || x.conclusion === "timed_out" ? "bg-danger" : "bg-ash"}`} /><span className="min-w-0"><span className="line-clamp-1 text-[14px] text-ink">{x.display_title ?? x.name}</span><span className="text-[12.5px] text-mute">{x.name} · {SITUACAO[x.conclusion] ?? "em andamento"} · {haQuanto(x.created_at)}</span></span></a></li>)}</ul> : <p className="px-5 pb-5 text-[14px] text-mute">Este repositório não usa o Actions.</p>}</Panel>
        <div className="grid content-start gap-5">
          <Panel><PanelHeader title="Versões" hint={versoes.length ? `${versoes.length === 30 ? "30 ou mais" : versoes.length} publicadas` : undefined} />{versoes.length ? <ul className="pb-3">{versoes.slice(0, 5).map((v: any) => <li key={v.id}><a href={v.html_url} target="_blank" rel="noopener noreferrer" className="flex justify-between gap-3 px-5 py-1.5 text-[14px] hover:bg-surface-soft"><span className="truncate text-ink">{v.name || v.tag_name}</span><span className="shrink-0 text-mute">{v.published_at ? haQuanto(v.published_at) : "rascunho"}</span></a></li>)}</ul> : <p className="px-5 pb-5 text-[14px] text-mute">Nenhuma versão publicada.</p>}</Panel>
          <Panel><PanelHeader title="Visitas no GitHub" hint="últimos 14 dias" />{vistas || clones ? <dl className="grid grid-cols-2 gap-3 px-5 pb-5"><div><dt className="text-[12.5px] text-mute">Páginas vistas</dt><dd className="sx-figure text-[22px] text-ink">{fmtInt(vistas?.count ?? 0)}</dd><dd className="text-[12.5px] text-mute">{fmtInt(vistas?.uniques ?? 0)} pessoas</dd></div><div><dt className="text-[12.5px] text-mute">Clones</dt><dd className="sx-figure text-[22px] text-ink">{fmtInt(clones?.count ?? 0)}</dd><dd className="text-[12.5px] text-mute">{fmtInt(clones?.uniques ?? 0)} origens</dd></div></dl> : <p className="px-5 pb-5 text-[14px] text-mute">O GitHub só mostra as visitas para quem pode escrever no repositório.</p>}</Panel>
        </div>
      </div>
    </>
  );
}
