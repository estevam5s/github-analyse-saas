"use client";

import * as React from "react";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import AuthExperience from "@/components/auth-experience";

export const dynamic = "force-dynamic";

const HERO = "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=1400&q=80"; // código/GitHub

export default function LoginPage() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}

function Inner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const supabase = React.useMemo(() => createSupabaseBrowser(), []);
  const [mode, setMode] = React.useState<"login" | "register">(params.get("mode") === "signup" ? "register" : "login");
  React.useEffect(() => { if (params.get("mode") === "signup") setMode("register"); }, [params]);

  async function onLogin(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return "E-mail ou senha incorretos.";
    router.push(next); router.refresh();
  }
  async function onRegister({ name, email, password }: { name: string; email: string; password: string }) {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
    if (error) return error.message;
    if (data.session) { router.push(next); router.refresh(); return; }
    return "Conta criada! Confirme seu e-mail para continuar.";
  }
  async function onGoogle() {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
  }

  return (
    <AuthExperience
      mode={mode}
      initialEmail={(params.get("email") || "").slice(0, 254)}
      appName="GitAnalytica"
      logoSrc="/logo-icone.svg"
      siteUrl="/"
      heroImageSrc={HERO}
      heroTagline="Analise repositórios, contribuições e produtividade no GitHub."
      accent="#0F8A62"
      onLogin={onLogin}
      onRegister={onRegister}
      onGoogle={onGoogle}
      onSwitchMode={() => setMode((m) => (m === "login" ? "register" : "login"))}
    />
  );
}
