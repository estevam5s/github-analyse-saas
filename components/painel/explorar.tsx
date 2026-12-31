"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BarChart3, Bookmark, Download, LineChart, Search, Table2, Trash2 } from "lucide-react";

import { PageTitle, Panel } from "@/components/dashboard/ui";
import { Colunas, Linha, Variacao, type Ponto } from "@/components/painel/graficos";
import { Filtros } from "@/components/painel/periodo";
import { DIAS } from "@/lib/atividade";
import type { Dados } from "@/lib/gh-dados";
import { porSemana, ranking, TIPOS, type Tipo } from "@/lib/numeros";
import { agrupar, intervalo, type Periodo } from "@/lib/periodo";
import { cn, fmtInt } from "@/lib/utils";

const MED = { total: "Contribuições", ...TIPOS } as const;
const POR = { dia: "Dia", semana: "Semana", mes: "Mês", semanal: "Dia da semana", repo: "Repositório", dono: "Dono", lingua: "Linguagem" } as const;
const VER = { linha: ["Linha", LineChart], colunas: ["Colunas", BarChart3], tabela: ["Só a tabela", Table2] } as const;
type M = keyof typeof MED; type P = keyof typeof POR; type V = keyof typeof VER;
type Salva = { nome: string; busca: string };

/** Escolhe o que contar, como agrupar e como ver. Tudo fica no endereço. */
export function Explorar({ dados, p, dono, hoje }: { dados: Dados | null; p: Periodo; dono: string; hoje: string }) {
  const router = useRouter(), path = usePathname(), busca = useSearchParams();
  const valido = <T extends string>(k: string, o: object, d: T) => { const v = busca.get(k); return v && Object.hasOwn(o, v) ? (v as T) : d; };
  const m = valido<M>("medir", MED, "commit"), por = valido<P>("por", POR, "dia"), noTempo = ["dia", "semana", "mes"].includes(por);
  const ver = valido<V>("ver", VER, noTempo ? "linha" : "colunas"), forma: V = ver === "linha" && !noTempo ? "colunas" : ver;
  const [q, setQ] = React.useState(""), [salvas, setSalvas] = React.useState<Salva[]>([]);
  React.useEffect(() => { try { setSalvas(JSON.parse(localStorage.getItem("ga-exploracoes") ?? "[]")); } catch { /* guarda corrompida */ } }, []);
  const guardar = (l: Salva[]) => { setSalvas(l); localStorage.setItem("ga-exploracoes", JSON.stringify(l)); };
  // só muda a forma de ver o que já chegou: troca o endereço sem ir ao GitHub de novo
  const ir = (k: string, v: string) => { const n = new URLSearchParams(busca.toString()); n.set(k, v); window.history.replaceState(null, "", `${path}?${n}`); };

  const linhas = React.useMemo(() => {
    if (!dados) return [];
    const { agora: a, antes: b } = dados;
    if (noTempo) { const g = agrupar(a.dias, a.series[m], por as "dia"), h = b && agrupar(b.dias, b.series[m], por as "dia"); return g.map((x, i) => ({ nome: x.dica, rotulo: x.rotulo, n: x.n, antes: h ? h[i]?.n ?? 0 : null, dicaAntes: h?.[i]?.dica })); }
    if (por === "semanal") { const g = porSemana(a.dias, a.series[m]), h = b && porSemana(b.dias, b.series[m]); return DIAS.map((d, i) => ({ nome: d, rotulo: d, n: g[i], antes: h ? h[i] : null })); }
    return ranking(a.itens, b?.itens ?? null, (i) => (por === "repo" ? i.r : por === "dono" ? i.o : i.l ?? "Sem linguagem"), m === "total" ? undefined : m as Tipo).map((l) => ({ ...l, rotulo: por === "repo" ? l.nome.split("/")[1] : l.nome }));
  }, [dados, m, por, noTempo]);
  const total = linhas.reduce((s, l) => s + l.n, 0), antes = linhas.some((l) => l.antes !== null) ? linhas.reduce((s, l) => s + (l.antes ?? 0), 0) : null;
  const filtradas = q ? linhas.filter((l) => l.nome.toLowerCase().includes(q.toLowerCase())) : linhas, maior = Math.max(1, ...linhas.map((l) => l.n));
  const titulo = `${MED[m]} por ${POR[por].toLowerCase()}`;

  function baixar() {
    const c = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
    const e = document.createElement("a");
    e.href = URL.createObjectURL(new Blob(["\ufeff" + [[POR[por], MED[m], "Antes"], ...filtradas.map((l) => [l.nome, l.n, l.antes])].map((l) => l.map(c).join(";")).join("\r\n")], { type: "text/csv" }));
    e.download = `${m}-por-${por}-${p.de}-a-${p.ate}.csv`; e.click(); setTimeout(() => URL.revokeObjectURL(e.href), 1000);
  }
  const Escolha = ({ k, nome, opcoes, atual }: { k: string; nome: string; opcoes: Record<string, string>; atual: string }) => <fieldset className="mt-4 first:mt-0"><legend className="mb-1 px-2.5 text-[12.5px] text-mute">{nome}</legend>{Object.entries(opcoes).map(([v, n]) => <label key={v} className={cn("sx-op cursor-pointer", v === atual && "bg-surface-card font-semibold")}><input type="radio" name={k} value={v} checked={v === atual} onChange={() => ir(k, v)} className="size-4 accent-[#12a0df]" />{n}</label>)}</fieldset>;

  return (
    <>
      <PageTitle icone={<LineChart />} title="Explorar" desc={titulo}>
        <div className="pn-topo"><button type="button" className="sx-chip claro" onClick={() => { const b = busca.toString(); if (!salvas.some((s) => s.busca === b)) guardar([{ nome: `${titulo}, ${p.chave === "outro" ? intervalo(p.de, p.ate) : `${p.dias} ${p.dias === 1 ? "dia" : "dias"}`}${dono ? `, ${dono}` : ""}`, busca: b }, ...salvas].slice(0, 20)); }}><Bookmark />Guardar</button><button type="button" className="sx-chip forte bg-ink" onClick={baixar} disabled={!linhas.length}><Download />Baixar CSV</button></div>
      </PageTitle>
      <Filtros p={p} donos={[...new Set([...(dados?.donos ?? []), ...(dono ? [dono] : [])])]} dono={dono} hoje={hoje} />
      <div className="mt-3 grid items-start gap-3 lg:grid-cols-[230px_minmax(0,1fr)]">
        <div className="grid gap-3 sm:max-lg:grid-cols-2">
          <Panel className="p-2.5"><Escolha k="medir" nome="Contar" opcoes={MED} atual={m} /><Escolha k="por" nome="Agrupar por" opcoes={POR} atual={por} /></Panel>
          {salvas.length > 0 && <Panel className="p-2.5"><p className="px-2.5 pb-1 text-[12.5px] text-mute">Guardadas neste navegador</p>{salvas.map((s) => <div key={s.busca} className="flex items-center"><button type="button" className="sx-op min-w-0 flex-1" onClick={() => router.push(`${path}?${s.busca}`)}><span className="line-clamp-2">{s.nome}</span></button><button type="button" aria-label={`Apagar ${s.nome}`} onClick={() => guardar(salvas.filter((x) => x !== s))} className="grid size-8 shrink-0 place-items-center rounded-full text-mute hover:text-danger"><Trash2 className="size-4" /></button></div>)}</Panel>}
        </div>
        <div className="grid min-w-0 gap-3">
          {!dados ? <Panel className="pn-vazio">O GitHub não respondeu agora. Atualize a página em um minuto.</Panel> : <>
            <Panel className="min-w-0 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="sx-tit">{titulo}</h2><p className="mb-3 mt-1 flex items-baseline gap-2.5"><b className="text-[21px] font-[680] tabular-nums tracking-tight">{fmtInt(total)}</b><Variacao agora={total} antes={antes} /></p></div>
                <div className="flex gap-1 rounded-full bg-surface-card p-1" role="group" aria-label="Como ver">{(Object.entries(VER) as [V, readonly [string, React.ElementType]][]).map(([v, [n, I]]) => <button key={v} type="button" disabled={v === "linha" && !noTempo} aria-pressed={forma === v} onClick={() => ir("ver", v)} className={cn("inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[13px] disabled:opacity-40", forma === v && "bg-canvas font-semibold shadow-sm")}><I className="size-4" />{n}</button>)}</div></div>
              {!total ? <p className="pn-vazio">Sem dados neste período</p> : forma === "linha" ? <Linha altura={280} unidade={MED[m]} atual={linhas.map((l) => ({ rotulo: l.rotulo, dica: l.nome, n: l.n }))} anterior={antes === null ? null : linhas.map((l): Ponto => ({ rotulo: "", dica: "dicaAntes" in l && l.dicaAntes ? String(l.dicaAntes) : "antes", n: l.antes ?? 0 }))} nomes={[intervalo(p.de, p.ate), p.cde ? intervalo(p.cde, p.cate!) : undefined]} aberto={p.ate === hoje} /> : forma === "colunas" ? <Colunas altura={280} unidade={MED[m]} pontos={(noTempo ? linhas : linhas.slice(0, 10)).map((l) => ({ rotulo: l.rotulo.length > 11 ? `${l.rotulo.slice(0, 10)}…` : l.rotulo, dica: l.nome, n: l.n }))} /> : null}
            </Panel>
            <Panel className="overflow-hidden">
              <div className="relative p-3"><Search className="absolute left-6 top-1/2 size-4 -translate-y-1/2 text-mute" aria-hidden /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filtrar a tabela" placeholder={`Filtrar ${fmtInt(linhas.length)} linhas`} className="h-9 w-full border pl-9 pr-3 text-[14px]" /></div>
              <div className="max-h-[560px] overflow-auto"><table className="gx-tab"><thead><tr><th>{POR[por]}</th><th className="num">{MED[m]}</th>{antes !== null && <><th className="num max-sm:hidden">Antes</th><th className="num">Mudança</th></>}<th className="max-md:hidden">Parte do total</th></tr></thead>
                <tbody>{filtradas.map((l) => <tr key={l.nome}><td className="max-w-[46vw] truncate">{por === "repo" ? <Link href={`/dashboard/repositorios/${l.nome}`} className="pn-link">{l.nome}</Link> : l.nome}</td><td className="num font-semibold">{fmtInt(l.n)}</td>{antes !== null && <><td className="num text-mute max-sm:hidden">{fmtInt(l.antes ?? 0)}</td><td className="num"><Variacao agora={l.n} antes={l.antes} /></td></>}<td className="w-[30%] max-md:hidden"><span className="flex items-center gap-2"><i className="block h-1.5 rounded" style={{ width: `${(l.n / maior) * 78}%`, background: "var(--cg-a)" }} /><span className="text-[12.5px] text-mute">{total ? ((l.n / total) * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : 0}%</span></span></td></tr>)}</tbody></table></div>
              {!filtradas.length && <p className="pn-vazio">Nada com esse filtro.</p>}
            </Panel>
            {dados.parcial && <p className="text-[12.5px] text-mute">O GitHub cortou parte das listas deste período, e a soma daqui pode ficar abaixo do total da visão geral. Um período menor mostra tudo.</p>}
          </>}
        </div>
      </div>
    </>
  );
}
