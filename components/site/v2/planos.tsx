"use client";

import { pedirAcesso, SIGNUP_ENABLED } from "@/lib/signup";
import * as React from "react";
import Link from "next/link";
import { Check } from "lucide-react";

import type { Plan } from "@/components/site/plan-cards";
import { brl } from "@/lib/utils";
import { cx } from "./base";

export function Planos({ plans }: { plans: Plan[] }) {
  const [ciclo, setCiclo] = React.useState<"month" | "year">("month");
  return (
    <section className="border-t border-[#E6E8EB] px-6 py-24 sm:px-10 sm:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p id="planos" className="mb-5 flex scroll-mt-24 items-center gap-2 font-mono text-[13px] uppercase tracking-[0.08em] text-[#5B6470]"><span className="h-px w-6 bg-[#0F8A62]" />Preços</p>
          <h2 className="max-w-[640px] text-[36px] font-medium leading-[1.06] tracking-[-0.03em] text-[#0E1116] sm:text-[52px]">Comece grátis. Cresça quando o time crescer.</h2>
        </div>
        <div className="inline-flex rounded-full border border-[#D0D5DB] bg-white p-1" role="group" aria-label="Ciclo de cobrança">
          {(["month", "year"] as const).map((c) => (
            <button key={c} onClick={() => setCiclo(c)} aria-pressed={ciclo === c} className={cx("rounded-full px-4 py-2 text-[14px] font-semibold transition-colors", ciclo === c ? "bg-[#0E1116] text-white" : "text-[#5B6470] hover:text-[#0E1116]")}>
              {c === "month" ? "Mensal" : <>Anual <span className={cx("ml-1 rounded-full px-1.5 py-0.5 text-[11px]", ciclo === c ? "bg-white/15" : "bg-[#E8F6F0] text-[#0F8A62]")}>-20%</span></>}
            </button>
          ))}
        </div>
      </div>

      {plans.length === 0 ? (
        <p className="mt-12 rounded-[18px] border border-[#E6E8EB] p-8 text-[16px] text-[#5B6470]">Os planos não carregaram agora. <Link className="font-semibold text-[#0E1116] underline" href="/assinatura">Veja na página de assinatura</Link>.</p>
      ) : (
        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {plans.map((p) => {
            const gratis = p.slug === "free";
            const preco = ciclo === "year" ? p.price_year : p.price_month;
            const porMes = ciclo === "year" ? Math.round(preco / 12) : preco;
            return (
              <div key={p.slug} className={cx("relative flex flex-col rounded-[18px] border bg-white p-6 transition-shadow hover:shadow-[0_24px_50px_-30px_rgba(14,17,22,0.35)]", p.highlighted ? "border-[#0E1116] ring-1 ring-[#0E1116]" : "border-[#E6E8EB]")}>
                {p.highlighted && <span className="absolute -top-3 left-6 rounded-full bg-[#0F8A62] px-2.5 py-0.5 text-[12px] font-semibold text-white">Mais escolhido</span>}
                <h3 className="text-[18px] font-semibold">{p.name}</h3>
                {p.description && <p className="mt-1 min-h-[40px] text-[14px] leading-snug text-[#5B6470]">{p.description}</p>}
                <p className="mt-5 flex items-end gap-1">
                  <span className="font-mono text-[34px] font-semibold leading-none tracking-[-0.03em]">{gratis ? "R$ 0" : brl(porMes)}</span>
                  {!gratis && <span className="mb-1 text-[14px] text-[#5B6470]">/mês</span>}
                </p>
                <p className="mt-1.5 h-5 text-[13px] text-[#5B6470]">{gratis ? "para sempre" : ciclo === "year" ? `${brl(preco)} por ano` : "cobrança mensal"}</p>
                <Link href={SIGNUP_ENABLED ? `/login?mode=signup&plan=${p.slug}` : pedirAcesso(p.name)} className={cx("mt-5 inline-flex h-11 items-center justify-center rounded-[10px] text-[15px] font-semibold transition-colors", p.highlighted ? "bg-[#0F8A62] text-white hover:bg-[#0C7553]" : "border border-[#D0D5DB] text-[#0E1116] hover:bg-[#F6F7F8]")}>
                  {!SIGNUP_ENABLED ? "Pedir acesso" : gratis ? "Começar grátis" : "Testar 7 dias"}
                </Link>
                <ul className="mt-6 flex flex-col gap-2.5 border-t border-[#E6E8EB] pt-5">
                  {p.features.map((f) => <li key={f} className="flex gap-2 text-[14px] leading-snug text-[#3B434D]"><Check className="mt-0.5 size-4 shrink-0 text-[#0F8A62]" />{f}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      )}
      <p className="mt-8 text-[14px] text-[#5B6470]">{SIGNUP_ENABLED ? "" : "Contas abertas por convite. "}Pagamento seguro pela Stripe. Reembolso garantido em até 7 dias. Sem cobrança por GB.</p>
    </section>
  );
}
