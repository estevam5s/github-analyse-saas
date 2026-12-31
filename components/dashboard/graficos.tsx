import Link from "next/link";

import { DIAS, haQuanto, type Dia } from "@/lib/atividade";
import type { GhIssue } from "@/lib/github";
import { cn, fmtInt } from "@/lib/utils";

const dataCurta = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("pt-BR", { day: "numeric", month: "short" });

/** Um quadrado por dia, uma coluna por semana. */
export function Calendario({ semanas }: { semanas: Dia[][] }) {
  const max = Math.max(1, ...semanas.flat().map((d) => d.n));
  const nivel = (n: number) => (n === 0 ? 0 : Math.min(4, 1 + Math.floor((Math.log(n + 1) / Math.log(max + 1)) * 3.99)));
  let mes = "";
  return (
    <div className="gx-cal-rola" tabIndex={0} role="img" aria-label={`Calendário de ${semanas.length} semanas, com ${fmtInt(semanas.flat().reduce((a, d) => a + d.n, 0))} contribuições`}>
      <div className="gx-cal" style={{ gridTemplateColumns: `repeat(${semanas.length}, minmax(11px, 1fr))` }}>
        {semanas.map((s, i) => {
          const m = s[0] ? new Date(`${s[0].data}T12:00:00`).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "") : "";
          const novo = m !== mes && i < semanas.length - 1; mes = m;
          return (
            <div key={i} className="gx-cal-s">
              <span className="gx-cal-m">{novo ? m : ""}</span>
              {s.map((d) => <i key={d.data} data-n={nivel(d.n)} style={{ gridRow: new Date(`${d.data}T12:00:00`).getDay() + 2 }} title={`${dataCurta(d.data)}: ${d.n}`} />)}
            </div>
          );
        })}
      </div>
      <p className="gx-cal-leg">menos {[0, 1, 2, 3, 4].map((n) => <i key={n} data-n={n} />)} mais</p>
    </div>
  );
}

/** Área com o período anterior tracejado por trás. */
export function Curva({ atual, anterior, rotulos, unidade }: { atual: number[]; anterior?: number[]; rotulos: string[]; unidade: string }) {
  const L = 1000, A = 220, max = Math.max(1, ...atual, ...(anterior ?? []));
  const ponto = (l: number[]) => l.map((v, i) => `${((i / Math.max(1, l.length - 1)) * L).toFixed(1)},${(A - 8 - (v / max) * (A - 26)).toFixed(1)}`);
  const p = ponto(atual);
  return (
    <figure className="m-0">
      <div className="relative">
        <span className="absolute left-0 top-0 text-[11.5px] tabular-nums text-mute">{fmtInt(max)}</span>
        <svg viewBox={`0 0 ${L} ${A}`} preserveAspectRatio="none" className="block h-[220px] w-full" role="img" aria-label={`${unidade}: total de ${fmtInt(atual.reduce((a, b) => a + b, 0))}`}>
          {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1="0" x2={L} y1={A - 8 - f * (A - 26)} y2={A - 8 - f * (A - 26)} stroke="rgb(var(--gx-hairline))" vectorEffect="non-scaling-stroke" />)}
          <polygon points={`0,${A - 8} ${p.join(" ")} ${L},${A - 8}`} fill="var(--gx-verde)" opacity=".13" />
          {anterior && <polyline points={ponto(anterior).join(" ")} fill="none" stroke="rgb(var(--gx-ash))" strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />}
          <polyline points={p.join(" ")} fill="none" stroke="var(--gx-verde)" strokeWidth="2.25" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <figcaption className="mt-2 flex justify-between text-[11.5px] text-mute">{rotulos.map((r, i) => <span key={i}>{r}</span>)}</figcaption>
    </figure>
  );
}

export function Barras({ valores, rotulos = DIAS }: { valores: number[]; rotulos?: string[] }) {
  const max = Math.max(1, ...valores);
  return <div className="gx-barras">{valores.map((v, i) => <div key={i} title={`${rotulos[i]}: ${fmtInt(v)}`}><b>{fmtInt(v)}</b><i data-top={v === max && v > 0 ? "" : undefined} style={{ height: `${Math.max(3, (v / max) * 100)}%` }} /><span>{rotulos[i]}</span></div>)}</div>;
}

export function Anel({ nota }: { nota: number }) {
  const c = 2 * Math.PI * 52;
  return (
    <div className="relative grid size-36 place-items-center">
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden><circle cx="60" cy="60" r="52" fill="none" stroke="rgb(var(--gx-surface-card))" strokeWidth="11" /><circle cx="60" cy="60" r="52" fill="none" stroke={nota >= 70 ? "var(--gx-verde)" : nota >= 40 ? "rgb(var(--gx-warning))" : "rgb(var(--gx-danger))"} strokeWidth="11" strokeLinecap="round" strokeDasharray={`${(nota / 100) * c} ${c}`} /></svg>
      <span className="text-center"><b className="sx-figure block text-[34px] leading-none text-ink">{nota}</b><span className="text-[12px] text-mute">de 100</span></span>
    </div>
  );
}

/** Lista de PRs ou issues vinda da busca do GitHub. */
export function ListaTrabalho({ itens, vazio }: { itens: GhIssue[]; vazio: string }) {
  if (!itens.length) return <p className="px-5 pb-6 pt-2 text-[14px] text-mute">{vazio}</p>;
  return (
    <ul className="divide-y divide-hairline">
      {itens.map((i) => {
        const repo = i.repository_url.split("/repos/")[1] ?? "", d = (Date.now() - Date.parse(i.created_at)) / 86_400_000;
        return (
          <li key={i.id} className="flex items-start gap-3 px-5 py-3 hover:bg-surface-soft">
            <div className="min-w-0 flex-1">
              <a href={i.html_url} target="_blank" rel="noopener noreferrer" className="font-medium text-ink underline-offset-4 hover:underline">{i.title}</a>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-mute">
                <Link href={`/dashboard/repositorios/${repo}`} className="hover:text-ink">{repo}</Link><span>#{i.number}</span><span>por {i.user?.login}</span>
                {i.comments > 0 && <span>{i.comments} {i.comments === 1 ? "comentário" : "comentários"}</span>}
                {i.draft && <Selo>rascunho</Selo>}
                {i.labels?.slice(0, 3).map((l) => <Selo key={l.name}>{l.name}</Selo>)}
              </p>
            </div>
            <span className={cn("shrink-0 text-right text-[12.5px] tabular-nums", d > 14 ? "font-semibold text-danger" : d > 7 ? "text-warning" : "text-mute")}>{haQuanto(i.created_at)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export const Selo = ({ children }: { children: React.ReactNode }) => <span className="whitespace-nowrap rounded-full bg-surface-card px-2 py-0.5 text-[11.5px] font-medium text-charcoal">{children}</span>;
