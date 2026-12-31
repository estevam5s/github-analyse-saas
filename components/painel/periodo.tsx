"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Building2, CalendarDays, CalendarRange, Check, Loader2 } from "lucide-react";

import { Pilula } from "@/components/shell/menu";
import { COMPARACOES, PRESETS, intervalo, type Periodo } from "@/lib/periodo";

/** Período, comparação e dono. Ficam no endereço: dá para guardar nos favoritos e mandar para alguém. */
export function Filtros({ p, donos, dono, hoje }: { p: Periodo; donos: string[]; dono: string; hoje: string }) {
  const router = useRouter(), path = usePathname(), busca = useSearchParams();
  const [indo, trocar] = React.useTransition();
  const [de, setDe] = React.useState(p.de), [ate, setAte] = React.useState(p.ate);
  React.useEffect(() => { setDe(p.de); setAte(p.ate); }, [p.de, p.ate]);
  const ir = (m: Record<string, string | null>) => { const q = new URLSearchParams(busca.toString()); for (const [k, v] of Object.entries(m)) if (v) q.set(k, v); else q.delete(k); trocar(() => router.push(`${path}${q.size ? `?${q}` : ""}`, { scroll: false })); };
  const nome = PRESETS.find(([k]) => k === p.chave)?.[1] ?? intervalo(p.de, p.ate);
  const campo = "mt-1 h-9 w-full border px-2 text-[13px]";
  return (
    <div className="pn-topo" aria-busy={indo}>
      <Pilula rotulo={nome} icone={<CalendarDays />} nome="Período">{(fechar) => <div className="grid sm:w-[430px] sm:grid-cols-[1fr_1fr]">
        <div>{PRESETS.map(([k, n]) => <button key={k} type="button" className="sx-op" aria-current={k === p.chave} onClick={() => { fechar(); ir({ p: k === "30" ? null : k, de: null, ate: null }); }}>{n}{k === p.chave && <Check className="ml-auto" />}</button>)}</div>
        <form className="border-hairline p-3 max-sm:border-t sm:border-l" onSubmit={(e) => { e.preventDefault(); fechar(); ir({ p: "outro", de, ate }); }}>
          <p className="text-[13px] font-semibold">Outras datas</p>
          <label className="mt-2 block text-[12.5px] text-mute">De<input type="date" required max={hoje} value={de} onChange={(e) => setDe(e.target.value)} className={campo} /></label>
          <label className="mt-2 block text-[12.5px] text-mute">Até<input type="date" required max={hoje} value={ate} onChange={(e) => setAte(e.target.value)} className={campo} /></label>
          <p className="mt-2 text-[12px] text-mute">O GitHub entrega até 365 dias por vez.</p>
          <button className="mt-3 h-8 w-full bg-ink text-[13px]">Aplicar</button>
        </form>
      </div>}</Pilula>
      <Pilula rotulo={p.cde ? intervalo(p.cde, p.cate!) : "Sem comparação"} icone={<CalendarRange />} nome="Comparar com">{(fechar) => COMPARACOES.map(([k, n]) => <button key={k} type="button" className="sx-op" onClick={() => { fechar(); ir({ c: k === "anterior" ? null : k }); }}>{n}{k === p.comparar && <Check className="ml-auto" />}</button>)}</Pilula>
      {(donos.length > 1 || dono) && <Pilula rotulo={dono || "Todos os donos"} icone={<Building2 />} nome="Dono dos repositórios">{(fechar) => <div className="max-h-[320px] overflow-y-auto">{["", ...donos].map((d) => <button key={d} type="button" className="sx-op" onClick={() => { fechar(); ir({ dono: d || null }); }}><span className="truncate">{d || "Todos os donos"}</span>{d === dono && <Check className="ml-auto" />}</button>)}</div>}</Pilula>}
      {indo && <span role="status" className="inline-flex items-center gap-1.5 text-[13px] text-mute"><Loader2 className="size-4 animate-spin" />Buscando</span>}
    </div>
  );
}
