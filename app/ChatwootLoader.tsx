"use client";

// Chat de suporte do GitAnalytica. Interface própria na identidade da marca (tinta #0E1116 + menta #3DD6A3).
// As mensagens vão para o Chatwoot pela ponte server-side /api/support (inbox tipo API) e as respostas
// do atendente voltam por polling. O nome do arquivo continua ChatwootLoader para não mexer nos imports.

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, BookOpen, ChevronRight, MessageSquareText, Search, X } from "lucide-react";

import { LogoIcone } from "@/components/brand/logo";

const STORAGE_CONV = "support-cw-conv";
const REQ_TIMEOUT = 20000;
const POLL_MS = 4000;

type Msg = { id?: string; role: string; content: string };
type Tab = "conversa" | "ajuda";

const QUICK = [
  "Como o GitAnalytica funciona?",
  "Quais são os planos e preços?",
  "Preciso de ajuda com minha conta",
  "Quero falar com uma pessoa",
];

const FAQ = [
  { t: "Como começar", d: "Criar a conta, conectar o GitHub e ver a primeira nota.", q: "Como eu começo a usar?" },
  { t: "Planos e preços", d: "O que cada plano libera e como funciona o anual.", q: "Quais são os planos e preços?" },
  { t: "Minha conta", d: "Login, assinatura e configurações.", q: "Preciso de ajuda com minha conta." },
  { t: "Pagamentos e reembolso", d: "Formas de pagamento e reembolso em até 7 dias.", q: "Como funcionam os pagamentos e o reembolso?" },
  { t: "Acesso ao GitHub", d: "OAuth, token pessoal (PAT) e como revogar.", q: "Como funciona o acesso ao meu GitHub?" },
  { t: "Algo não funciona", d: "Conte o que aconteceu e a gente investiga.", q: "Estou com um problema técnico." },
];

async function fetchT(url: string, opts: RequestInit = {}, ms = REQ_TIMEOUT) {
  const ac = new AbortController();
  const id = setTimeout(() => ac.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ac.signal }); }
  finally { clearTimeout(id); }
}

export default function ChatwootLoader() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("conversa");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const convId = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const started = messages.length > 0;

  useEffect(() => { try { convId.current = localStorage.getItem(STORAGE_CONV); } catch { /* */ } }, []);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, loading]);

  const poll = useCallback(async () => {
    if (!convId.current) return;
    try {
      const r = await fetchT(`/api/support?conversationId=${convId.current}`, { cache: "no-store" }, 15000);
      const d = await r.json();
      if (Array.isArray(d.messages)) setMessages(d.messages);
    } catch { /* */ }
  }, []);

  useEffect(() => {
    if (!open) return;
    poll();
    const id = setInterval(poll, POLL_MS);
    return () => clearInterval(id);
  }, [open, poll]);

  async function send(text: string) {
    const msg = text.trim();
    if (!msg || loading) return;
    setInput(""); setTab("conversa");
    setMessages((m) => [...m, { role: "user", content: msg }]);
    setLoading(true);
    try {
      const r = await fetchT("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, conversationId: convId.current }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.conversationId) {
        convId.current = String(d.conversationId);
        try { localStorage.setItem(STORAGE_CONV, convId.current); } catch { /* */ }
      }
      if (Array.isArray(d.messages) && d.messages.length) setMessages(d.messages);
      else if (!d.conversationId) throw new Error(d.error || "falha");
    } catch {
      setMessages((m) => [...m, { role: "agent", content: "Não consegui enviar agora. Tente de novo em instantes." }]);
    } finally { setLoading(false); }
  }

  const filtered = query.trim() ? FAQ.filter((a) => (a.t + " " + a.d).toLowerCase().includes(query.toLowerCase())) : FAQ;

  // Esc fecha
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  if (!open) {
    return (
      <button
        id="support-chat-launcher"
        aria-label="Abrir o chat de suporte"
        onClick={() => setOpen(true)}
        className="ga-chat-launcher group fixed bottom-5 right-5 z-[2147483000] flex h-14 items-center gap-2.5 rounded-[18px] bg-[#0E1116] pl-2 pr-2 text-white shadow-[0_18px_40px_-14px_rgba(14,17,22,0.55)] ring-1 ring-white/10 transition-all hover:-translate-y-0.5 hover:pr-5 sm:pr-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DD6A3]"
        style={{ fontFamily: "var(--font-sans), Inter, system-ui, sans-serif" }}
      >
        <span className="relative grid size-10 place-items-center rounded-[12px] bg-[#3DD6A3] text-[#0E1116]">
          <MessageSquareText className="size-5" strokeWidth={2.2} />
          <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-[#0E1116] bg-white" aria-hidden />
        </span>
        <span className="hidden text-[15px] font-semibold sm:inline">Fale com a gente</span>
      </button>
    );
  }

  return (
    <div
      id="support-chat"
      role="dialog"
      aria-label="Suporte GitAnalytica"
      className="ga-chat fixed inset-x-3 bottom-3 z-[2147483000] flex h-[min(680px,calc(100dvh-24px))] flex-col overflow-hidden rounded-[22px] border border-[#E6E8EB] bg-white text-[#0E1116] shadow-[0_30px_80px_-20px_rgba(14,17,22,0.45)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[400px]"
      style={{ fontFamily: "var(--font-sans), Inter, system-ui, sans-serif" }}
    >
      {/* Cabeçalho */}
      <div className="relative bg-[#0E1116] px-5 pb-5 pt-4 text-white">
        <div className="ga-chat-grade pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoIcone className="size-10 ring-1 ring-white/15" raio="rounded-[12px]" />
            <div>
              <p className="text-[16px] font-semibold leading-tight">Suporte GitAnalytica</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-[#9AA3AD]"><span className="size-1.5 rounded-full bg-[#3DD6A3]" />Pessoas de verdade respondem aqui</p>
            </div>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Fechar o chat" className="grid size-9 place-items-center rounded-full text-[#C9D1D9] transition-colors hover:bg-white/10 hover:text-white"><X className="size-5" /></button>
        </div>
        <div className="relative mt-4 grid grid-cols-2 gap-1 rounded-[12px] bg-white/[0.07] p-1" role="tablist">
          {([["conversa", "Conversa", MessageSquareText], ["ajuda", "Central de ajuda", BookOpen]] as const).map(([id, nome, I]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 rounded-[9px] py-2 text-[13px] font-semibold transition-colors ${tab === id ? "bg-white text-[#0E1116]" : "text-[#C9D1D9] hover:text-white"}`}>
              <I className="size-4" />{nome}
            </button>
          ))}
        </div>
      </div>

      {tab === "conversa" && (
        <>
          <div ref={scrollRef} className="flex flex-1 flex-col gap-3 overflow-y-auto bg-[#F6F7F8] px-4 py-5">
            <div className="flex items-end gap-2">
              <LogoIcone className="size-7" raio="rounded-[9px]" />
              <div className="max-w-[80%] rounded-[16px] rounded-bl-[6px] border border-[#E6E8EB] bg-white px-3.5 py-2.5 text-[15px] leading-relaxed">
                Olá! Conte o que você precisa. Se for sobre a sua conta, diga o e-mail cadastrado.
              </div>
            </div>
            {messages.map((m, i) => m.role === "user" ? (
              <div key={m.id ?? `o${i}`} className="ml-auto max-w-[82%] whitespace-pre-wrap rounded-[16px] rounded-br-[6px] bg-[#0E1116] px-3.5 py-2.5 text-[15px] leading-relaxed text-white">{m.content}</div>
            ) : (
              <div key={m.id ?? `o${i}`} className="flex items-end gap-2">
                <LogoIcone className="size-7" raio="rounded-[9px]" />
                <div className="max-w-[80%] whitespace-pre-wrap rounded-[16px] rounded-bl-[6px] border border-[#E6E8EB] bg-white px-3.5 py-2.5 text-[15px] leading-relaxed">{m.content}</div>
              </div>
            ))}
            {loading && (
              <div className="flex items-end gap-2">
                <LogoIcone className="size-7" raio="rounded-[9px]" />
                <div className="flex gap-1 rounded-[16px] rounded-bl-[6px] border border-[#E6E8EB] bg-white px-4 py-3.5">
                  <span className="ga-chat-ponto" /><span className="ga-chat-ponto" style={{ animationDelay: ".15s" }} /><span className="ga-chat-ponto" style={{ animationDelay: ".3s" }} />
                </div>
              </div>
            )}
            {started && !loading && <p className="pl-9 text-[12px] text-[#7A838E]">Mensagem recebida. A resposta aparece aqui, pode fechar e voltar depois.</p>}
            {!started && !loading && (
              <div className="mt-auto flex flex-col items-end gap-2 pt-4">
                <p className="mb-1 self-start text-[12px] font-medium text-[#7A838E]">Perguntas comuns</p>
                {QUICK.map((q) => (
                  <button key={q} onClick={() => send(q)} className="rounded-full border border-[#D0D5DB] bg-white px-3.5 py-2 text-[14px] text-[#0E1116] transition-colors hover:border-[#0F8A62] hover:bg-[#E8F6F0] hover:text-[#0C7553]">{q}</button>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t border-[#E6E8EB] bg-white p-3">
            <div className="flex items-end gap-2 rounded-[14px] border border-[#D0D5DB] bg-white p-1.5 pl-3 focus-within:border-[#0F8A62] focus-within:ring-2 focus-within:ring-[#0F8A62]/15">
              <label htmlFor="ga-chat-msg" className="sr-only">Sua mensagem</label>
              <textarea id="ga-chat-msg" ref={inputRef} rows={1} value={input} placeholder="Escreva sua mensagem"
                onChange={(e) => { setInput(e.target.value); e.currentTarget.style.height = "auto"; e.currentTarget.style.height = Math.min(120, e.currentTarget.scrollHeight) + "px"; }}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                className="max-h-[120px] min-h-[38px] flex-1 resize-none bg-transparent py-2 text-[15px] leading-snug outline-none placeholder:text-[#7A838E]" />
              <button type="submit" disabled={loading || !input.trim()} aria-label="Enviar mensagem"
                className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#0F8A62] text-white transition-colors hover:bg-[#0C7553] disabled:bg-[#E6E8EB] disabled:text-[#9AA3AD]">
                <ArrowUp className="size-5" strokeWidth={2.4} />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-[#7A838E]">Enter envia · Shift+Enter quebra a linha</p>
          </form>
        </>
      )}

      {tab === "ajuda" && (
        <div className="flex-1 overflow-y-auto bg-[#F6F7F8] p-4">
          <div className="flex items-center gap-2 rounded-[12px] border border-[#D0D5DB] bg-white px-3 focus-within:border-[#0F8A62]">
            <Search className="size-4 text-[#7A838E]" />
            <label htmlFor="ga-chat-busca" className="sr-only">Buscar na ajuda</label>
            <input id="ga-chat-busca" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar na ajuda" className="h-11 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#7A838E]" />
          </div>
          <ul className="mt-4 overflow-hidden rounded-[14px] border border-[#E6E8EB] bg-white">
            {filtered.length === 0 && <li className="px-4 py-6 text-center text-[14px] text-[#5B6470]">Nada encontrado. Escreva para a gente na aba Conversa.</li>}
            {filtered.map((a) => (
              <li key={a.t} className="border-b border-[#E6E8EB] last:border-b-0">
                <button onClick={() => send(a.q)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#F6F7F8]">
                  <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{a.t}</span><span className="block text-[13px] text-[#5B6470]">{a.d}</span></span>
                  <ChevronRight className="size-4 shrink-0 text-[#9AA3AD]" />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-center text-[13px] text-[#5B6470]">Tocar numa pergunta envia para a nossa equipe.</p>
        </div>
      )}
    </div>
  );
}
