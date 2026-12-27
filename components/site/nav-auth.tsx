"use client";

import { COMECAR } from "@/lib/signup";
import Link from "next/link";
import { useEffect, useState } from "react";

import { createSupabaseBrowser } from "@/lib/supabase/client";

/**
 * Ações de autenticação do header da landing.
 * - Sessão ativa  → botão "Dashboard".
 * - Sem sessão    → "Entrar" + "Começar grátis".
 * Enquanto a sessão é resolvida (leitura do storage local), mantém os botões
 * de deslogado para não piscar o "Dashboard" para quem não está autenticado.
 */
export function NavAuth() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowser();
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setAuthed(!!data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setAuthed(!!session);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (authed) {
    return (
      <Link
        href="/dashboard"
        className="inline-flex h-9 items-center rounded-sm bg-ink px-4 font-medium text-canvas hover:bg-ink-deep"
      >
        Dashboard
      </Link>
    );
  }

  return (
    <>
      <Link href="/login" className="text-body hover:text-ink">
        Entrar
      </Link>
      <Link
        href={COMECAR.href}
        className="inline-flex h-9 items-center rounded-sm bg-ink px-4 font-medium text-canvas hover:bg-ink-deep"
      >
        {COMECAR.texto}
      </Link>
    </>
  );
}
