"use client";

// Chat de atendimento. O botão, o painel e as cores vêm do serviço central (portal-sistemas, pasta chat/),
// e as mensagens caem no canal deste sistema no Chatwoot. Abrir de qualquer lugar, com texto pronto:
// window.dispatchEvent(new CustomEvent("chat:abrir", { detail: "texto" }))
import { useEffect } from "react";

const SCRIPT = "https://sistemas.estevamsouza.com.br/chat/gitanalytica.js";

type Central = { mostrar: () => void; esconder: () => void; identificar: (x: { nome?: string; email?: string }) => void };
const central = () => (window as unknown as { chatSistema?: Central }).chatSistema;

export default function ChatSistema({ nome, email }: { nome?: string; email?: string }) {
  useEffect(() => {
    const pronto = () => { central()?.mostrar(); central()?.identificar({ nome, email }); };
    if (central()) pronto();
    else {
      window.addEventListener("chat:pronto", pronto, { once: true });
      if (!document.querySelector(`script[src="${SCRIPT}"]`)) document.body.append(Object.assign(document.createElement("script"), { src: SCRIPT, async: true }));
    }
    return () => { window.removeEventListener("chat:pronto", pronto); central()?.esconder(); };
  }, [nome, email]);
  return null;
}
