"use client";

import * as React from "react";
import Link from "next/link";
import { Pause, Play, Radio, RefreshCw } from "lucide-react";

import { PageTitle, Panel, PanelHeader, Stat } from "@/components/dashboard/ui";
import { Colunas } from "@/components/painel/graficos";
import { haQuanto } from "@/lib/atividade";
import { cn, fmtInt } from "@/lib/utils";

type Vivo = { commits: number | null; horas: number[] | null; enviados: { nome: string; quando: string }[]; runs: { id: number; nome: string; titulo: string; repo: string; url: string; quando: string; estado: string }[]; eventos: { id: string; repo: string; quando: string; tipo: string; oque: string; url: string }[] };
const ESTADO: Record<string, [string, string]> = { success: ["passou", "bg-success"], failure: ["falhou", "bg-danger"], timed_out: ["estourou o tempo", "bg-danger"], cancelled: ["cancelada", "bg-ash"], skipped: ["pulada", "bg-ash"], rodando: ["rodando", "bg-[#12a0df] animate-pulse"] };

/** Consulta o GitHub de minuto em minuto, só com a aba à vista. */
export function AoVivo() {
  const [d, setD] = React.useState<Vivo | null>(null), [erro, setErro] = React.useState(false), [quando, setQuando] = React.useState<Date | null>(null), [parado, setParado] = React.useState(false), [indo, setIndo] = React.useState(false);
  const buscar = React.useCallback(async () => {
    setIndo(true);
    try { const r = await fetch("/api/painel/ao-vivo"); if (!r.ok) throw 0; setD(await r.json()); setQuando(new Date()); setErro(false); } catch { setErro(true); }
    setIndo(false);
  }, []);
  React.useEffect(() => { buscar(); }, [buscar]);
  React.useEffect(() => { if (parado) return; const t = setInterval(() => { if (!document.hidden) buscar(); }, 60_000); return () => clearInterval(t); }, [parado, buscar]);
  const rodando = d?.runs.filter((r) => r.estado === "rodando").length ?? 0;
  return (
    <>
      <PageTitle icone={<Radio />} title="Ao vivo" desc={quando ? `Conferido às ${quando.toLocaleTimeString("pt-BR")}` : "Consultando o GitHub"}>
        <div className="pn-topo"><button type="button" className="sx-chip claro" onClick={() => setParado(!parado)}>{parado ? <Play /> : <Pause />}{parado ? "Continuar" : "Pausar"}</button><button type="button" className="sx-chip forte bg-ink" onClick={buscar} disabled={indo}><RefreshCw className={indo ? "animate-spin" : ""} />Conferir agora</button></div>
      </PageTitle>
      {erro && <p role="alert" className="mb-3 text-[13.5px] text-danger">O GitHub não respondeu. Nova tentativa em um minuto.</p>}
      {!d ? <div className="grid gap-3 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="pn-esq h-24" />)}</div> : <>
        <div className="sx-stats grid-cols-2 lg:grid-cols-4"><Stat label="Commits hoje" value={d.commits === null ? "não veio" : fmtInt(d.commits)} /><Stat label="Repositórios com envio hoje" value={fmtInt(d.enviados.length)} /><Stat label="Actions rodando agora" value={fmtInt(rodando)} /><Stat label="Falhas nas últimas execuções" value={fmtInt(d.runs.filter((r) => r.estado === "failure").length)} sub={`de ${d.runs.length}`} /></div>
        <div className="mt-3 grid items-start gap-3 xl:grid-cols-3">
          <Panel className="p-4 xl:col-span-2"><h2 className="sx-tit mb-3">Commits de hoje, por hora</h2>{d.horas && d.commits ? <Colunas unidade="Commits" pontos={d.horas.map((n, h) => ({ rotulo: `${h}h`, dica: `${h}h`, n }))} /> : <p className="pn-vazio">Nenhum commit hoje até agora</p>}</Panel>
          <Panel className="p-4"><h2 className="sx-tit mb-2">Enviados hoje</h2>{d.enviados.length ? <ul className="max-h-[210px] overflow-y-auto">{d.enviados.map((r) => <li key={r.nome} className="flex justify-between gap-3 py-1.5 text-[13.5px]"><Link href={`/dashboard/repositorios/${r.nome}`} className="pn-link truncate">{r.nome}</Link><span className="shrink-0 text-mute">{haQuanto(r.quando)}</span></li>)}</ul> : <p className="pn-vazio">Nenhum envio hoje</p>}</Panel>
          <Panel className="xl:col-span-2"><PanelHeader title="Acontecimentos" hint="o GitHub pode atrasar alguns minutos" />{d.eventos.length ? <ul className="divide-y divide-hairline pb-2">{d.eventos.map((e) => <li key={e.id} className="grid gap-x-4 px-4 py-2.5 text-[13.5px] sm:grid-cols-[96px_1fr_auto]"><span className="text-mute">{e.tipo}</span><span className="min-w-0"><a href={e.url} target="_blank" rel="noopener noreferrer" className="pn-link">{e.oque}</a> <span className="text-mute">em {e.repo}</span></span><span className="text-mute">{haQuanto(e.quando)}</span></li>)}</ul> : <p className="pn-vazio">Nada nos últimos 90 dias</p>}</Panel>
          <Panel><PanelHeader title="Actions" hint="repositórios com envio nas últimas 24 horas" />{d.runs.length ? <ul className="divide-y divide-hairline pb-2">{d.runs.map((r) => { const [n, cor] = ESTADO[r.estado] ?? [r.estado, "bg-ash"]; return <li key={r.id}><a href={r.url} target="_blank" rel="noopener noreferrer" className="flex gap-3 px-4 py-2.5 text-[13.5px] hover:bg-surface-soft"><i className={cn("mt-1.5 size-2 shrink-0 rounded-full", cor)} aria-hidden /><span className="min-w-0"><span className="block truncate">{r.titulo}</span><span className="block truncate text-[12.5px] text-mute">{n}, {r.repo.split("/")[1]}, {haQuanto(r.quando)}</span></span></a></li>; })}</ul> : <p className="pn-vazio">Nenhuma execução recente</p>}</Panel>
        </div>
      </>}
    </>
  );
}
