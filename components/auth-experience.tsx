"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Check, Eye, EyeOff, Github, Loader2 } from "lucide-react";

import { LogoIcone } from "@/components/brand/logo";
import { ensureHuman, loadTurnstile, TURNSTILE_SITE_KEY } from "@/lib/turnstile-client";

const Fundo = dynamic(() => import("@paper-design/shaders-react").then((m) => m.GrainGradient), { ssr: false });

const GoogleIcon = () => (
  <svg className="size-5" viewBox="0 0 48 48" aria-hidden>
    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.022 35.026 44 30.038 44 24c0-1.341-.138-2.65-.389-3.917z" />
  </svg>
);

/** Moldura das telas de entrada: formulário à esquerda, painel em movimento à direita. */
export function TelaEntrada({ titulo, children }: { titulo: React.ReactNode; children: React.ReactNode }) {
  const [parado, setParado] = React.useState(false);
  React.useEffect(() => setParado(matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  return (
    <div className="min-h-dvh bg-[#ECEFED] p-3 font-sans text-[#0E1116]">
      <div className="grid min-h-[calc(100dvh-1.5rem)] gap-3 lg:grid-cols-[0.94fr_1.06fr]">
        <main id="conteudo" tabIndex={-1} className="flex flex-col rounded-lg border border-[#0E1116]/10 bg-white px-5 py-6 sm:px-10 lg:px-14">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5"><LogoIcone className="size-9" /><span className="text-base font-semibold tracking-tight sm:text-lg">GitAnalytica</span></Link>
            <Link href="/" className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap text-sm text-[#0E1116]/65 hover:text-[#0E1116]"><ArrowLeft className="size-4" />Voltar ao site</Link>
          </div>
          <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center py-10">{children}</div>
        </main>
        <aside className="relative hidden overflow-hidden rounded-lg bg-[#0E1116] p-12 text-white lg:flex">
          <div aria-hidden className="absolute inset-0 [background:radial-gradient(circle_at_85%_10%,#3DD6A3,transparent_45%),radial-gradient(circle_at_10%_95%,#0F8A62,transparent_45%)]" />
          <Fundo speed={parado ? 0 : 1} scale={1} softness={0.5} intensity={0.5} noise={0.25} shape="corners" frame={2854.5} colors={["#EAFBF4", "#3DD6A3", "#0F8A62", "#B8F28B"]} colorBack="#00000000" className="!absolute inset-0 bg-[#0E1116]" />
          <div className="relative z-10 flex w-full flex-col justify-between">
            <h2 className="max-w-[640px] pt-10 text-5xl font-medium leading-[0.98] tracking-[-0.05em] xl:text-[70px]">{titulo}</h2>
            <Link href="/#recursos" className="mb-10 inline-flex h-12 items-center gap-3 self-start rounded-[10px] border border-white/25 bg-black/25 px-5 text-base font-medium text-white/90 backdrop-blur-sm transition-colors hover:border-white/50 hover:text-white">Ver o que ele mede</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export const tituloEntrada = "text-balance text-3xl font-medium tracking-[-0.04em] sm:text-4xl xl:text-[46px] xl:leading-[1.05]";
const campo = "h-14 w-full rounded-[10px] border border-[#0E1116]/15 bg-white px-4 text-base outline-none transition-colors placeholder:text-[#0E1116]/45 focus:border-[#0F8A62] focus:ring-4 focus:ring-[#0F8A62]/15";
export const botaoEntrada = "flex h-14 w-full items-center justify-center gap-2 rounded-[10px] bg-[#0E1116] text-base font-medium text-white transition-colors hover:bg-[#0F8A62] disabled:opacity-60";
const social = "flex h-14 items-center justify-center gap-3 rounded-[10px] border border-[#0E1116]/15 text-base font-medium transition-colors hover:bg-[#0E1116]/5 disabled:opacity-60";

export function CampoSenha({ rotulo = "Senha", ...p }: { rotulo?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [ver, setVer] = React.useState(false);
  return (
    <label className="relative block">
      <span className="sr-only">{rotulo}</span>
      <input {...p} type={ver ? "text" : "password"} required placeholder={rotulo} className={`${campo} pr-14`} />
      <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Esconder a senha" : "Mostrar a senha"} className="absolute inset-y-0 right-1 grid w-12 place-items-center text-[#0E1116]/55 hover:text-[#0E1116]">{ver ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
    </label>
  );
}

type Props = {
  mode: "login" | "register";
  onLogin: (email: string, senha: string) => Promise<string | void>;
  onRegister: (d: { name: string; email: string; password: string }) => Promise<string | void>;
  onSocial: (p: "github" | "google") => Promise<string | void>;
  onEsqueci: (email: string) => Promise<string>;
  onSwitchMode: () => void;
  initialEmail?: string;
  /** Esconde o convite para criar conta. */
  semCadastro: boolean;
  aviso?: string;
};

export default function AuthExperience({ mode, onLogin, onRegister, onSocial, onEsqueci, onSwitchMode, initialEmail = "", semCadastro, aviso }: Props) {
  const novo = mode === "register";
  const [nome, setNome] = React.useState("");
  const [email, setEmail] = React.useState(initialEmail);
  const [senha, setSenha] = React.useState("");
  const [aceito, setAceito] = React.useState(false);
  const [ocupado, setOcupado] = React.useState("");
  const [erro, setErro] = React.useState("");
  const [recado, setRecado] = React.useState("");

  React.useEffect(() => { loadTurnstile(); }, []);

  async function fazer(qual: string, f: () => Promise<string | void>) {
    setErro(""); setRecado(""); setOcupado(qual);
    try { const e = await f(); if (e) setErro(e); } catch { setErro("Algo não respondeu. Tente de novo."); } finally { setOcupado(""); }
  }
  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (novo && senha.length < 8) return setErro("Use uma senha com 8 caracteres ou mais.");
    if (novo && !aceito) return setErro("Falta aceitar os termos e a política de privacidade.");
    fazer("email", async () => {
      const h = await ensureHuman();
      if (!h.ok) return h.reason;
      return novo ? onRegister({ name: nome.trim(), email, password: senha }) : onLogin(email, senha);
    });
  };
  const esqueci = () => {
    if (!/.+@.+\..+/.test(email)) return setErro("Escreva o seu e-mail no campo e toque de novo em Esqueci a senha.");
    fazer("esqueci", async () => { const h = await ensureHuman(); if (!h.ok) return h.reason; setRecado(await onEsqueci(email)); });
  };

  return (
    <TelaEntrada titulo={novo ? <>Meça o que<br />você entrega</> : <>Seu código,<br />em números</>}>
      <h1 className={tituloEntrada}>{novo ? "Crie a sua conta" : "Entre no painel"}</h1>
      <p className="mt-3 text-base text-[#0E1116]/65">{novo ? "Depois é só ligar o GitHub." : "Entre com o GitHub e os repositórios já aparecem."}</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <button type="button" className={social} disabled={!!ocupado} onClick={() => fazer("github", () => onSocial("github"))}>{ocupado === "github" ? <Loader2 className="size-5 animate-spin" /> : <Github className="size-5" />}GitHub</button>
        <button type="button" className={social} disabled={!!ocupado} onClick={() => fazer("google", () => onSocial("google"))}>{ocupado === "google" ? <Loader2 className="size-5 animate-spin" /> : <GoogleIcon />}Google</button>
      </div>
      <div className="my-6 flex items-center gap-4 text-sm text-[#0E1116]/55"><span className="h-px flex-1 bg-[#0E1116]/12" />ou<span className="h-px flex-1 bg-[#0E1116]/12" /></div>

      <form onSubmit={enviar} className="space-y-3">
        {novo && <label className="block"><span className="sr-only">Nome completo</span><input value={nome} onChange={(e) => setNome(e.target.value)} required placeholder="Nome completo" autoComplete="name" className={campo} /></label>}
        <label className="block"><span className="sr-only">E-mail</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" autoComplete="email" className={campo} /></label>
        <CampoSenha value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete={novo ? "new-password" : "current-password"} />
        {novo ? (
          <label className="flex cursor-pointer items-start gap-3 py-1 text-sm text-[#0E1116]/75">
            <input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} className="peer sr-only" />
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border border-[#0E1116]/30 text-transparent peer-checked:border-[#0F8A62] peer-checked:bg-[#0F8A62] peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-[#0F8A62]/20"><Check className="size-3.5" /></span>
            <span>Li e aceito os <Link href="/legal/termos" target="_blank" className="underline underline-offset-2">termos</Link> e a <Link href="/legal/privacidade" target="_blank" className="underline underline-offset-2">política de privacidade</Link>.</span>
          </label>
        ) : (
          <div className="flex justify-end"><button type="button" onClick={esqueci} disabled={!!ocupado} className="min-h-10 text-sm text-[#0F8A62] underline-offset-4 hover:underline">Esqueci a senha</button></div>
        )}
        {aviso && !erro && !recado && <p role="status" className="rounded-[10px] bg-[#0E1116]/5 px-4 py-3 text-sm">{aviso}</p>}
        {recado && <p role="status" className="rounded-[10px] bg-[#0F8A62]/10 px-4 py-3 text-sm text-[#0A5C41]">{recado}</p>}
        {erro && <p role="alert" className="rounded-[10px] bg-[#C62828]/10 px-4 py-3 text-sm text-[#A61B1B]">{erro}</p>}
        {TURNSTILE_SITE_KEY && <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="light" data-language="pt-br" data-size="flexible" />}
        <button type="submit" disabled={!!ocupado} className={botaoEntrada}>{(ocupado === "email" || ocupado === "esqueci") && <Loader2 className="size-5 animate-spin" />}{novo ? "Criar conta" : "Entrar"}</button>
      </form>
      {!semCadastro && <p className="mt-6 text-center text-sm text-[#0E1116]/65">{novo ? "Já tem conta?" : "Ainda não tem conta?"} <button type="button" onClick={onSwitchMode} className="font-medium text-[#0F8A62] hover:underline">{novo ? "Entrar" : "Criar conta"}</button></p>}
    </TelaEntrada>
  );
}
