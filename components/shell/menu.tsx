"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

/** Fecha com clique fora ou Esc. */
export function useFora(ref: React.RefObject<HTMLElement | null>, aberto: boolean, fechar: () => void) {
  const f = React.useRef(fechar); f.current = fechar;
  React.useEffect(() => {
    if (!aberto) return;
    const clique = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) f.current(); };
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { f.current(); ref.current?.querySelector<HTMLElement>("[aria-expanded]")?.focus(); } };
    document.addEventListener("pointerdown", clique); document.addEventListener("keydown", tecla);
    return () => { document.removeEventListener("pointerdown", clique); document.removeEventListener("keydown", tecla); };
  }, [aberto, ref]);
}

/** Pílula que abre um menu. `children` recebe a função de fechar. */
export function Pilula({ rotulo, icone, tom = "", seta = true, nome, direita, children }: { rotulo?: React.ReactNode; icone?: React.ReactNode; tom?: "" | "claro"; seta?: boolean; nome?: string; direita?: boolean; children: (fechar: () => void) => React.ReactNode }) {
  const [aberto, setAberto] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  useFora(ref, aberto, () => setAberto(false));
  return (
    <div className="relative" ref={ref}>
      <button type="button" className={cn("sx-chip", tom, !rotulo && "so")} aria-expanded={aberto} aria-haspopup="true" aria-label={nome} title={nome} onClick={() => setAberto((a) => !a)}>{icone}{rotulo}{seta && rotulo && <ChevronDown />}</button>
      {aberto && <div className="sx-menu top-[38px]" style={direita ? { right: 0 } : { left: 0 }}>{children(() => setAberto(false))}</div>}
    </div>
  );
}
