import { COMECAR, SIGNUP_ENABLED } from "@/lib/signup";
import Link from "next/link";
import { BarChart3, Bot, Building2, FileText, GitBranch, GitCommitHorizontal, GitPullRequest, Gauge, KeyRound, Lock, Plus, ShieldCheck, Sparkles, Webhook } from "lucide-react";

import { Botao, Contador, Marca, Revelar } from "./base";
import { cx } from "./util";
import { LEGAL_LINKS } from "@/lib/legal-links";

function Rotulo({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <p id={id} className="mb-5 flex scroll-mt-24 items-center gap-2 font-mono text-[13px] uppercase tracking-[0.08em] text-[#5B6470]">
      <span className="h-px w-6 bg-[#0F8A62]" />{children}
    </p>
  );
}

function Titulo({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cx("max-w-[820px] text-[36px] font-medium leading-[1.06] tracking-[-0.03em] text-[#0E1116] sm:text-[52px]", className)}>{children}</h2>;
}

/** Números que saem do próprio produto e dos planos (nada inventado sobre clientes). */
export function Numeros() {
  const itens = [
    { v: 4, s: "", t: "métricas DORA calculadas por repositório" },
    { v: 10, s: "", t: "categorias OWASP na varredura de segurança" },
    { v: 7, s: " dias", t: "de plano Pro grátis ao criar a conta" },
    { v: 20, s: "%", t: "de desconto no plano anual" },
  ];
  return (
    <section className="border-y border-[#E6E8EB] bg-white">
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {itens.map((n, i) => (
          <Revelar key={i} atraso={i * 70} className={cx("px-6 py-10 sm:px-8", i % 2 === 1 && "border-l border-[#E6E8EB]", i >= 2 && "border-t border-[#E6E8EB] lg:border-t-0", i === 2 && "lg:border-l")}>
            <p className="font-mono text-[40px] font-semibold tracking-[-0.03em] text-[#0E1116] sm:text-[52px]"><Contador valor={n.v} sufixo={n.s} /></p>
            <p className="mt-2 max-w-[220px] text-[15px] leading-snug text-[#5B6470]">{n.t}</p>
          </Revelar>
        ))}
      </div>
    </section>
  );
}

export function Plataforma() {
  const pilares = [
    { icone: BarChart3, titulo: "Analytics de engenharia", texto: "Commits, PRs, releases, contributors, cadência e lead time num só painel, por repositório ou pela organização inteira.", cor: "#3A6FD8" },
    { icone: Gauge, titulo: "Métricas DORA", texto: "Frequência de deploy, lead time de mudanças, taxa de falha e tempo de recuperação, calculados dos seus dados.", cor: "#0F8A62" },
    { icone: GitBranch, titulo: "Gestão de repositórios", texto: "Branches, issues, releases, actions e organizações sem pular de aba em aba.", cor: "#B7791F" },
  ];
  const IconeP0 = pilares[0].icone;
  return (
    <section className="px-6 py-24 sm:px-10 sm:py-32">
      <Revelar><Rotulo id="plataforma">Plataforma</Rotulo></Revelar>
      <Revelar atraso={60}><Titulo>Do commit ao deploy, os números que mostram como o time realmente entrega.</Titulo></Revelar>
      <div className="mt-14 grid gap-px overflow-hidden rounded-[18px] border border-[#E6E8EB] bg-[#E6E8EB] lg:grid-cols-[1.25fr_1fr]">
        <Revelar className="bg-white p-7 sm:p-9">
          <IconeP0 className="size-6" style={{ color: pilares[0].cor }} />
          <h3 className="mt-5 text-[24px] font-semibold tracking-[-0.02em]">{pilares[0].titulo}</h3>
          <p className="mt-2 max-w-[460px] text-[16px] leading-relaxed text-[#5B6470]">{pilares[0].texto}</p>
          <GraficoCadencia />
        </Revelar>
        <div className="grid gap-px bg-[#E6E8EB]">
          {pilares.slice(1).map((p, i) => (
            <Revelar key={p.titulo} atraso={(i + 1) * 80} className="bg-white p-7 sm:p-9">
              <p.icone className="size-6" style={{ color: p.cor }} />
              <h3 className="mt-5 text-[22px] font-semibold tracking-[-0.02em]">{p.titulo}</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-[#5B6470]">{p.texto}</p>
            </Revelar>
          ))}
        </div>
      </div>
    </section>
  );
}

function GraficoCadencia() {
  const semanas = [3, 5, 4, 7, 6, 9, 8, 11, 10, 13, 12, 15];
  const w = 460, h = 120, max = 16;
  const pts = semanas.map((v, i) => [(i / (semanas.length - 1)) * w, h - (v / max) * h]);
  const d = pts.map(([x, y], i) => (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1)).join(" ");
  return (
    <div className="mt-8 rounded-xl border border-[#E6E8EB] bg-[#FAFBFB] p-4">
      <div className="mb-2 flex justify-between text-[12px] text-[#5B6470]"><span>PRs mesclados por semana</span><span className="font-mono">dados de exemplo</span></div>
      <svg viewBox={`0 0 ${w} ${h + 4}`} className="h-[120px] w-full" preserveAspectRatio="none" aria-hidden>
        <path d={`${d} L ${w} ${h} L 0 ${h} Z`} fill="#3A6FD8" opacity="0.08" />
        <path d={d} fill="none" stroke="#3A6FD8" strokeWidth="2.5" className="lp-linha" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

const RECURSOS = [
  { icone: Gauge, titulo: "Score de qualidade", texto: "Nota de A+ a D por repositório, com os pontos fortes e os riscos que puxam a nota para baixo." },
  { icone: ShieldCheck, titulo: "Varredura de vulnerabilidades", texto: "Heurística AppSec baseada no OWASP, com severidade e a correção sugerida para cada achado." },
  { icone: FileText, titulo: "Documentação automática", texto: "README, changelog e análise de arquitetura gerados a partir do código." },
  { icone: Webhook, titulo: "Webhooks e automações", texto: "Dispare avisos e rotinas quando um PR abre, um deploy falha ou a nota cai." },
  { icone: Building2, titulo: "Organizações e equipes", texto: "Visão por time, membros e permissões; relatórios compartilháveis por link." },
  { icone: KeyRound, titulo: "API e exportação", texto: "Leve as métricas para a sua planilha ou BI por API ou exportação." },
];

export function Recursos() {
  return (
    <section className="border-t border-[#E6E8EB] px-6 py-24 sm:px-10 sm:py-32">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] [&>*]:min-w-0">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Revelar><Rotulo id="recursos">Recursos</Rotulo></Revelar>
          <Revelar atraso={60}><Titulo className="sm:text-[46px]">Qualidade e segurança medidas em cada repositório.</Titulo></Revelar>
          <Revelar atraso={120}><p className="mt-6 max-w-[440px] text-[17px] leading-relaxed text-[#5B6470]">Você conecta o GitHub uma vez. O GitAnalytica lê o histórico, calcula as notas e avisa quando algo muda.</p></Revelar>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-[18px] border border-[#E6E8EB] bg-[#E6E8EB] sm:grid-cols-2">
          {RECURSOS.map((r, i) => (
            <Revelar as="li" key={r.titulo} atraso={i * 50} className="group bg-white p-7 transition-colors hover:bg-[#FAFBFB]">
              <r.icone className="size-5 text-[#0E1116] transition-colors group-hover:text-[#0F8A62]" />
              <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.01em]">{r.titulo}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#5B6470]">{r.texto}</p>
            </Revelar>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function SecaoIA() {
  const itens = [
    { icone: Sparkles, titulo: "Explicação de código", texto: "Entenda qualquer arquivo ou função em português claro." },
    { icone: GitPullRequest, titulo: "Pull request inteligente", texto: "Resumo das alterações, impacto e detecção de breaking changes." },
    { icone: GitCommitHorizontal, titulo: "Commits no padrão", texto: "Mensagens Conventional Commits geradas a partir do diff." },
    { icone: Bot, titulo: "Arquitetura", texto: "Avaliação de padrões, acoplamento e melhorias estruturais." },
  ];
  return (
    <section className="relative overflow-hidden bg-[#0E1116] px-6 py-24 text-white sm:px-10 sm:py-32">
      <div className="lp-grade-escura pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative">
        <Revelar><p id="ia" className="mb-5 flex scroll-mt-24 items-center gap-2 font-mono text-[13px] uppercase tracking-[0.08em] text-[#9AA3AD]"><span className="h-px w-6 bg-[#3DD6A3]" />Inteligência artificial</p></Revelar>
        <Revelar atraso={60}><h2 className="max-w-[820px] text-[36px] font-medium leading-[1.06] tracking-[-0.03em] sm:text-[52px]">Uma segunda leitura em cada mudança, antes do merge.</h2></Revelar>
        <div className="mt-14 grid gap-10 lg:grid-cols-2 [&>*]:min-w-0">
          <ul className="flex flex-col">
            {itens.map((it, i) => (
              <Revelar as="li" key={it.titulo} atraso={i * 70} className="flex gap-4 border-t border-white/10 py-6 first:border-t-0 first:pt-0">
                <it.icone className="mt-0.5 size-5 shrink-0 text-[#3DD6A3]" />
                <div><h3 className="text-[19px] font-semibold">{it.titulo}</h3><p className="mt-1 text-[15px] leading-relaxed text-[#9AA3AD]">{it.texto}</p></div>
              </Revelar>
            ))}
          </ul>
          <Revelar atraso={120} className="rounded-[18px] border border-white/10 bg-[#161B22] p-5 font-mono text-[13px] leading-relaxed sm:p-6">
            <div className="mb-4 flex items-center gap-2 text-[12px] text-[#9AA3AD]"><span className="size-2.5 rounded-full bg-[#FF8A7A]" /><span className="size-2.5 rounded-full bg-[#F5B83D]" /><span className="size-2.5 rounded-full bg-[#3DD6A3]" /><span className="ml-2">src/pedidos/busca.ts</span></div>
            <pre className="overflow-x-auto whitespace-pre text-[#C9D1D9]">
<span className="text-[#7A838E]">41</span>  <span className="text-[#FF8A7A]">const</span> termo = req.query.q{"\n"}
<span className="block bg-[#FF8A7A]/10"><span className="text-[#7A838E]">42</span>  db.query(<span className="text-[#A5D6FF]">{"`SELECT * FROM pedidos WHERE nome LIKE '%${termo}%'`"}</span>)</span>
<span className="text-[#7A838E]">43</span>  <span className="text-[#FF8A7A]">return</span> res.json(linhas)
            </pre>
            <div className="mt-5 rounded-xl border border-[#3DD6A3]/30 bg-[#3DD6A3]/5 p-4 font-sans text-[14px] leading-relaxed text-[#E6EDF3]">
              <p className="mb-1 flex items-center gap-1.5 font-semibold text-[#3DD6A3]"><Sparkles className="size-4" />Sugestão da IA</p>
              A linha 42 monta SQL com texto do usuário (injeção). Use parâmetro: <code className="rounded bg-white/10 px-1 font-mono text-[12px]">db.query(sql, [`%${"{termo}"}%`])</code>
            </div>
          </Revelar>
        </div>
      </div>
    </section>
  );
}

export function Seguranca() {
  const itens = [
    { icone: Lock, titulo: "Conexão revogável", texto: "Você entra pelo OAuth do GitHub ou com um token pessoal (PAT), e pode revogar a qualquer momento." },
    { icone: ShieldCheck, titulo: "Dados isolados por conta", texto: "Métricas e tokens ficam separados por conta com RLS no Supabase." },
    { icone: KeyRound, titulo: "Token só no servidor", texto: "O token nunca vai para o navegador; é usado apenas nas chamadas do servidor." },
  ];
  return (
    <section className="border-t border-[#E6E8EB] px-6 py-24 sm:px-10">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-end">
        <div>
          <Revelar><Rotulo>Privacidade</Rotulo></Revelar>
          <Revelar atraso={60}><Titulo className="sm:text-[42px]">Seu código continua seu.</Titulo></Revelar>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {itens.map((it, i) => (
            <Revelar key={it.titulo} atraso={i * 70}>
              <it.icone className="size-5 text-[#0F8A62]" />
              <h3 className="mt-3 text-[17px] font-semibold">{it.titulo}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-[#5B6470]">{it.texto}</p>
            </Revelar>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQ: [string, string][] = [
  ["Preciso dar acesso ao meu GitHub?", "Você conecta via OAuth do GitHub ou um token pessoal (PAT). O token fica restrito à sua conta e pode ser revogado a qualquer momento."],
  ["Como funciona o teste grátis?", "Ao criar a conta você recebe 7 dias no nível Pro, sem cartão. Depois, sem assinatura, a conta passa para o plano Inicial (grátis)."],
  ...(SIGNUP_ENABLED ? [] : [["Como consigo uma conta?", "O cadastro está fechado e as contas são abertas por convite. Escreva para contato@estevamsouza.com.br dizendo o plano que você quer."] as [string, string]]),
  ["Posso pedir reembolso?", "Sim. Todos os planos pagos têm reembolso garantido em até 7 dias."],
  ["Os dados ficam seguros?", "Métricas e tokens ficam isolados por conta com RLS no Supabase. Tokens são usados apenas no servidor."],
  ["Posso trocar de plano depois?", "Sim. O upgrade vale na hora, com cobrança proporcional; o downgrade fica agendado para o fim do ciclo."],
];

export function Perguntas() {
  return (
    <section className="border-t border-[#E6E8EB] px-6 py-24 sm:px-10">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div><Revelar><Rotulo id="faq">Perguntas frequentes</Rotulo></Revelar><Revelar atraso={60}><Titulo className="sm:text-[42px]">Antes de conectar.</Titulo></Revelar></div>
        <div className="border-t border-[#E6E8EB]">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group border-b border-[#E6E8EB]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[18px] font-semibold text-[#0E1116]">
                {q}<Plus className="size-5 shrink-0 text-[#5B6470] transition-transform group-open:rotate-45" />
              </summary>
              <p className="-mt-1 pb-5 pr-10 text-[16px] leading-relaxed text-[#5B6470]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Chamada() {
  return (
    <section className="lp-papel border-t border-[#E6E8EB] px-6 py-24 text-center sm:py-32">
      <Revelar><h2 className="mx-auto max-w-[760px] text-[40px] font-medium leading-[1.04] tracking-[-0.035em] text-[#0E1116] sm:text-[60px]">Conecte um repositório e veja a primeira nota hoje.</h2></Revelar>
      <Revelar atraso={80}><p className="mx-auto mt-5 max-w-[520px] text-[18px] text-[#5B6470]">{SIGNUP_ENABLED ? "" : "Contas abertas por convite. "}7 dias de Pro grátis, sem cartão. Depois, escolha um plano ou siga no grátis.</p></Revelar>
      <Revelar atraso={140} className="mt-9 flex flex-wrap justify-center gap-3">
        <Botao href={COMECAR.href} variante="verde">{SIGNUP_ENABLED ? "Criar conta grátis" : COMECAR.texto}</Botao>
        <Botao href="#planos" variante="claro">Comparar planos</Botao>
      </Revelar>
    </section>
  );
}

export function Rodape() {
  const cols: [string, [string, string][]][] = [
    ["Produto", [["Plataforma", "/#plataforma"], ["Recursos", "/#recursos"], ["Inteligência artificial", "/#ia"], ["Preços", "/#planos"], ["Perguntas", "/#faq"]]],
    ["Conta", [["Entrar", "/login"], ["Assinatura", "/assinatura"], ["Minha conta", "/conta"]]],
    ["Documentos", LEGAL_LINKS.map(([h, n]): [string, string] => [n, h])],
  ];
  return (
    <footer className="border-t border-[#E6E8EB] bg-[#FAFBFB]">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-6 py-16 sm:px-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_.8fr_1.5fr]">
        <div>
          <Marca />
          <p className="mt-4 max-w-[300px] text-[15px] leading-relaxed text-[#5B6470]">Analytics, gestão e inteligência artificial para os seus repositórios do GitHub.</p>
        </div>
        {cols.map(([t, links]) => (
          <div key={t}>
            <p className="text-[14px] font-semibold text-[#0E1116]">{t}</p>
            <ul className={t === "Documentos" ? "mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2" : "mt-4 flex flex-col gap-2.5"}>
              {links.map(([n, h]) => <li key={n}><Link href={h} className="text-[15px] text-[#5B6470] hover:text-[#0E1116]">{n}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#E6E8EB]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-6 py-6 text-[13px] text-[#5B6470] sm:flex-row sm:justify-between sm:px-10">
          <span>© {new Date().getFullYear()} GitAnalytica. Pagamentos processados pela Stripe.</span>
          <span>Não somos afiliados ao GitHub. GitHub é marca da GitHub, Inc.</span>
        </div>
      </div>
    </footer>
  );
}
