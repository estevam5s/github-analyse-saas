import { cn } from "@/lib/utils";

/* Painel Sixpence: 22px, borda interna e sombra longa. */
export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("sx-panel", className)}>{children}</div>;
}

export function PanelHeader({ title, action, hint }: { title: string; action?: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-4">
      <div>
        <h3 className="text-[0.9375rem] font-[650] leading-tight tracking-[-0.01em] text-ink">{title}</h3>
        {hint && <p className="mt-0.5 text-[12.5px] text-mute">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

/* Indicador: rótulo + número largo. Numa grade .sx-stats o primeiro vira placa de metal. */
export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="sx-stat">
      <div className="text-[12.5px] font-[560] text-mute">{label}</div>
      <div className="sx-figure mt-2 text-[28px] leading-none text-ink">{value}</div>
      {sub && <div className="mt-1.5 text-[12px] text-mute">{sub}</div>}
    </div>
  );
}

export function PageTitle({ title, desc, children }: { title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[1.5rem] font-[660] leading-tight tracking-[-0.02em] text-ink lg:text-[1.75rem]">{title}</h1>
        {desc && <p className="mt-1 text-[14px] text-mute">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[22px] border-[1.5px] border-dashed border-hairline px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-[14px] bg-surface-card" aria-hidden><span className="size-3 rounded-[4px] bg-ash" /></span>
      <p className="font-[650] text-ink">{title}</p>
      {hint && <p className="max-w-sm text-[14px] text-mute">{hint}</p>}
      {action}
    </div>
  );
}

/** Barra de proporção em blocos ASCII para linguagens/uso. */
export function BarRow({ label, value, max, suffix }: { label: string; value: number; max: number; suffix?: string }) {
  const pct = Math.min(100, Math.round((value / (max || 1)) * 100));
  const filled = Math.round((pct / 100) * 24);
  return (
    <div className="flex items-center gap-3 py-1 text-[13px]">
      <span className="w-28 shrink-0 truncate text-charcoal">{label}</span>
      <span className="relative h-2.5 flex-1 overflow-hidden rounded-[5px] bg-surface-card" aria-hidden>
        <span className="absolute inset-y-0 left-0 rounded-[5px] bg-[var(--sx-saved)]" style={{ width: `${(filled / 24) * 100}%` }} />
      </span>
      <span className="w-14 shrink-0 text-right tabular-nums text-mute">{suffix ?? `${pct}%`}</span>
    </div>
  );
}
