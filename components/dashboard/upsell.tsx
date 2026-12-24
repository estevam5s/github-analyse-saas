import Link from "next/link";

import { PLAN_NAMES } from "@/lib/saas";

export function Upsell({ feature, plan, required, bullets = [] }: { feature: string; plan?: string; required?: string; bullets?: string[] }) {
  return (
    <div className="rounded-sm border border-hairline bg-surface-soft p-8 text-center">
      <span className="ascii-marker text-[28px] text-ash">[ - ]</span>
      <h3 className="mt-3 text-[18px] font-bold text-ink">{feature} não está no seu plano</h3>
      <p className="mx-auto mt-1 max-w-md text-[14px] text-mute">
        {required
          ? <>Disponível a partir do plano <b className="text-ink">{PLAN_NAMES[required] ?? required}</b>{plan ? <> — você está no <b className="text-ink">{PLAN_NAMES[plan] ?? plan}</b></> : null}.</>
          : "Faça upgrade para desbloquear este recurso e elevar seus analytics e automações com IA."}
      </p>
      {bullets.length > 0 && (
        <ul className="mx-auto mt-4 max-w-sm space-y-1.5 text-left text-[13px] text-charcoal">
          {bullets.map((b) => (
            <li key={b} className="flex gap-2"><span className="ascii-marker text-ink">[+]</span>{b}</li>
          ))}
        </ul>
      )}
      <Link
        href="/assinatura"
        className="mt-5 inline-flex h-9 items-center rounded-sm bg-ink px-5 text-[14px] font-medium text-canvas hover:bg-ink-deep"
      >
        Ver planos
      </Link>
    </div>
  );
}
