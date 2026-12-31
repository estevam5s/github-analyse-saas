"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { GitBranch, Search } from "lucide-react";

type Rota = { href: string; label: string; icon: React.ElementType };
type Repo = { nome: string; privado: boolean; lingua: string | null };
let guardados: Promise<Repo[]> | null = null; // uma busca por visita
const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** ⌘K: vai para qualquer tela ou repositório. */
export function Paleta({ rotas, repos, fechar }: { rotas: Rota[]; repos: boolean; fechar: () => void }) {
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [lista, setLista] = React.useState<Repo[] | null>(repos ? null : []);
  const [i, setI] = React.useState(0);
  const caixa = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    if (repos) { guardados ??= fetch("/api/painel/repos").then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => d.repos); guardados.then(setLista).catch(() => { guardados = null; setLista([]); }); }
    return () => antes?.focus?.();
  }, [repos]);

  const t = semAcento(q.trim());
  const telas = rotas.filter((r) => !t || semAcento(r.label).includes(t)).slice(0, t ? 8 : 20);
  const achados = t && lista ? lista.filter((r) => semAcento(r.nome).includes(t)).slice(0, 12) : [];
  const tudo = [...telas.map((r) => r.href), ...achados.map((r) => `/dashboard/repositorios/${r.nome}`)];
  React.useEffect(() => setI(0), [q]);
  React.useEffect(() => { caixa.current?.querySelector("[data-foco]")?.scrollIntoView({ block: "nearest" }); }, [i]);
  const ir = (h?: string) => { if (h) { fechar(); router.push(h); } };
  const tecla = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(tudo.length - 1, x + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); ir(tudo[i]); }
    else if (e.key === "Escape") { e.stopPropagation(); fechar(); }
  };
  const op = (h: string, n: number, dentro: React.ReactNode) => <button key={h} type="button" role="option" aria-selected={n === i} data-foco={n === i ? "" : undefined} className="sx-op" onMouseMove={() => setI(n)} onClick={() => ir(h)}>{dentro}</button>;
  return (
    <div className="sx-paleta" onPointerDown={(e) => e.target === e.currentTarget && fechar()}>
      <div role="dialog" aria-modal="true" aria-label="Buscar" ref={caixa} onKeyDown={tecla}>
        <div className="relative"><Search className="absolute left-4 top-[17px] size-5 text-mute" aria-hidden /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={repos ? "Uma tela ou um repositório" : "Uma tela"} aria-label="Buscar" /></div>
        <div role="listbox" aria-label="Resultados" className="max-h-[52vh] overflow-y-auto p-2">
          {telas.map((r, n) => op(r.href, n, <><r.icon />{r.label}</>))}
          {achados.length > 0 && <p className="px-2.5 pb-1 pt-3 text-[12px] font-medium text-mute">Repositórios</p>}
          {achados.map((r, n) => op(`/dashboard/repositorios/${r.nome}`, telas.length + n, <><GitBranch /><span className="truncate">{r.nome}</span><span className="ml-auto shrink-0 text-[12px] text-mute">{r.privado ? "privado" : r.lingua}</span></>))}
          {!tudo.length && <p className="px-3 py-8 text-center text-[14px] text-mute">{lista === null ? "Buscando nos repositórios." : `Nada com "${q}".`}</p>}
          {!t && repos && <p className="px-2.5 pt-3 text-[12.5px] text-mute">{lista === null ? "Carregando os repositórios." : lista.length ? `Digite para procurar em ${lista.length} repositórios.` : "Ligue o GitHub para procurar repositórios."}</p>}
        </div>
      </div>
    </div>
  );
}
