"use client";

import { pedirAcesso, SIGNUP_ENABLED } from "@/lib/signup";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Activity, AlertTriangle, BarChart3, Bug, Check, FolderGit2, GitPullRequest, Pause, Play, Search, ShieldCheck, Sparkles } from "lucide-react";

import { cx } from "./base";

export function Hero() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams({ mode: "signup" });
    if (email.trim()) q.set("email", email.trim());
    if (!SIGNUP_ENABLED) { window.location.href = pedirAcesso(undefined, email.trim()); return; }
    router.push(`/login?${q}`);
  };
  return (
    <section className="relative overflow-hidden px-5 pb-20 pt-20 text-center sm:pt-28">
      <p className="lp-entra mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-[#E6E8EB] bg-white px-3 py-1 text-[13px] text-[#5B6470]" style={{ animationDelay: "0ms" }}>
        <span className="size-1.5 rounded-full bg-[#0F8A62]" /> Analytics, gestão e IA para os seus repositórios
      </p>
      <h1 className="lp-entra mx-auto max-w-[900px] text-[44px] font-medium leading-[1.04] tracking-[-0.035em] text-[#0E1116] sm:text-[64px] lg:text-[76px]" style={{ animationDelay: "80ms" }}>
        Seu código diz como o time anda. A gente traduz.
      </h1>
      <p className="lp-entra mx-auto mt-6 max-w-[640px] text-[18px] leading-relaxed text-[#5B6470] sm:text-[20px]" style={{ animationDelay: "160ms" }}>
        Métricas DORA, score de qualidade, code review e varredura de vulnerabilidades com IA, tudo lido dos seus repositórios do GitHub.
      </p>
      <form onSubmit={enviar} className="lp-entra mx-auto mt-10 flex max-w-[760px] flex-col gap-3 sm:flex-row" style={{ animationDelay: "240ms" }}>
        <div className="flex flex-1 items-center rounded-[12px] border border-[#D0D5DB] bg-[#F6F7F8] p-1.5 focus-within:border-[#0F8A62] focus-within:ring-2 focus-within:ring-[#0F8A62]/20">
          <label htmlFor="hero-email" className="sr-only">Seu e-mail</label>
          <input id="hero-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Seu e-mail" className="h-12 min-w-0 flex-1 bg-transparent px-3 text-[17px] text-[#0E1116] outline-none placeholder:text-[#7A838E]" />
          <button type="submit" className="h-12 shrink-0 rounded-[9px] bg-[#0F8A62] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-[#0C7553]">{SIGNUP_ENABLED ? "Começar grátis" : "Pedir acesso"}</button>
        </div>
        <a href="#planos" className="inline-flex h-[60px] items-center justify-center rounded-[12px] border border-[#D0D5DB] bg-white px-6 text-[16px] font-semibold text-[#0E1116] hover:bg-[#F6F7F8]">Ver planos</a>
      </form>
      <p className="lp-entra mt-4 text-[14px] text-[#5B6470]" style={{ animationDelay: "300ms" }}>{SIGNUP_ENABLED ? "" : "Contas abertas por convite. "}7 dias no plano Pro, sem cartão. Reembolso garantido em até 7 dias nos planos pagos.</p>
    </section>
  );
}

const ABAS = [
  { id: "analytics", nome: "Analytics", icone: BarChart3 },
  { id: "review", nome: "Code review com IA", icone: Sparkles },
  { id: "seguranca", nome: "Segurança", icone: ShieldCheck },
] as const;
type Aba = (typeof ABAS)[number]["id"];

export function Vitrine() {
  const [aba, setAba] = React.useState<Aba>("analytics");
  const [pausado, setPausado] = React.useState(false);
  React.useEffect(() => {
    if (pausado || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setAba((a) => ABAS[(ABAS.findIndex((x) => x.id === a) + 1) % ABAS.length].id), 6000);
    return () => clearInterval(t);
  }, [pausado]);

  return (
    <section className="lp-papel relative px-4 pb-16 pt-12 sm:px-8 sm:pb-24" aria-label="Telas do produto">
      <div className="mx-auto mb-6 flex max-w-[1100px] flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Escolha a tela">
        {ABAS.map((a) => (
          <button key={a.id} role="tab" aria-selected={aba === a.id} onClick={() => { setAba(a.id); setPausado(true); }}
            className={cx("inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[14px] font-medium transition-colors", aba === a.id ? "border-[#0E1116] bg-[#0E1116] text-white" : "border-[#D0D5DB] bg-white text-[#0E1116] hover:bg-[#F6F7F8]")}>
            <a.icone className="size-4" />{a.nome}
          </button>
        ))}
        <button onClick={() => setPausado(!pausado)} className="ml-1 grid size-9 place-items-center rounded-full border border-[#D0D5DB] bg-white hover:bg-[#F6F7F8]" aria-label={pausado ? "Retomar a troca automática" : "Pausar a troca automática"}>
          {pausado ? <Play className="size-4" /> : <Pause className="size-4" />}
        </button>
      </div>

      <div className="lp-janela mx-auto max-w-[1100px] overflow-hidden rounded-[18px] border border-[#D0D5DB] bg-white shadow-[0_40px_80px_-40px_rgba(14,17,22,0.35)]">
        <div className="flex">
          <aside className="hidden w-[220px] shrink-0 border-r border-[#E6E8EB] bg-[#FAFBFB] p-4 md:block">
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#E6E8EB] bg-white px-2.5 py-2 text-[13px] text-[#7A838E]"><Search className="size-3.5" /> Buscar</div>
            {[["Visão geral", Activity], ["Repositórios", FolderGit2], ["Pull requests", GitPullRequest], ["Code review", Sparkles], ["Segurança", ShieldCheck]].map(([n, I]: any, i) => (
              <div key={n} className={cx("mb-0.5 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px]", (aba === "analytics" && i === 0) || (aba === "review" && i === 3) || (aba === "seguranca" && i === 4) ? "bg-white font-semibold text-[#0E1116] shadow-[0_1px_2px_rgba(14,17,22,0.08)]" : "text-[#5B6470]")}>
                <I className="size-4" />{n}
              </div>
            ))}
            <p className="mb-2 mt-6 px-2.5 text-[12px] font-medium text-[#7A838E]">Repositórios</p>
            {["api-pagamentos", "app-mobile", "site-institucional"].map((r) => <div key={r} className="px-2.5 py-1.5 font-mono text-[13px] text-[#5B6470]">{r}</div>)}
          </aside>
          <div key={aba} className="lp-troca min-h-[440px] flex-1 p-5 sm:p-7">
            {aba === "analytics" && <TelaAnalytics />}
            {aba === "review" && <TelaReview />}
            {aba === "seguranca" && <TelaSeguranca />}
          </div>
        </div>
      </div>
      <p className="mx-auto mt-3 max-w-[1100px] text-right text-[12px] text-[#7A838E]">Telas ilustrativas com dados de exemplo.</p>
    </section>
  );
}

function TelaAnalytics() {
  const barras = [12, 18, 9, 22, 27, 15, 31, 24, 19, 35, 28, 40, 33, 38];
  const max = Math.max(...barras);
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[20px] font-semibold tracking-[-0.02em]">api-pagamentos</h3>
        <span className="rounded-full bg-[#E8F6F0] px-2.5 py-0.5 text-[12px] font-semibold text-[#0F8A62]">Score A</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[["Lead time", "1,8 dia"], ["Deploys / semana", "11"], ["Falha em mudanças", "4%"], ["Recuperação", "38 min"]].map(([r, v]) => (
          <div key={r} className="rounded-xl border border-[#E6E8EB] p-3.5"><p className="text-[12px] text-[#5B6470]">{r}</p><p className="mt-1 font-mono text-[22px] font-semibold tracking-[-0.02em]">{v}</p></div>
        ))}
      </div>
      <div className="mt-5 rounded-xl border border-[#E6E8EB] p-4">
        <div className="mb-3 flex items-center justify-between text-[13px]"><span className="font-semibold">Commits por dia</span><span className="text-[#5B6470]">últimos 14 dias</span></div>
        <div className="flex h-[150px] items-end gap-1.5">
          {barras.map((b, i) => <span key={i} className="lp-barra flex-1 rounded-t-[4px]" style={{ height: `${(b / max) * 100}%`, background: i === barras.length - 1 ? "#0F8A62" : "#BFE7D8", animationDelay: `${i * 35}ms` }} />)}
        </div>
      </div>
    </div>
  );
}

function TelaReview() {
  const itens = [
    { sev: "Alto", cor: "#D1435B", fundo: "#FCEBEE", icone: Bug, titulo: "Consulta SQL montada com texto do usuário", onde: "src/pedidos/busca.ts:42" },
    { sev: "Médio", cor: "#B7791F", fundo: "#FDF3E1", icone: AlertTriangle, titulo: "Promise sem tratamento de erro no webhook", onde: "src/webhook/stripe.ts:88" },
    { sev: "Baixo", cor: "#3A6FD8", fundo: "#EAF1FD", icone: Sparkles, titulo: "Função com 140 linhas: dividir em três", onde: "src/relatorios/gerar.ts" },
  ];
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[20px] font-semibold tracking-[-0.02em]">Adiciona reembolso parcial</h3>
        <span className="font-mono text-[16px] text-[#7A838E]">#214</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F6F0] px-2.5 py-0.5 text-[12px] font-semibold text-[#0F8A62]"><GitPullRequest className="size-3" />Aberto</span>
      </div>
      <div className="mt-4 rounded-xl border border-[#E6E8EB] bg-[#FAFBFB] p-4 text-[14px] leading-relaxed text-[#3B434D]">
        <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#0E1116]"><Sparkles className="size-4 text-[#0F8A62]" />Resumo da IA</p>
        Muda 6 arquivos e cria a rota de reembolso parcial. Não quebra a API pública. Três pontos merecem atenção antes do merge.
      </div>
      <ul className="mt-4 flex flex-col gap-2.5">
        {itens.map((it, i) => (
          <li key={i} className="lp-item flex items-start gap-3 rounded-xl border border-[#E6E8EB] p-3.5" style={{ animationDelay: `${i * 90}ms` }}>
            <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ background: it.fundo, color: it.cor }}><it.icone className="size-4" /></span>
            <div className="min-w-0 flex-1"><p className="text-[14px] font-semibold">{it.titulo}</p><p className="truncate font-mono text-[12px] text-[#7A838E]">{it.onde}</p></div>
            <span className="rounded-full px-2 py-0.5 text-[12px] font-semibold" style={{ background: it.fundo, color: it.cor }}>{it.sev}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TelaSeguranca() {
  const achados = [
    ["A03 Injeção", "Parâmetro sem validação em /api/busca", "Alta"],
    ["A05 Configuração", "Cabeçalho CSP ausente no site", "Média"],
    ["A07 Autenticação", "Sessão sem expiração no painel", "Média"],
    ["A06 Componentes", "3 dependências com CVE conhecida", "Baixa"],
  ];
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[20px] font-semibold tracking-[-0.02em]">Varredura de vulnerabilidades</h3>
        <span className="text-[13px] text-[#5B6470]">4 achados · OWASP Top 10</span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        {[["Alta", 1, "#D1435B"], ["Média", 2, "#B7791F"], ["Baixa", 1, "#3A6FD8"]].map(([n, v, c]: any) => (
          <div key={n} className="rounded-xl border border-[#E6E8EB] p-3.5"><p className="text-[12px] text-[#5B6470]">{n}</p><p className="mt-1 font-mono text-[26px] font-semibold" style={{ color: c }}>{v}</p></div>
        ))}
      </div>
      <ul className="mt-5 divide-y divide-[#E6E8EB] rounded-xl border border-[#E6E8EB]">
        {achados.map(([cat, t, s], i) => (
          <li key={i} className="lp-item flex items-center gap-3 px-4 py-3" style={{ animationDelay: `${i * 80}ms` }}>
            <span className="w-[120px] shrink-0 font-mono text-[12px] text-[#5B6470]">{cat}</span>
            <span className="min-w-0 flex-1 truncate text-[14px]">{t}</span>
            <span className="hidden items-center gap-1 text-[12px] font-semibold text-[#0F8A62] sm:inline-flex"><Check className="size-3.5" />correção sugerida</span>
            <span className="text-[12px] font-semibold text-[#5B6470]">{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
