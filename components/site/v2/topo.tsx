"use client";

import { COMECAR } from "@/lib/signup";
import * as React from "react";
import Link from "next/link";
import { ChevronDown, Menu, Search, X } from "lucide-react";

import { createSupabaseBrowser } from "@/lib/supabase/client";
import { Marca, cx } from "./base";

type Item = { titulo: string; texto: string; href: string };
const MENUS: { nome: string; grupos: { titulo: string; itens: Item[] }[] }[] = [
  { nome: "Produto", grupos: [
    { titulo: "Medir", itens: [
      { titulo: "Analytics de engenharia", texto: "Commits, PRs, releases e cadência", href: "/#plataforma" },
      { titulo: "Métricas DORA", texto: "Lead time, frequência de deploy, falhas e recuperação", href: "/#plataforma" },
      { titulo: "Score de qualidade", texto: "Nota A+ a D por repositório", href: "/#recursos" },
    ] },
    { titulo: "Revisar", itens: [
      { titulo: "Code review por IA", texto: "Bugs, code smells e riscos em segundos", href: "/#ia" },
      { titulo: "Varredura de vulnerabilidades", texto: "Heurística AppSec com severidade e correção", href: "/#recursos" },
      { titulo: "Documentação automática", texto: "README, changelog e arquitetura", href: "/#ia" },
    ] },
  ] },
  { nome: "Para quem", grupos: [
    { titulo: "Times", itens: [
      { titulo: "Devs solo", texto: "Comece grátis com 3 repositórios", href: "/#planos" },
      { titulo: "Times pequenos", texto: "Pro com 60 repositórios e varredura", href: "/#planos" },
      { titulo: "Empresas", texto: "Organizações, SSO e white label", href: "/#planos" },
    ] },
  ] },
  { nome: "Recursos", grupos: [
    { titulo: "Aprender", itens: [
      { titulo: "Perguntas frequentes", texto: "Acesso ao GitHub, teste e reembolso", href: "/#faq" },
      { titulo: "Privacidade", texto: "Como tratamos os seus dados", href: "/legal/privacidade" },
      { titulo: "Termos de uso", texto: "Regras do serviço", href: "/legal/termos" },
    ] },
  ] },
];

function useSessao() {
  const [logado, setLogado] = React.useState<boolean | null>(null);
  React.useEffect(() => {
    const sb = createSupabaseBrowser();
    let vivo = true;
    sb.auth.getSession().then(({ data }) => { if (vivo) setLogado(!!data.session); });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setLogado(!!s));
    return () => { vivo = false; sub.subscription.unsubscribe(); };
  }, []);
  return logado;
}

export function Topo() {
  const logado = useSessao();
  const [aberto, setAberto] = React.useState<string | null>(null);
  const [movel, setMovel] = React.useState(false);
  const [busca, setBusca] = React.useState(false);
  const fechar = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // "/" abre a busca rápida, Esc fecha
  React.useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (e.key === "/" && !/input|textarea/i.test(alvo.tagName)) { e.preventDefault(); setBusca(true); }
      if (e.key === "Escape") { setBusca(false); setAberto(null); setMovel(false); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-[#E6E8EB] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center gap-6 px-5 lg:px-8">
        <Link href="/" aria-label="GitAnalytica, início"><Marca /></Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {MENUS.map((m) => (
            <div key={m.nome} className="relative" onMouseEnter={() => { clearTimeout(fechar.current); setAberto(m.nome); }} onMouseLeave={() => { fechar.current = setTimeout(() => setAberto(null), 120); }}>
              <button className="flex items-center gap-1 rounded-md px-3 py-2 text-[16px] text-[#0E1116] hover:text-[#0F8A62]" aria-expanded={aberto === m.nome} onClick={() => setAberto(aberto === m.nome ? null : m.nome)}>
                {m.nome}<ChevronDown className={cx("size-4 transition-transform", aberto === m.nome && "rotate-180")} />
              </button>
              {aberto === m.nome && (
                <div className="lp-menu absolute left-0 top-full z-50 mt-1 flex gap-8 rounded-2xl border border-[#E6E8EB] bg-white p-6 shadow-[0_24px_60px_-24px_rgba(14,17,22,0.25)]">
                  {m.grupos.map((g) => (
                    <div key={g.titulo} className="w-[260px]">
                      <p className="mb-3 text-[13px] font-medium text-[#5B6470]">{g.titulo}</p>
                      <ul className="flex flex-col gap-1">
                        {g.itens.map((it) => (
                          <li key={it.titulo}>
                            <a href={it.href} onClick={() => setAberto(null)} className="block rounded-lg px-2 py-2 hover:bg-[#F6F7F8]">
                              <span className="block text-[15px] font-semibold text-[#0E1116]">{it.titulo}</span>
                              <span className="block text-[13px] text-[#5B6470]">{it.texto}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          <a href="/#planos" className="rounded-md px-3 py-2 text-[16px] text-[#0E1116] hover:text-[#0F8A62]">Preços</a>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          <button onClick={() => setBusca(true)} className="hidden h-10 w-[260px] items-center gap-2 rounded-[10px] border border-[#D0D5DB] px-3 text-left text-[15px] text-[#5B6470] hover:border-[#9AA3AD] md:flex" aria-label="Buscar no site">
            <Search className="size-4" /> Buscar
            <kbd className="ml-auto rounded border border-[#D0D5DB] px-1.5 text-[12px]">/</kbd>
          </button>
          {logado ? (
            <Link href="/dashboard" className="inline-flex h-10 items-center rounded-[10px] bg-[#0E1116] px-4 text-[15px] font-semibold text-white hover:bg-[#262B33]">Painel</Link>
          ) : (
            <>
              <Link href="/login" className="hidden text-[16px] font-medium text-[#0E1116] hover:text-[#0F8A62] sm:inline">Entrar</Link>
              <Link href={COMECAR.href} className="inline-flex shrink-0 whitespace-nowrap h-10 items-center rounded-[10px] bg-[#0E1116] px-3 text-[14px] sm:px-4 sm:text-[15px] font-semibold text-white hover:bg-[#262B33]">{COMECAR.texto}</Link>
            </>
          )}
          <button className="grid size-10 place-items-center rounded-lg lg:hidden" onClick={() => setMovel(!movel)} aria-label={movel ? "Fechar menu" : "Abrir menu"} aria-expanded={movel}>
            {movel ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {movel && (
        <div className="max-h-[calc(100dvh-68px)] overflow-y-auto border-t border-[#E6E8EB] bg-white px-5 pb-6 lg:hidden">
          {MENUS.map((m) => (
            <details key={m.nome} className="border-b border-[#E6E8EB] py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[17px] font-semibold">{m.nome}<ChevronDown className="size-4" /></summary>
              <ul className="mt-2 flex flex-col">
                {m.grupos.flatMap((g) => g.itens).map((it) => (
                  <li key={it.titulo}><a href={it.href} onClick={() => setMovel(false)} className="block py-2 text-[15px] text-[#0E1116]">{it.titulo}<span className="block text-[13px] text-[#5B6470]">{it.texto}</span></a></li>
                ))}
              </ul>
            </details>
          ))}
          <a href="/#planos" onClick={() => setMovel(false)} className="block py-3 text-[17px] font-semibold">Preços</a>
          {!logado && <Link href="/login" className="mt-2 block text-[16px] font-medium">Entrar</Link>}
        </div>
      )}

      {busca && <BuscaRapida fechar={() => setBusca(false)} />}
    </header>
  );
}

const ATALHOS: Item[] = [
  ...MENUS.flatMap((m) => m.grupos.flatMap((g) => g.itens)),
  { titulo: "Planos e preços", texto: "Mensal ou anual com 20% de desconto", href: "/#planos" },
  { titulo: COMECAR.texto, texto: "7 dias de Pro grátis, sem cartão", href: COMECAR.href },
  { titulo: "Entrar", texto: "Acessar o painel", href: "/login" },
];

function BuscaRapida({ fechar }: { fechar: () => void }) {
  const [q, setQ] = React.useState("");
  const lista = ATALHOS.filter((a) => (a.titulo + " " + a.texto).toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-[#0E1116]/40 px-4 pt-[12vh]" onClick={fechar} role="dialog" aria-modal="true" aria-label="Buscar no site">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E6E8EB] bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-[#E6E8EB] px-4">
          <Search className="size-5 text-[#5B6470]" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar recursos, planos, ajuda" className="h-14 flex-1 bg-transparent text-[16px] outline-none" />
          <kbd className="rounded border border-[#D0D5DB] px-1.5 text-[12px] text-[#5B6470]">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {lista.length ? lista.map((a) => (
            <li key={a.titulo}><a href={a.href} onClick={fechar} className="block rounded-lg px-3 py-2.5 hover:bg-[#F6F7F8]"><span className="block text-[15px] font-semibold">{a.titulo}</span><span className="block text-[13px] text-[#5B6470]">{a.texto}</span></a></li>
          )) : <li className="px-3 py-6 text-center text-[14px] text-[#5B6470]">Nada encontrado para &ldquo;{q}&rdquo;.</li>}
        </ul>
      </div>
    </div>
  );
}
