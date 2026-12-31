"use client";

import * as React from "react";
import { Bell } from "lucide-react";

import { useFora } from "@/components/shell/menu";

type Aviso = { id: number; titulo: string; repo: string; url: string; porque: string };

/** O que espera por você no GitHub: revisões pedidas e issues sob a sua responsabilidade. */
export function Avisos({ aoAbrir }: { aoAbrir: (a: boolean) => void }) {
  const [d, setD] = React.useState<{ total: number; itens: Aviso[]; ligado: boolean } | null>(null);
  const [aberto, setAberto] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const abrir = (a: boolean) => { setAberto(a); aoAbrir(a); };
  useFora(ref, aberto, () => abrir(false));
  React.useEffect(() => { fetch("/api/painel/avisos").then((r) => (r.ok ? r.json() : null)).then(setD).catch(() => {}); }, []);
  return (
    <div ref={ref}>
      <button type="button" className="sx-sino" aria-expanded={aberto} aria-label={d?.total ? `Avisos: ${d.total}` : "Avisos"} title="Avisos" onClick={() => abrir(!aberto)}><Bell />{!!d?.total && <b>{d.total > 99 ? "99+" : d.total}</b>}</button>
      {aberto && (
        <div className="sx-menu fixo" style={{ left: 12, bottom: 118, width: 320 }}>
          <p className="px-2.5 pb-1.5 pt-1.5 text-[13px] font-semibold">Esperando por você</p>
          <div className="max-h-[46vh] overflow-y-auto">
            {d?.itens.map((a) => <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" className="sx-op !block"><span className="line-clamp-2">{a.titulo}</span><span className="block text-[12px] text-mute">{a.porque}, {a.repo}</span></a>)}
            {!d?.itens.length && <p className="px-2.5 pb-3 text-[13px] text-mute">{!d ? "Consultando o GitHub." : d.ligado ? "Nenhuma revisão pedida e nenhuma issue com você." : "Ligue o GitHub para receber avisos."}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
