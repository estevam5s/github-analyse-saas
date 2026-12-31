"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowUpRight, Check, ChevronRight, LogOut, Lock, Menu, Moon, PanelLeft, PanelLeftDashed, Search, Sun, X } from "lucide-react";

import { LogoIcone } from "@/components/brand/logo";
import { Avisos } from "@/components/shell/avisos";
import { Paleta } from "@/components/shell/paleta";
import { useFora } from "@/components/shell/menu";

export type ShellItem = { href: string; label: string; icon: React.ElementType; locked?: boolean; exact?: boolean; filhos?: Omit<ShellItem, "icon" | "filhos">[] };
export type ShellSection = { title?: string; items: ShellItem[] };
export type ShellConta = { nome: string; email: string | null; avatar?: string | null };
type Tema = "claro" | "escuro";

const gravar = (k: string, v: string) => { document.cookie = `${k}=${v}; path=/; max-age=31536000; samesite=lax`; };

/**
 * Casca dos painéis (usuário e admin) no desenho do Shopify.
 * A barra nasce aberta. O botão do topo a recolhe: aí ela vira um trilho de ícones que abre ao passar
 * o mouse e fecha ao sair, sempre levando o conteúdo junto. A escolha e o tema ficam em cookie,
 * para o servidor já desenhar a página no estado certo.
 */
export function AppShell({ sections, footer, tabbar, plano, brand, conta, avisos, buscarRepos, pinnedInicial, temaInicial = "claro", children }: {
  sections: ShellSection[]; footer: ShellItem[]; tabbar: ShellItem[]; plano?: { texto: string; acao: string; href: string }; brand: { name: string; href: string }; conta?: ShellConta; avisos?: boolean; buscarRepos?: boolean;
  pinnedInicial: boolean; temaInicial?: Tema; children: React.ReactNode;
}) {
  const pathname = usePathname(), search = useSearchParams();
  const [fixa, setFixa] = React.useState(pinnedInicial);
  const [menu, setMenu] = React.useState(false);
  const [tema, setTema] = React.useState<Tema>(temaInicial);
  const [busca, setBusca] = React.useState(false);
  const [perfil, setPerfil] = React.useState(false);
  const [sino, setSino] = React.useState(false);
  const [fechadas, setFechadas] = React.useState<string[]>([]);
  const pe = React.useRef<HTMLDivElement>(null);
  useFora(pe, perfil, () => setPerfil(false));

  React.useEffect(() => { try { setFechadas(JSON.parse(localStorage.getItem("ga-grupos") ?? "[]")); } catch { /* guarda corrompida */ } }, []);
  React.useEffect(() => { setMenu(false); setPerfil(false); setBusca(false); }, [pathname, search]);
  React.useEffect(() => {
    const t = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setBusca((b) => !b); }
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", t);
    return () => window.removeEventListener("keydown", t);
  }, []);

  const alternarFixa = (e: React.MouseEvent<HTMLButtonElement>) => { gravar("sx-lateral", fixa ? "auto" : "fixa"); setFixa(!fixa); e.currentTarget.blur(); };
  const trocarTema = () => { const n = tema === "claro" ? "escuro" : "claro"; gravar("ga-tema", n); setTema(n); };
  const alternarGrupo = (t: string) => setFechadas((f) => { const n = f.includes(t) ? f.filter((x) => x !== t) : [...f, t]; localStorage.setItem("ga-grupos", JSON.stringify(n)); return n; });

  const ativo = (it: { href: string; exact?: boolean }) => {
    const [base, query] = it.href.split("?");
    if (query) { const [k, v] = query.split("="); return pathname === base && search.get(k) === v; }
    if (it.exact || base === "/dashboard" || base === "/admin") return pathname === base && !search.get("tab");
    return pathname === base || pathname.startsWith(base + "/");
  };
  const linha = (it: ShellItem) => {
    const dentro = it.filhos?.some(ativo), aberto = it.filhos && (dentro || ativo(it));
    return (
      <React.Fragment key={it.href}>
        <Link href={it.href} className="sx-nav" aria-current={ativo(it) ? "page" : undefined} title={it.label}>
          <it.icon aria-hidden /><span className="sx-rot">{it.label}</span>{it.locked && <Lock className="sx-nav-lock" aria-label="pede outro plano" />}
        </Link>
        {aberto && it.filhos!.map((f) => <Link key={f.href} href={f.href} className="sx-nav filho" aria-current={ativo(f) ? "page" : undefined}><span className="sx-rot">{f.label}</span>{f.locked && <Lock className="sx-nav-lock" aria-label="pede outro plano" />}</Link>)}
      </React.Fragment>
    );
  };
  const rotas = [...sections.flatMap((s) => s.items), ...footer].flatMap((i) => [i, ...(i.filhos ?? []).map((f) => ({ ...f, icon: i.icon }))]);

  return (
    <div className="sx-app" data-lateral={fixa ? "fixa" : "auto"} data-tema={tema} data-menu={menu ? "aberto" : undefined}>
      <header className="sx-mtop">
        <Link href={brand.href} className="flex items-center gap-2.5"><LogoIcone className="sx-rail-logo" /><span className="sx-rail-name">{brand.name}</span></Link>
        <span className="flex"><button onClick={() => setBusca(true)} aria-label="Buscar"><Search className="size-5" /></button><button onClick={() => setMenu(true)} aria-label="Abrir menu" aria-expanded={menu}><Menu className="size-5" /></button></span>
      </header>
      {menu && <div className="sx-veu lg:hidden" onClick={() => setMenu(false)} aria-hidden />}

      <aside className="sx-rail" aria-label="Navegação" data-aberta={perfil || sino ? "" : undefined}>
        <div className="sx-rail-top">
          <Link href={brand.href} className="flex min-w-0 items-center gap-2.5" title={brand.name}><LogoIcone className="sx-rail-logo" /><span className="sx-rail-name truncate">{brand.name}</span></Link>
          <button className="sx-pin so-mesa" onClick={alternarFixa} aria-pressed={fixa} aria-label={fixa ? "Recolher a barra lateral" : "Fixar a barra lateral aberta"} title={fixa ? "Recolher (passa a abrir com o mouse)" : "Fixar aberta"}>{fixa ? <PanelLeft /> : <PanelLeftDashed />}</button>
          <button className="sx-pin so-cel" onClick={() => setMenu(false)} aria-label="Fechar menu"><X /></button>
        </div>
        <button type="button" className="sx-busca" onClick={() => setBusca(true)} title="Buscar"><Search aria-hidden /><span className="sx-rot">Buscar</span><kbd>⌘K</kbd></button>
        <nav className="sx-rail-scroll">
          {sections.map((sec, i) => {
            const aberta = !sec.title || !fechadas.includes(sec.title) || sec.items.some(ativo);
            return <React.Fragment key={i}>{sec.title && <button type="button" className="sx-rail-group" aria-expanded={aberta} onClick={() => alternarGrupo(sec.title!)}>{sec.title}<ChevronRight aria-hidden /></button>}{aberta && sec.items.map(linha)}</React.Fragment>;
          })}
        </nav>
        <div className="sx-rail-foot" ref={pe}>
          {footer.map(linha)}
          {conta ? (
            <div className="sx-conta flex items-center">
              <button type="button" className="sx-nav" aria-expanded={perfil} aria-haspopup="menu" onClick={() => setPerfil((p) => !p)} title={conta.nome}>
                <span className="sx-avatar" aria-hidden>{conta.avatar ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={conta.avatar} alt="" /> : conta.nome.slice(0, 2).toUpperCase()}</span><span className="sx-rot truncate">{conta.nome}</span>
              </button>
              {avisos && <Avisos aoAbrir={setSino} />}
            </div>
          ) : <Sair />}
          {!conta && <button type="button" className="sx-nav w-full" onClick={trocarTema}>{tema === "claro" ? <Moon aria-hidden /> : <Sun aria-hidden />}<span className="sx-rot">{tema === "claro" ? "Usar tema escuro" : "Usar tema claro"}</span></button>}
          {plano && <div className="sx-plan">{plano.texto}<Link href={plano.href}>{plano.acao}</Link></div>}
          {perfil && conta && (
            <div className="sx-menu fixo" role="menu" style={{ left: 12, bottom: 118, width: 236 }}>
              <p className="truncate px-2.5 pb-2 pt-1.5 text-[12.5px] text-mute">{conta.email}</p>
              <button type="button" role="menuitemradio" aria-checked={tema === "claro"} className="sx-op" onClick={() => tema !== "claro" && trocarTema()}><Sun />Tema claro{tema === "claro" && <Check className="ml-auto" />}</button>
              <button type="button" role="menuitemradio" aria-checked={tema === "escuro"} className="sx-op" onClick={() => tema !== "escuro" && trocarTema()}><Moon />Tema escuro{tema === "escuro" && <Check className="ml-auto" />}</button>
              <Link href="/" role="menuitem" className="sx-op"><ArrowUpRight />Voltar ao site</Link>
              <form action="/auth/signout" method="post"><button type="submit" role="menuitem" className="sx-op"><LogOut />Sair</button></form>
            </div>
          )}
        </div>
      </aside>

      <div className="sx-main">{children}</div>
      <div className="sx-moldura" aria-hidden />
      {busca && <Paleta rotas={rotas} repos={!!buscarRepos} fechar={() => setBusca(false)} />}

      <nav className="sx-tabbar" aria-label="Atalhos">
        {tabbar.map((it) => <Link key={it.href} href={it.href} aria-current={ativo(it) ? "page" : undefined} aria-label={it.label}><it.icon aria-hidden /></Link>)}
        <button onClick={() => setMenu(true)} aria-label="Todas as telas"><Menu aria-hidden /></button>
      </nav>
    </div>
  );
}

const Sair = () => <form action="/auth/signout" method="post"><button type="submit" className="sx-nav w-full"><LogOut aria-hidden /><span className="sx-rot">Sair</span></button></form>;
