import { cn } from "@/lib/utils";

export function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("sx-panel", className)}>{children}</div>;
}

export function PanelHeader({ title, action, hint }: { title: string; action?: React.ReactNode; hint?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 px-4 pb-2 pt-3.5">
      <div className="min-w-0"><h2 className="sx-tit">{title}</h2>{hint && <p className="mt-1.5 text-[12.5px] text-mute">{hint}</p>}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return <div className="sx-stat"><p className="sx-tit">{label}</p><p className="mt-2 text-[19px] font-[660] leading-tight tracking-tight tabular-nums text-ink">{value}</p>{sub && <p className="mt-1 text-[12.5px] text-mute">{sub}</p>}</div>;
}

export function PageTitle({ title, desc, icone, children }: { title: string; desc?: string; icone?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="relative z-20 mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
      <div className="flex min-w-0 flex-wrap items-center gap-x-2.5">
        <h1 className="flex items-center gap-2 text-[16px] font-[650] leading-8 text-ink [&_svg]:size-[18px]">{icone}{title}</h1>
        {desc && <p className="text-[13.5px] text-mute">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return <div className="sx-panel flex flex-col items-center gap-2 px-6 py-16 text-center"><p className="font-[620] text-ink">{title}</p>{hint && <p className="max-w-sm text-[13.5px] text-mute">{hint}</p>}{action}</div>;
}

/** Barra de proporção: linguagens, uso do plano. */
export function BarRow({ label, value, max, suffix }: { label: string; value: number; max: number; suffix?: string }) {
  const pct = Math.min(100, (value / (max || 1)) * 100);
  return <div className="pn-barra !grid-cols-[minmax(0,1fr)_auto]"><span className="truncate" title={label}>{label}</span><b className="font-semibold tabular-nums">{suffix ?? `${Math.round(pct)}%`}</b><i style={{ "--w": `${Math.max(1, pct)}%` } as React.CSSProperties} /></div>;
}
