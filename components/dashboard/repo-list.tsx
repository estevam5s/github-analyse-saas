"use client";

import * as React from "react";
import Link from "next/link";
import { Download, ExternalLink, Search } from "lucide-react";

import { Selo } from "@/components/dashboard/graficos";
import { diasDesde, haQuanto } from "@/lib/atividade";
import type { RepoSummary } from "@/lib/github";
import { cn, fmtInt } from "@/lib/utils";

const FILTROS = { todos: "Todos", publicos: "Públicos", privados: "Privados", parados: "Parados", arquivados: "Arquivados", forks: "Forks" } as const;
type Filtro = keyof typeof FILTROS;
type Ordem = "pushed" | "name" | "stars" | "forks" | "issues" | "size";
const passa: Record<Filtro, (r: RepoSummary) => boolean> = {
  todos: () => true, publicos: (r) => !r.private, privados: (r) => r.private, arquivados: (r) => r.archived, forks: (r) => r.fork,
  parados: (r) => !r.archived && diasDesde(r.pushed_at) > 180,
};
const valor: Record<Ordem, (r: RepoSummary) => number | string> = {
  pushed: (r) => Date.parse(r.pushed_at) || 0, name: (r) => r.full_name.toLowerCase(), stars: (r) => r.stargazers_count, forks: (r) => r.forks_count, issues: (r) => r.open_issues_count, size: (r) => r.size,
};
const tamanho = (kb: number) => (kb < 1024 ? `${fmtInt(kb)} KB` : kb < 1_048_576 ? `${(kb / 1024).toFixed(1).replace(".", ",")} MB` : `${(kb / 1_048_576).toFixed(1).replace(".", ",")} GB`);
const PASSO = 50;

export function RepoList({ repos }: { repos: RepoSummary[] }) {
  const [q, setQ] = React.useState("");
  const [filtro, setFiltro] = React.useState<Filtro>("todos");
  const [dono, setDono] = React.useState("");
  const [lingua, setLingua] = React.useState("");
  const [ordem, setOrdem] = React.useState<{ por: Ordem; desc: boolean }>({ por: "pushed", desc: true });
  const [ate, setAte] = React.useState(PASSO);
  React.useEffect(() => setAte(PASSO), [q, filtro, dono, lingua]);

  const opcoes = (f: (r: RepoSummary) => string | null) => [...repos.reduce((m, r) => { const k = f(r); return k ? m.set(k, (m.get(k) ?? 0) + 1) : m; }, new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const donos = React.useMemo(() => opcoes((r) => r.owner.login), [repos]);
  const linguas = React.useMemo(() => opcoes((r) => r.language), [repos]);

  const base = React.useMemo(() => {
    const t = q.trim().toLowerCase();
    return repos.filter((r) => (!dono || r.owner.login === dono) && (!lingua || r.language === lingua) && (!t || `${r.full_name} ${r.description ?? ""} ${r.language ?? ""} ${(r.topics ?? []).join(" ")}`.toLowerCase().includes(t)));
  }, [repos, q, dono, lingua]);
  const lista = React.useMemo(() => {
    const v = valor[ordem.por], s = ordem.desc ? -1 : 1;
    return base.filter(passa[filtro]).sort((a, b) => { const x = v(a), y = v(b); return x < y ? -s : x > y ? s : 0; });
  }, [base, filtro, ordem]);

  function baixar() {
    const c = (v: unknown) => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
    const linhas = [["Repositório", "Visibilidade", "Linguagem", "Estrelas", "Forks", "Issues e PRs", "Tamanho (KB)", "Último envio", "Endereço"], ...lista.map((r) => [r.full_name, r.private ? "privado" : "público", r.language, r.stargazers_count, r.forks_count, r.open_issues_count, r.size, r.pushed_at?.slice(0, 10), r.html_url])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + linhas.map((l) => l.map(c).join(";")).join("\r\n")], { type: "text/csv" }));
    a.download = "repositorios.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const Th = ({ por, children, num }: { por: Ordem; children: React.ReactNode; num?: boolean }) => (
    <th className={num ? "num" : undefined} aria-sort={ordem.por === por ? (ordem.desc ? "descending" : "ascending") : "none"}><button type="button" onClick={() => setOrdem((o) => ({ por, desc: o.por === por ? !o.desc : por !== "name" }))}>{children}{ordem.por === por ? (ordem.desc ? " ↓" : " ↑") : ""}</button></th>
  );
  const sel = "h-11 min-w-0 border border-hairline px-3 text-[14px]";

  return (
    <>
      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-mute" /><input type="search" aria-label="Buscar repositório" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, descrição, linguagem ou tópico" className="h-11 w-full border border-hairline pl-9 pr-3 text-[14px]" /></div>
        <select aria-label="Dono" value={dono} onChange={(e) => setDono(e.target.value)} className={sel}><option value="">Todos os donos</option>{donos.map(([d, n]) => <option key={d} value={d}>{d} ({n})</option>)}</select>
        <select aria-label="Linguagem" value={lingua} onChange={(e) => setLingua(e.target.value)} className={sel}><option value="">Todas as linguagens</option>{linguas.map(([d, n]) => <option key={d} value={d}>{d} ({n})</option>)}</select>
        <button type="button" onClick={baixar} disabled={!lista.length} className="inline-flex h-11 items-center justify-center gap-2 border border-hairline bg-canvas px-4 text-[14px] font-medium text-ink disabled:opacity-50"><Download className="size-4" />Baixar CSV</button>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar">
        {(Object.keys(FILTROS) as Filtro[]).map((f) => <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)} className={cn("min-h-9 border px-3.5 text-[13px] font-medium", filtro === f ? "border-ink bg-ink text-canvas" : "border-hairline bg-canvas text-mute hover:text-ink")}>{FILTROS[f]} <span className="tabular-nums opacity-70">{base.filter(passa[f]).length}</span></button>)}
      </div>
      <div className="sx-panel overflow-x-auto">
        <table className="gx-tab">
          <thead><tr><Th por="name">Repositório</Th><th>Linguagem</th><Th por="stars" num>Estrelas</Th><Th por="forks" num>Forks</Th><Th por="issues" num>Issues e PRs</Th><Th por="size" num>Tamanho</Th><Th por="pushed" num>Último envio</Th><th><span className="sr-only">Abrir no GitHub</span></th></tr></thead>
          <tbody>
            {lista.slice(0, ate).map((r) => (
              <tr key={r.id}>
                <td className="w-full max-w-0 !whitespace-normal" style={{ minWidth: 260 }}>
                  <span className="flex flex-wrap items-center gap-2"><Link href={`/dashboard/repositorios/${r.full_name}`} className="font-medium text-ink underline-offset-4 hover:underline"><span className="text-mute">{r.owner.login}/</span>{r.name}</Link>{r.private && <Selo>privado</Selo>}{r.archived && <Selo>arquivado</Selo>}{r.fork && <Selo>fork</Selo>}</span>
                  {r.description && <span className="mt-0.5 line-clamp-1 text-[13px] text-mute">{r.description}</span>}
                </td>
                <td className="text-charcoal">{r.language ?? ""}</td><td className="num">{fmtInt(r.stargazers_count)}</td><td className="num">{fmtInt(r.forks_count)}</td><td className="num">{fmtInt(r.open_issues_count)}</td><td className="num text-mute">{tamanho(r.size)}</td><td suppressHydrationWarning className="num text-mute">{haQuanto(r.pushed_at)}</td>
                <td><a href={r.html_url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${r.full_name} no GitHub`} className="grid size-8 place-items-center rounded-full text-mute hover:bg-surface-card hover:text-ink"><ExternalLink className="size-4" /></a></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!lista.length && <p className="px-5 py-12 text-center text-[14px] text-mute">Nenhum repositório com esse filtro.</p>}
      </div>
      {lista.length > ate && <button type="button" onClick={() => setAte(ate + PASSO)} className="mx-auto mt-4 flex h-11 items-center border border-hairline bg-canvas px-5 text-[14px] font-medium text-ink">Mostrar mais {Math.min(PASSO, lista.length - ate)} de {lista.length - ate}</button>}
    </>
  );
}
