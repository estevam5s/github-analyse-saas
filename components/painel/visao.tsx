"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, BarChart3, Download, Loader2, MoreHorizontal, Printer, RefreshCw, Sparkles, Target, X } from "lucide-react";

import { Calendario } from "@/components/dashboard/graficos";
import { PageTitle, Panel, PanelHeader } from "@/components/dashboard/ui";
import { Colunas, Linha, Risco, Variacao, type Ponto } from "@/components/painel/graficos";
import { Filtros } from "@/components/painel/periodo";
import { Pilula } from "@/components/shell/menu";
import { DIAS, haQuanto, sequencias, type Dia } from "@/lib/atividade";
import type { Dados } from "@/lib/gh-dados";
import { porSemana, ranking, TIPOS, type Medida, type Tipo } from "@/lib/numeros";
import { agrupar, dataLonga, graoDe, intervalo, type Periodo } from "@/lib/periodo";
import { fmtInt } from "@/lib/utils";

export type Extras = {
  login: string; donos: string[];
  repos: { total: number; privados: number; estrelas: number; forks: number; abertas: number; arquivados: number };
  recentes: { nome: string; privado: boolean; lingua: string | null; quando: string; estrelas: number }[];
  semanas: Dia[][]; cuidados: { titulo: string; porque: string; n: number; repos: string[] }[];
  fila: { nome: string; href: string; n: number | null; itens: { titulo: string; url: string; repo: string }[] }[];
  ia: { usado: number; limite: number }; historico: number;
};
const MEDIDAS: [Medida, string][] = [["total", "Contribuições"], ["commit", "Commits"], ["pr", "Pull requests abertos"], ["ativos", "Repositórios ativos"]];
const CARTOES = { donos: "Commits por dono", media: "Commits por dia trabalhado", repos: "Repositórios com mais commits", linguagens: "Linguagens", semana: "Dia da semana", fila: "Esperando por você", ano: "Seu ano no GitHub", cuidados: "Merece atenção", recentes: "Últimos envios" } as const;
type Cartao = keyof typeof CARTOES;
const ler = <T,>(k: string, padrao: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "null") ?? padrao; } catch { return padrao; } };

export function Visao({ dados, p, dono, hoje, quando, x }: { dados: Dados | null; p: Periodo; dono: string; hoje: string; quando: string; x: Extras }) {
  const router = useRouter();
  const [medida, setMedida] = React.useState<Medida>("total");
  const [ocultos, setOcultos] = React.useState<Cartao[]>([]);
  const [metas, setMetas] = React.useState<Partial<Record<Medida, number>>>({});
  const [novo, atualizar] = React.useTransition();
  const [aviso, setAviso] = React.useState("");
  React.useEffect(() => { setOcultos(ler("ga-ocultos", [])); setMetas(ler("ga-metas", {})); }, []);
  const mudar = (c: Cartao) => setOcultos((o) => { const n = o.includes(c) ? o.filter((k) => k !== c) : [...o, c]; localStorage.setItem("ga-ocultos", JSON.stringify(n)); return n; });

  const renovar = async () => {
    setAviso("");
    const r = await fetch("/api/painel/atualizar", { method: "POST" }).catch(() => null);
    if (r?.ok) atualizar(() => router.refresh()); else setAviso("Não deu para atualizar agora.");
  };
  const hora = new Date(quando).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
  const topo = (
    <PageTitle icone={<BarChart3 />} title="Visão geral" desc={novo ? "Atualizando os números" : `Atualizado hoje às ${hora}`}>
      <div className="pn-topo">
        <Pilula icone={<MoreHorizontal />} nome="Mais opções" tom="claro" direita>{(fechar) => <>
          <button type="button" className="sx-op" onClick={() => { fechar(); renovar(); }}><RefreshCw />Atualizar agora</button>
          <button type="button" className="sx-op" disabled={!dados} onClick={() => { fechar(); baixar(); }}><Download />Baixar em CSV</button>
          <button type="button" className="sx-op" onClick={() => { fechar(); setTimeout(() => window.print(), 50); }}><Printer />Imprimir</button>
          <p className="mt-1 border-t border-hairline px-2.5 pb-1 pt-2.5 text-[12px] text-mute">Cartões na tela</p>
          {(Object.keys(CARTOES) as Cartao[]).map((c) => <label key={c} className="sx-op cursor-pointer"><input type="checkbox" className="size-4 accent-[#12a0df]" checked={!ocultos.includes(c)} onChange={() => mudar(c)} />{CARTOES[c]}</label>)}
        </>}</Pilula>
        <Metas metas={metas} gravar={(m) => { setMetas(m); localStorage.setItem("ga-metas", JSON.stringify(m)); }} />
        <Link href={`/dashboard/explorar${dono ? `?dono=${dono}` : ""}`} className="sx-chip forte bg-ink">Nova exploração</Link>
      </div>
    </PageTitle>
  );
  const filtros = <Filtros p={p} donos={x.donos} dono={dono} hoje={hoje} />;
  if (!dados) return <>{topo}{filtros}<Panel className="pn-vazio mt-4 !min-h-[260px]"><div><p>O GitHub não entregou as contribuições agora.</p><button type="button" onClick={renovar} className="sx-chip forte mx-auto mt-3 bg-ink">Tentar de novo</button></div></Panel></>;

  const { agora: a, antes: b } = dados, umDia = p.dias === 1, grao = graoDe(p.dias), comHoje = p.ate === hoje;
  const pontos = (v: number[], d: string[]): Ponto[] => agrupar(d, v, grao);
  const horas = (v: number[], d: string): Ponto[] => v.map((n, h) => ({ rotulo: `${h}h`, dica: `${dataLonga(d)}, ${h}h`, n }));
  const nomes: [string, string?] = [intervalo(p.de, p.ate), p.cde ? intervalo(p.cde, p.cate!) : undefined];
  const nomeMedida = MEDIDAS.find(([m]) => m === medida)![1];
  const horaAgora = Number(new Date(quando).toLocaleTimeString("en-GB", { hour: "2-digit", timeZone: "America/Sao_Paulo" }).slice(0, 2));
  const soma = (l: number[]) => l.reduce((s, n) => s + n, 0);

  const lista = (por: Parameters<typeof ranking>[2]) => ranking(a.itens, b?.itens ?? null, por, "commit");
  const donos = lista((i) => i.o), repos = lista((i) => i.r), linguas = lista((i) => i.l);
  const trabalhados = a.series.commit.filter(Boolean).length, trabAntes = b ? b.series.commit.filter(Boolean).length : 0;
  const media = trabalhados ? a.totais.commit / trabalhados : 0, mediaAntes = b && trabAntes ? b.totais.commit / trabAntes : b ? 0 : null;
  const semanaMedia = (v: number[], d: string[]) => { const g = agrupar(d, v, p.dias > 31 ? "semana" : "dia"), t = agrupar(d, v.map((n) => (n ? 1 : 0)), p.dias > 31 ? "semana" : "dia"); return g.map((k, i) => ({ ...k, n: t[i].n ? Math.round(k.n / t[i].n) : 0 })); };
  const semana = porSemana(a.dias, a.series.total);
  const seq = sequencias(x.semanas.flat().filter((d) => d.data <= hoje));
  const visivel = (c: Cartao) => !ocultos.includes(c);
  const DET: [string, Medida, string][] = [["Commits", "commit", "/dashboard/atividade"], ["Pull requests abertos", "pr", "/dashboard/pulls"], ["Revisões feitas", "revisao", "/dashboard/pulls"], ["Issues abertas", "issue", "/dashboard/issues"], ["Repositórios criados", "repo", "/dashboard/repositorios"], ["Repositórios ativos", "ativos", "/dashboard/repositorios"]];

  function baixar() {
    const l = [["Dia", "Contribuições", ...Object.values(TIPOS), "Repositórios ativos"], ...a.dias.map((d, i) => [d, a.series.total[i], ...(Object.keys(TIPOS) as Tipo[]).map((t) => a.series[t][i]), a.series.ativos[i]])];
    const e = document.createElement("a");
    e.href = URL.createObjectURL(new Blob(["\ufeff" + l.map((r) => r.join(";")).join("\r\n")], { type: "text/csv" }));
    e.download = `gitanalytica-${p.de}-a-${p.ate}.csv`; e.click(); setTimeout(() => URL.revokeObjectURL(e.href), 1000);
  }
  const resumo = { conta: x.login, periodo: nomes[0], comparado_com: nomes[1] ?? null, dono: dono || "todos", totais: a.totais, totais_antes: b?.totais ?? null, commits_por_dia_trabalhado: +media.toFixed(1), dias_trabalhados: trabalhados, sequencia_atual_dias: seq.atual, maior_sequencia_no_ano: seq.maior, por_dia_da_semana: Object.fromEntries(DIAS.map((d, i) => [d, semana[i]])), contribuicoes_por_dia: Object.fromEntries((p.dias > 45 ? agrupar(a.dias, a.series.total, "mes").map((k) => [k.dica, k.n]) : a.dias.map((d, i) => [d, a.series.total[i]]))), repositorios: repos.slice(0, 15).map((r) => [r.nome, r.n, r.antes]), linguagens: linguas.slice(0, 8).map((r) => [r.nome, r.n]), donos: donos.slice(0, 10).map((r) => [r.nome, r.n]), carteira: x.repos, esperando: x.fila.map((f) => [f.nome, f.n]) };

  return (
    <>
      {topo}
      {aviso && <p role="alert" className="mb-3 text-[13px] text-danger">{aviso}</p>}
      {filtros}
      {p.cortado && <p className="mt-3 text-[13px] text-mute">{x.historico !== -1 ? <>O seu plano mostra os últimos {x.historico} dias. <Link href="/assinatura" className="pn-link">Ver planos</Link></> : "O GitHub entrega no máximo 365 dias por vez: mostrando os mais recentes desse intervalo."}</p>}

      <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {MEDIDAS.map(([m, n]) => (
          <button key={m} type="button" className="sx-stat pn-medida" aria-pressed={medida === m} onClick={() => setMedida(m)} title="Mostrar no gráfico">
            <span className="sx-tit line-clamp-1 block">{n}</span>
            <span className="mt-1.5 flex items-end justify-between gap-2"><span className="flex flex-wrap items-baseline gap-x-2"><b className="text-[17px] font-[650] tabular-nums">{fmtInt(a.totais[m])}</b><Variacao agora={a.totais[m]} antes={b?.totais[m]} /></span><span className="max-sm:hidden"><Risco v={pontos(a.series[m], a.dias).map((k) => k.n)} b={b && pontos(b.series[m], b.dias).map((k) => k.n)} /></span></span>
          </button>
        ))}
      </div>

      <div className="mt-3 grid items-stretch gap-3 xl:grid-cols-3">
        <Panel className="min-w-0 p-4 xl:col-span-2">
          {umDia && dados.horas ? <>
            <h2 className="sx-tit">Commits ao longo do dia</h2>
            <p className="mb-3 mt-1 flex items-baseline gap-2.5"><b className="text-[21px] font-[680] tabular-nums tracking-tight">{fmtInt(dados.horas.total)}</b><Variacao agora={soma(dados.horas.agora)} antes={dados.horas.antes && soma(dados.horas.antes)} /></p>
            <Linha atual={horas(dados.horas.agora, p.de)} anterior={dados.horas.antes && horas(dados.horas.antes, p.cde!)} nomes={nomes} unidade="Commits" aberto={comHoje} desde={comHoje ? horaAgora + 1 : 24} />
          </> : <>
            <h2 className="sx-tit">{nomeMedida} ao longo do tempo</h2>
            <p className="mb-3 mt-1 flex items-baseline gap-2.5"><b className="text-[21px] font-[680] tabular-nums tracking-tight">{fmtInt(a.totais[medida])}</b><Variacao agora={a.totais[medida]} antes={b?.totais[medida]} />{grao === "semana" && <span className="text-[12.5px] text-mute">por semana</span>}</p>
            <Linha atual={pontos(a.series[medida], a.dias)} anterior={b && pontos(b.series[medida], b.dias)} nomes={nomes} unidade={nomeMedida} aberto={comHoje} meta={metas[medida] ? metas[medida]! * (grao === "semana" && medida !== "ativos" ? 7 : 1) : null} />
          </>}
        </Panel>
        <Panel className="p-4">
          <h2 className="sx-tit mb-2.5">Detalhamento das contribuições</h2>
          <table className="pn-det"><tbody>
            {DET.map(([n, m, href]) => <tr key={m}><td><Link href={href} className="pn-link">{n}</Link></td><td className="text-right font-semibold tabular-nums">{fmtInt(a.totais[m])}</td><td className="w-[74px]">{b ? <Variacao agora={a.totais[m]} antes={b.totais[m]} /> : <span className="pn-var">sem base</span>}</td></tr>)}
            <tr><td><Link href="/dashboard/atividade" className="pn-link">Total no calendário</Link></td><td className="text-right font-semibold tabular-nums">{fmtInt(a.totais.total)}</td><td>{b ? <Variacao agora={a.totais.total} antes={b.totais.total} /> : <span className="pn-var">sem base</span>}</td></tr>
          </tbody></table>
          {metas[medida] && !umDia ? <Progresso feito={a.series[medida].filter((n) => n >= metas[medida]!).length} dias={p.dias} meta={metas[medida]!} nome={nomeMedida.toLowerCase()} /> : null}
        </Panel>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {visivel("donos") && <Panel className="p-4"><h2 className="sx-tit mb-2">{CARTOES.donos}</h2><Barras linhas={donos.slice(0, 7)} href={(n) => `?${new URLSearchParams({ ...(p.chave !== "30" ? { p: p.chave } : {}), ...(p.chave === "outro" ? { de: p.de, ate: p.ate } : {}), dono: n })}`} /></Panel>}
        {visivel("media") && !umDia && <Panel className="p-4"><h2 className="sx-tit">{CARTOES.media}</h2><p className="mb-2 mt-1 flex items-baseline gap-2.5"><b className="text-[21px] font-[680] tabular-nums tracking-tight">{media.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}</b><Variacao agora={media} antes={mediaAntes} /><span className="text-[12.5px] text-mute">em {trabalhados} de {p.dias} dias</span></p><Linha altura={190} atual={semanaMedia(a.series.commit, a.dias)} anterior={b && semanaMedia(b.series.commit, b.dias)} nomes={nomes} unidade="Commits por dia" /></Panel>}
        {visivel("repos") && <Panel className="p-4"><h2 className="sx-tit mb-2">{CARTOES.repos}</h2><Barras linhas={repos.slice(0, 7)} href={(n) => `/dashboard/repositorios/${n}`} curto /></Panel>}
        {visivel("linguagens") && <Panel className="p-4"><h2 className="sx-tit mb-2">Commits por linguagem</h2><Barras linhas={linguas.slice(0, 7)} /></Panel>}
        {visivel("semana") && <Panel className="p-4"><h2 className="sx-tit mb-4">Contribuições por dia da semana</h2>{a.totais.total ? <Colunas unidade="Contribuições" pontos={DIAS.map((d, i) => ({ rotulo: d, dica: d, n: semana[i] }))} altura={220} /> : <Vazio />}</Panel>}
        {visivel("fila") && <Panel className="p-4"><h2 className="sx-tit mb-2">{CARTOES.fila}</h2><ul className="divide-y divide-hairline">{x.fila.map((f) => <li key={f.nome} className="py-2.5"><p className="flex justify-between gap-3 text-[13.5px]"><Link href={f.href} className="pn-link">{f.nome}</Link><b className="tabular-nums">{f.n === null ? "não veio" : fmtInt(f.n)}</b></p>{f.itens.map((i) => <a key={i.url} href={i.url} target="_blank" rel="noopener noreferrer" className="mt-1 block truncate text-[12.5px] text-mute hover:text-ink">{i.repo.split("/")[1]}: {i.titulo}</a>)}</li>)}</ul></Panel>}
      </div>

      {visivel("ano") && x.semanas.length > 0 && <Panel className="mt-3"><PanelHeader title={CARTOES.ano} hint={`sequência de ${seq.atual} ${seq.atual === 1 ? "dia" : "dias"}, a maior foi de ${seq.maior}`} action={<Link href="/dashboard/atividade" className="pn-link text-[13px]">Ver a atividade</Link>} /><Calendario semanas={x.semanas} /></Panel>}

      <div className="mt-3 grid items-start gap-3 xl:grid-cols-3">
        {visivel("recentes") && <Panel className={`min-w-0 overflow-hidden ${visivel("cuidados") ? "xl:col-span-2" : "xl:col-span-3"}`}>
          <PanelHeader title={CARTOES.recentes} hint={`${fmtInt(x.repos.total)} repositórios, ${fmtInt(x.repos.privados)} privados, ${fmtInt(x.repos.estrelas)} estrelas`} action={<Link href="/dashboard/repositorios" className="pn-link text-[13px]">Ver todos</Link>} />
          <div className="overflow-x-auto"><table className="gx-tab"><tbody>{x.recentes.map((r) => <tr key={r.nome}><td className="w-full max-w-0 truncate" style={{ minWidth: 180 }}><Link href={`/dashboard/repositorios/${r.nome}`} className="pn-link">{r.nome}</Link></td><td className="text-mute max-sm:hidden">{r.privado ? "privado" : "público"}</td><td className="text-mute max-sm:hidden">{r.lingua ?? ""}</td><td suppressHydrationWarning className="num text-mute">{haQuanto(r.quando)}</td></tr>)}</tbody></table></div>
        </Panel>}
        {visivel("cuidados") && <Panel className="p-4"><h2 className="sx-tit mb-2">{CARTOES.cuidados}</h2>{x.cuidados.length ? <ul className="divide-y divide-hairline">{x.cuidados.map((c) => <li key={c.titulo} className="py-2.5 text-[13.5px]"><p className="flex justify-between gap-3 font-medium"><span>{c.titulo}</span><b className="tabular-nums">{fmtInt(c.n)}</b></p><p className="text-[12.5px] text-mute">{c.porque}</p><p className="mt-1 flex flex-wrap gap-x-3 text-[13px]">{c.repos.map((r) => <Link key={r} href={`/dashboard/repositorios/${r}`} className="pn-link">{r.split("/")[1]}</Link>)}</p></li>)}</ul> : <Vazio>Nada a apontar.</Vazio>}</Panel>}
      </div>
      <p className="mt-4 text-[12.5px] text-mute">Contam os commits do ramo principal feitos com um e-mail da sua conta, como no perfil do GitHub.{a.restritas > 0 && ` ${fmtInt(a.restritas)} contribuições estão em repositórios que esta ligação não alcança.`}{dados.parcial && " O GitHub cortou parte das listas por repositório; um período menor mostra tudo."}</p>
      <Perguntar numeros={resumo} ia={x.ia} />
    </>
  );
}

const Vazio = ({ children }: { children?: React.ReactNode }) => <p className="pn-vazio">{children ?? "Sem dados neste período"}</p>;
function Barras({ linhas, href, curto }: { linhas: { nome: string; n: number; antes: number | null }[]; href?: (n: string) => string; curto?: boolean }) {
  if (!linhas.length) return <Vazio />;
  return <div>{linhas.map((l) => { const so = l.nome.split("/")[1], nome = curto && linhas.filter((k) => k.nome.endsWith(`/${so}`)).length < 2 ? so : l.nome; return <div key={l.nome} className="pn-barra">{href ? <Link href={href(l.nome)} className="pn-link truncate" title={l.nome}>{nome}</Link> : <span className="truncate">{nome}</span>}<b className="font-semibold tabular-nums">{fmtInt(l.n)}</b><span className="w-[62px] text-right"><Variacao agora={l.n} antes={l.antes} /></span><i style={{ "--w": `${Math.max(1, (l.n / linhas[0].n) * 100)}%` } as React.CSSProperties} /></div>; })}</div>;
}
const Progresso = ({ feito, dias, meta, nome }: { feito: number; dias: number; meta: number; nome: string }) => <div className="mt-3 border-t border-hairline pt-3 text-[13px]"><p className="flex justify-between"><span>Dias com {fmtInt(meta)} ou mais ({nome})</span><b className="tabular-nums">{feito} de {dias}</b></p><div className="mt-2 h-1.5 overflow-hidden rounded bg-surface-card"><i className="block h-full rounded bg-success" style={{ width: `${(feito / dias) * 100}%` }} /></div></div>;

function Metas({ metas, gravar }: { metas: Partial<Record<Medida, number>>; gravar: (m: Partial<Record<Medida, number>>) => void }) {
  return (
    <Pilula rotulo="Metas" icone={<Target />} tom="claro" direita nome="Metas por dia">{(fechar) => (
      <form className="w-[270px] p-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget), n: Partial<Record<Medida, number>> = {}; for (const [m] of MEDIDAS) { const v = Math.floor(Number(f.get(m))); if (v > 0) n[m] = Math.min(v, 9999); } gravar(n); fechar(); }}>
        <p className="text-[13px] font-semibold">Metas por dia</p><p className="mb-2 text-[12.5px] text-mute">Viram uma linha verde no gráfico. Ficam só neste navegador.</p>
        {MEDIDAS.map(([m, n]) => <label key={m} className="flex items-center justify-between gap-3 py-1 text-[13px]">{n}<input name={m} type="number" min={0} max={9999} inputMode="numeric" defaultValue={metas[m] ?? ""} placeholder="sem" className="h-8 w-20 border px-2 text-right text-[13px]" /></label>)}
        <button className="mt-2 h-8 w-full bg-ink text-[13px]">Guardar</button>
      </form>
    )}</Pilula>
  );
}

const SUGESTOES = ["O que mudou em relação ao período anterior?", "Em que dia da semana eu rendo mais?", "Quais repositórios pararam de receber commits?"];
function Perguntar({ numeros, ia }: { numeros: unknown; ia: { usado: number; limite: number } }) {
  const [q, setQ] = React.useState(""), [r, setR] = React.useState<{ p: string; t?: string; erro?: string } | null>(null), [abre, setAbre] = React.useState(false);
  const indo = !!r && !r.t && !r.erro;
  async function enviar(p: string) {
    if (p.trim().length < 3 || indo) return;
    setR({ p }); setQ(""); setAbre(true);
    const d = await fetch("/api/ai/perguntar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pergunta: p, numeros }) }).then((x) => x.json()).catch(() => ({}));
    setR({ p, ...(d.ok ? { t: d.resposta } : { erro: d.error === "ai_limit" ? "A cota de IA do mês acabou." : "A IA não respondeu agora. Tente de novo em um minuto." }) });
  }
  return (
    <section className="pn-ia" aria-label="Perguntar à IA" onKeyDown={(e) => e.key === "Escape" && setAbre(false)}>
      {abre && <div className="border-b border-hairline p-4 text-[14px]" aria-live="polite">
        <button type="button" onClick={() => setAbre(false)} aria-label="Fechar" className="float-right grid size-8 place-items-center rounded-full text-mute hover:bg-surface-card"><X className="size-4" /></button>
        {r ? <><p className="font-semibold">{r.p}</p>{indo ? <p className="mt-2 flex items-center gap-2 text-mute"><Loader2 className="size-4 animate-spin" />Lendo os seus números</p> : <p className={`mt-2 max-h-[34vh] overflow-y-auto whitespace-pre-wrap leading-relaxed ${r.erro ? "text-danger" : ""}`}>{r.t ?? r.erro}</p>}</> : <><p className="mb-2 text-[13px] text-mute">Responde só com o que está nesta tela.{ia.limite !== -1 && ` ${ia.usado} de ${ia.limite} usos no mês.`}</p>{SUGESTOES.map((s) => <button key={s} type="button" className="sx-op" onClick={() => enviar(s)}>{s}</button>)}</>}
      </div>}
      <form className="flex items-center gap-2 pl-4 pr-2" onSubmit={(e) => { e.preventDefault(); enviar(q); }}><Sparkles className="size-[18px] shrink-0 text-mute" aria-hidden /><input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setAbre(true)} maxLength={500} aria-label="Pergunta" placeholder="Pergunte sobre estes números" /><button type="submit" disabled={q.trim().length < 3 || indo} aria-label="Perguntar" className="grid size-9 shrink-0 place-items-center rounded-full bg-ink disabled:opacity-40"><ArrowUp className="size-4" /></button></form>
    </section>
  );
}
