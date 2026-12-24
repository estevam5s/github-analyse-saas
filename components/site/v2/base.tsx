"use client";

// Peças do site v2 (estrutura inspirada em páginas de produto de dev: trilhos laterais, títulos grandes,
// telas do produto sobre papel quadriculado). Marca, textos e telas são do GitAnalytica.
import * as React from "react";
import Link from "next/link";
import { LogoIcone } from "@/components/brand/logo";

import { cx } from "./util";
export { cx };

/** Símbolo próprio: barras de um gráfico dentro de um quadrado arredondado (nada da marca do GitHub). */
export function Marca({ className = "" }: { className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-2 font-semibold tracking-[-0.02em] text-[#0E1116]", className)}>
      <LogoIcone className="size-8" />
      GitAnalytica
    </span>
  );
}

/** Aparece ao entrar na tela (respeita "menos movimento"). */
export function Revelar({ children, className = "", atraso = 0, as: Tag = "div" }: { children: React.ReactNode; className?: string; atraso?: number; as?: any }) {
  const ref = React.useRef<HTMLElement>(null);
  const [vis, setVis] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVis(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={cx("lp-revelar", vis && "lp-visivel", className)} style={{ transitionDelay: `${atraso}ms` }}>
      {children}
    </Tag>
  );
}

/** Número que conta até o valor quando aparece. */
export function Contador({ valor, sufixo = "", prefixo = "" }: { valor: number; sufixo?: string; prefixo?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(valor); return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const ini = performance.now();
      const passo = (t: number) => {
        const p = Math.min(1, (t - ini) / 1100);
        setN(Math.round(valor * (1 - Math.pow(1 - p, 4))));
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [valor]);
  return <span ref={ref}>{prefixo}{n.toLocaleString("pt-BR")}{sufixo}</span>;
}

/** Faixa colorida entre o topo e a vitrine. */
export function Faixa() {
  const cores = ["#7AA7FF", "#3DD6A3", "#7AA7FF", "#F5B83D", "#FF8A7A", "#3DD6A3"];
  return (
    <div className="flex h-[5px] w-full" aria-hidden>
      {cores.map((c, i) => <span key={i} className="lp-faixa h-full flex-1" style={{ background: c, animationDelay: `${i * 90}ms` }} />)}
    </div>
  );
}

/** Moldura com trilhos verticais finos, como as páginas de produto de dev. */
export function Trilhos({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx("relative mx-auto w-full max-w-[1280px] border-x border-[#E6E8EB]", className)}>{children}</div>
  );
}

export function Botao({ href, children, variante = "escuro", className = "", ...rest }: { href: string; children: React.ReactNode; variante?: "escuro" | "claro" | "verde"; className?: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const estilos = {
    escuro: "bg-[#0E1116] text-white hover:bg-[#262B33]",
    claro: "border border-[#D0D5DB] bg-white text-[#0E1116] hover:bg-[#F6F7F8]",
    verde: "bg-[#0F8A62] text-white hover:bg-[#0C7553]",
  }[variante];
  return (
    <Link href={href} className={cx("inline-flex h-12 items-center justify-center gap-2 rounded-[10px] px-6 text-[16px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F8A62] focus-visible:ring-offset-2", estilos, className)} {...rest}>
      {children}
    </Link>
  );
}
