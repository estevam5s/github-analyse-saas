"use client";

import * as React from "react";

import { teto, variacao } from "@/lib/numeros";
import { cn, fmtInt } from "@/lib/utils";

export type Ponto = { rotulo: string; dica: string; n: number };

function useLargura<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [l, setL] = React.useState(640);
  React.useEffect(() => {
    if (!ref.current) return;
    const o = new ResizeObserver(([e]) => setL(Math.max(200, Math.round(e.contentRect.width))));
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return [ref, l] as const;
}

export function Variacao({ agora, antes }: { agora: number; antes: number | null | undefined }) {
  if (antes === null || antes === undefined) return null;
  const v = variacao(agora, antes);
  if (v === null) return <span className="pn-var" title="Não havia nada no período comparado">{agora ? "novo" : "0%"}</span>;
  return <span className={cn("pn-var", v > 0 && "sobe", v < 0 && "desce")} title={`antes: ${fmtInt(antes)}`}><span aria-hidden>{v > 0 ? "↗ " : v < 0 ? "↘ " : ""}</span><span className="sr-only">{v > 0 ? "subiu" : v < 0 ? "caiu" : "igual"} </span>{fmtInt(Math.abs(v))}%</span>;
}

/** Linha azul do período, com o período comparado tracejado. `aberto` marca o último ponto como ainda em andamento. */
export function Linha({ atual, anterior, nomes, altura = 230, unidade, meta, aberto, desde }: { atual: Ponto[]; anterior?: Ponto[] | null; nomes: [string, string?]; altura?: number; unidade: string; meta?: number | null; aberto?: boolean; desde?: number }) {
  const [ref, L] = useLargura<HTMLDivElement>();
  const [foco, setFoco] = React.useState<number | null>(null);
  const cheios = desde ?? atual.length; // depois disso o tempo ainda não chegou
  const topo = teto(Math.max(1, ...atual.map((p) => p.n), ...(anterior ?? []).map((p) => p.n), meta ?? 0));
  const esq = 14 + fmtInt(topo).length * 7.5, dir = 8, cima = 10, base = altura - 26, util = L - esq - dir;
  const x = (i: number) => esq + (atual.length < 2 ? util / 2 : (i / (atual.length - 1)) * util), y = (n: number) => base - (n / topo) * (base - cima);
  const traco = (l: Ponto[], a = 0, b = l.length) => l.slice(a, b).map((p, i) => `${i ? "L" : "M"}${x(a + i).toFixed(1)} ${y(p.n).toFixed(1)}`).join("");
  const firme = aberto && cheios > 1 ? cheios - 1 : cheios;
  const passo = Math.max(1, Math.ceil(atual.length / Math.max(2, Math.floor(util / 78))));
  const mover = (e: React.PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); setFoco(Math.max(0, Math.min(atual.length - 1, Math.round(((e.clientX - r.left - esq) / util) * (atual.length - 1))))); };
  const tecla = (e: React.KeyboardEvent) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); setFoco((f) => Math.max(0, Math.min(atual.length - 1, (f ?? (d > 0 ? -1 : atual.length)) + d))); } if (e.key === "Escape") setFoco(null); };
  const total = atual.reduce((s, p) => s + p.n, 0), pf = foco === null ? null : atual[foco], af = foco === null ? null : anterior?.[foco];
  return (
    <figure className="m-0">
      <div className="relative" ref={ref} onPointerLeave={() => setFoco(null)}>
        <svg width={L} height={altura} viewBox={`0 0 ${L} ${altura}`} className="block max-w-full touch-pan-y" role="img" tabIndex={0} aria-label={`${unidade}: ${fmtInt(total)} no período. Use as setas para ver cada ponto.`} onPointerMove={mover} onPointerDown={mover} onKeyDown={tecla} onBlur={() => setFoco(null)}>
          {[topo, topo / 2, 0].map((n) => <g key={n}><line x1={esq} x2={L - dir} y1={y(n)} y2={y(n)} stroke="rgb(var(--gx-hairline))" /><text x={esq - 9} y={y(n) + 4} textAnchor="end" fontSize="12" fill="rgb(var(--gx-mute))">{fmtInt(n)}</text></g>)}
          {atual.map((p, i) => i % passo === 0 && (i === 0 || atual.length - 1 - i >= passo * 0.4 || atual.length < 3) && <text key={i} x={x(i)} y={altura - 6} textAnchor={i === 0 ? "start" : x(i) > L - 34 ? "end" : "middle"} fontSize="12" fill="rgb(var(--gx-mute))">{p.rotulo}</text>)}
          {!!meta && <g><line x1={esq} x2={L - dir} y1={y(meta)} y2={y(meta)} stroke="rgb(var(--gx-success))" strokeDasharray="6 5" /><text x={L - dir} y={y(meta) - 5} textAnchor="end" fontSize="11.5" fontWeight="600" fill="rgb(var(--gx-success))">meta {fmtInt(meta)}</text></g>}
          {anterior && <path d={traco(anterior)} fill="none" stroke="var(--cg-b)" strokeWidth="1.75" strokeDasharray="3 3.5" strokeLinecap="round" strokeLinejoin="round" />}
          {atual.length === 1 ? <circle cx={x(0)} cy={y(atual[0].n)} r="4" fill="var(--cg-a)" /> : <path key={`${unidade}${atual.length}${total}`} className="pn-traco" pathLength={1} d={traco(atual, 0, firme)} fill="none" stroke="var(--cg-a)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />}
          {firme < cheios && <path d={traco(atual, firme - 1, cheios)} fill="none" stroke="var(--cg-a)" strokeWidth="2.25" strokeDasharray="2 4" strokeLinecap="round" />}
          {foco !== null && <g><line x1={x(foco)} x2={x(foco)} y1={cima} y2={base} stroke="rgb(var(--gx-ash))" />{af && <circle cx={x(foco)} cy={y(af.n)} r="4" fill="var(--cg-b)" stroke="rgb(var(--gx-canvas))" strokeWidth="2" />}{foco < cheios && <circle cx={x(foco)} cy={y(pf!.n)} r="4.5" fill="var(--cg-a)" stroke="rgb(var(--gx-canvas))" strokeWidth="2" />}</g>}
        </svg>
        {pf && <div className="pn-dica" role="status" style={x(foco!) > L / 2 ? { right: L - x(foco!) + 12 } : { left: x(foco!) + 12 }}>
          <p className="mb-1 font-semibold">{unidade}</p>
          <p className="flex items-center gap-2"><i className="size-2 rounded-full" style={{ background: "var(--cg-a)" }} />{pf.dica}<b className="ml-auto pl-3 tabular-nums">{foco! < cheios ? fmtInt(pf.n) : "ainda não"}</b></p>
          {af && <p className="mt-0.5 flex items-center gap-2 text-mute"><i className="size-2 rounded-full" style={{ background: "var(--cg-b)" }} />{af.dica}<b className="ml-auto pl-3 tabular-nums">{fmtInt(af.n)}</b></p>}
          {af && foco! < cheios && <p className="mt-1 text-right"><Variacao agora={pf.n} antes={af.n} /></p>}
        </div>}
      </div>
      <figcaption className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[12.5px] text-mute">{nomes.map((n, i) => n && (i === 0 || anterior) && <span key={i} className="flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: i ? "var(--cg-b)" : "var(--cg-a)" }} />{n}</span>)}</figcaption>
    </figure>
  );
}

export function Risco({ v, b }: { v: number[]; b?: number[] | null }) {
  const m = Math.max(1, ...v, ...(b ?? [])), p = (l: number[]) => l.map((n, i) => `${((i / Math.max(1, l.length - 1)) * 76 + 2).toFixed(1)},${(26 - (n / m) * 22).toFixed(1)}`).join(" ");
  return <svg viewBox="0 0 80 28" className="h-7 w-20 shrink-0" aria-hidden>{b && <polyline points={p(b)} fill="none" stroke="var(--cg-b)" strokeWidth="1.25" strokeDasharray="2 2.5" />}<polyline points={p(v.length === 1 ? [v[0], v[0]] : v)} fill="none" stroke="var(--cg-a)" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

export function Colunas({ pontos, altura = 190, unidade }: { pontos: Ponto[]; altura?: number; unidade: string }) {
  const max = Math.max(1, ...pontos.map((p) => p.n));
  const passo = Math.ceil(pontos.length / 14);
  return (
    <div className="flex items-end gap-[3%]" style={{ height: altura, gap: pontos.length > 20 ? 2 : 8 }} role="img" aria-label={`${unidade}: ${pontos.map((p) => `${p.rotulo} ${p.n}`).join(", ")}`}>
      {pontos.map((p, i) => <div key={i} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={`${p.dica}: ${fmtInt(p.n)}`}>
        {pontos.length <= 14 && <b className="text-[12px] font-semibold tabular-nums">{fmtInt(p.n)}</b>}
        <i className="block w-full max-w-[56px] rounded-t-[6px] transition-opacity group-hover:opacity-75" style={{ height: `${Math.max(1.5, (p.n / max) * 100)}%`, background: p.n === max && max > 0 ? "var(--cg-a)" : "var(--cg-b)" }} />
        <span className="h-4 whitespace-nowrap text-[11.5px] text-mute">{i % passo === 0 ? p.rotulo : ""}</span>
      </div>)}
    </div>
  );
}
