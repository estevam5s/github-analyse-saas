"use client";

import { COMECAR } from "@/lib/signup";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "GitAnalytica";

const LINKS = [
  { href: "/#recursos", label: "Recursos" },
  { href: "/#ia", label: "IA" },
  { href: "/#planos", label: "Planos" },
  { href: "/#faq", label: "FAQ" },
];

// Menu hamburguer FULL-SCREEN para o mobile (ocupa a tela toda).
export function MobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button type="button" aria-label="Abrir menu" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-md text-ink">
        <Menu className="size-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex min-h-dvh w-full flex-col bg-canvas px-4 py-3">
          <div className="flex h-14 items-center justify-between">
            <Link href="/" onClick={close} className="inline-flex items-center gap-2 font-bold tracking-tight">
              <span className="grid size-6 place-items-center rounded-sm bg-ink text-[13px] leading-none text-canvas" aria-hidden>◰</span>
              <span className="text-ink">{APP_NAME}</span>
            </Link>
            <button type="button" aria-label="Fechar menu" onClick={close} className="grid size-12 place-items-center rounded-full text-ink">
              <X className="size-8" strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between pb-8 pt-12">
            <nav className="flex flex-col gap-8">
              {LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={close} className="text-4xl font-semibold leading-none text-ink transition-opacity hover:opacity-70">
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-3">
              <Link href="/login" onClick={close} className="flex h-14 items-center justify-center rounded-2xl border border-hairline text-lg font-medium text-ink">
                Entrar
              </Link>
              <Link href={COMECAR.href} onClick={close} className="flex h-16 items-center justify-center rounded-2xl bg-ink text-xl font-semibold text-canvas">
                {COMECAR.texto}
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
