"use client";

import * as React from "react";
import { LogoIcone } from "@/components/brand/logo";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Lock, LogOut, Menu, Moon, Pin, PinOff, Sun, SunMoon, X } from "lucide-react";

import { cn } from "@/lib/utils";

export type ShellItem = { href: string; label: string; icon: React.ElementType; locked?: boolean; exact?: boolean };
export type ShellSection = { title?: string; items: ShellItem[] };

type Tema = "auto" | "claro" | "escuro";

/**
 * Casca dos painéis (usuário e admin) no desenho Sixpence.
 * A barra lateral é um trilho de ícones: passar o mouse (ou o foco do teclado)
 * abre por cima do conteúdo, tirar o cursor fecha. O alfinete no canto
 * superior direito fixa a barra aberta e empurra o conteúdo; a escolha fica
 * num cookie para o servidor já desenhar a página no estado certo.
 */
export function AppShell({
  sections,
  footer,
  tabbar,
  badge,
  brand,
  pinnedInicial,
  children,
}: {
  sections: ShellSection[];
  footer: ShellItem[];
  tabbar: ShellItem[];
  badge?: { label: string; value: string };
  brand: { name: string; mark: string; href: string };
  pinnedInicial: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const search = useSearchParams();
  const [fixa, setFixa] = React.useState(pinnedInicial);
  const [menu, setMenu] = React.useState(false);
  const [tema, setTema] = React.useState<Tema>("auto");

  React.useEffect(() => {
    const t = localStorage.getItem("sx-tema") as Tema | null;
    if (t === "claro" || t === "escuro") setTema(t);
  }, []);
  React.useEffect(() => setMenu(false), [pathname, search]);
  React.useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);

  const alternarFixa = () =>
    setFixa((f) => {
      document.cookie = `sx-lateral=${f ? "auto" : "fixa"}; path=/; max-age=31536000; samesite=lax`;
      return !f;
    });
  const proximoTema = () =>
    setTema((t) => {
      const n: Tema = t === "auto" ? "escuro" : t === "escuro" ? "claro" : "auto";
      if (n === "auto") localStorage.removeItem("sx-tema");
      else localStorage.setItem("sx-tema", n);
      return n;
    });

  const ativo = (it: ShellItem) => {
    const [base, query] = it.href.split("?");
    if (query) {
      const [k, v] = query.split("=");
      return pathname === base && search.get(k) === v;
    }
    if (it.exact || base === "/dashboard" || base === "/admin") return pathname === base && !search.get("tab");
    return pathname === base || pathname.startsWith(base + "/");
  };

  const Item = ({ it }: { it: ShellItem }) => (
    <Link href={it.href} className="sx-nav" aria-current={ativo(it) ? "page" : undefined} title={it.label}>
      <it.icon aria-hidden />
      <span className="sx-rot">{it.label}</span>
      {it.locked && <Lock className="sx-nav-lock sx-rot" aria-label="requer upgrade" />}
    </Link>
  );

  const TemaIcone = tema === "escuro" ? Moon : tema === "claro" ? Sun : SunMoon;
  const temaRotulo = tema === "escuro" ? "Tema escuro" : tema === "claro" ? "Tema claro" : "Tema do sistema";

  return (
    <div
      className="sx-app"
      data-lateral={fixa ? "fixa" : "auto"}
      data-tema={tema === "auto" ? undefined : tema}
      data-menu={menu ? "aberto" : undefined}
    >
      <header className="sx-mtop">
        <Link href={brand.href} className="flex items-center gap-2.5">
          <LogoIcone className="sx-rail-logo" />
          <span className="sx-rail-name">{brand.name}</span>
        </Link>
        <button onClick={() => setMenu(true)} aria-label="Abrir menu" className="grid size-10 place-items-center rounded-full">
          <Menu className="size-5" />
        </button>
      </header>
      {menu && <div className="sx-veu lg:hidden" onClick={() => setMenu(false)} aria-hidden />}

      <aside className="sx-rail" aria-label="Navegação">
        <div className="sx-rail-top">
          <Link href={brand.href} className="flex min-w-0 items-center gap-2.5" title={brand.name}>
            <LogoIcone className="sx-rail-logo" />
            <span className="sx-rail-name sx-rot truncate">{brand.name}</span>
          </Link>
          <button
            className="sx-pin"
            onClick={alternarFixa}
            aria-pressed={fixa}
            aria-label={fixa ? "Soltar a barra lateral" : "Fixar a barra lateral aberta"}
            title={fixa ? "Soltar (abre ao passar o mouse)" : "Fixar rotas"}
          >
            {fixa ? <PinOff className="size-4" /> : <Pin className="size-4" />}
          </button>
          <button className="ml-auto grid size-9 place-items-center rounded-full lg:hidden" onClick={() => setMenu(false)} aria-label="Fechar menu">
            <X className="size-5" />
          </button>
        </div>

        <div className="sx-rail-scroll">
          {badge && (
            <div className="sx-plan sx-metal">
              <span className="opacity-75">{badge.label}</span>
              <span className="font-bold uppercase">{badge.value}</span>
            </div>
          )}
          <nav>
            {sections.map((sec, i) => (
              <React.Fragment key={i}>
                {sec.title ? <p className="sx-rail-group">{sec.title}</p> : i > 0 && <div className="h-2" />}
                {sec.items.map((it) => <Item key={it.href} it={it} />)}
              </React.Fragment>
            ))}
          </nav>
        </div>

        <div className="sx-rail-foot">
          {footer.map((it) => <Item key={it.href} it={it} />)}
          <button type="button" className="sx-nav w-full" onClick={proximoTema} title={temaRotulo}>
            <TemaIcone aria-hidden />
            <span className="sx-rot">{temaRotulo}</span>
          </button>
          <form action="/auth/signout" method="post">
            <button type="submit" className="sx-nav w-full" title="Sair">
              <LogOut aria-hidden />
              <span className="sx-rot">Sair</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="sx-main">{children}</div>

      <nav className="sx-tabbar" aria-label="Atalhos">
        {tabbar.map((it) => (
          <Link key={it.href} href={it.href} aria-current={ativo(it) ? "page" : undefined} aria-label={it.label} title={it.label}>
            <it.icon aria-hidden />
          </Link>
        ))}
        <button onClick={() => setMenu(true)} aria-label="Todas as rotas" className={cn()}>
          <Menu aria-hidden />
        </button>
      </nav>
    </div>
  );
}
