"use client";

import * as React from "react";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import AuthExperience from "@/components/auth-experience";
import { destinoSeguro } from "@/lib/destino";
import { SIGNUP_DISABLED_MSG, SIGNUP_ENABLED } from "@/lib/signup";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}

function Inner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = destinoSeguro(params.get("next"), "/dashboard");
  const supabase = React.useMemo(() => createSupabaseBrowser(), []);
  const [mode, setMode] = React.useState<"login" | "register">(SIGNUP_ENABLED && params.get("mode") === "signup" ? "register" : "login");
  const erro = params.get("error");
  const aviso = !SIGNUP_ENABLED && (params.get("mode") === "signup" || erro === "signup_disabled") ? SIGNUP_DISABLED_MSG : erro ? "Não deu para concluir a entrada. Tente de novo." : "";
  React.useEffect(() => { if (SIGNUP_ENABLED && params.get("mode") === "signup") setMode("register"); }, [params]);

  async function onLogin(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return "E-mail ou senha incorretos.";
    router.push(next); router.refresh();
  }
  async function onRegister({ name, email, password }: { name: string; email: string; password: string }) {
    if (!SIGNUP_ENABLED) return SIGNUP_DISABLED_MSG;
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
    if (error) return "Não deu para criar a conta com esses dados.";
    if (data.session) { router.push(next); router.refresh(); return; }
    return "Conta criada. Confirme pelo link que mandamos no seu e-mail.";
  }
  async function onSocial(provider: "github" | "google") {
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      ...(provider === "github" ? { scopes: "read:user user:email repo read:org" } : {}),
    } });
    if (error) return "Não deu para abrir essa entrada. Use o e-mail e a senha.";
  }
  async function onEsqueci(email: string) {
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/nova-senha` });
    return "Se existir uma conta com esse e-mail, o link para trocar a senha chega em alguns minutos.";
  }

  return (
    <AuthExperience
      mode={mode}
      initialEmail={(params.get("email") || "").slice(0, 254)}
      onLogin={onLogin}
      onRegister={onRegister}
      onSocial={onSocial}
      onEsqueci={onEsqueci}
      semCadastro={!SIGNUP_ENABLED}
      aviso={aviso}
      onSwitchMode={() => setMode((m) => (m === "login" ? "register" : "login"))}
    />
  );
}
