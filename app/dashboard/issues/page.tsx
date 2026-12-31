import { ListaTrabalho } from "@/components/dashboard/graficos";
import { Panel, PanelHeader, PageTitle, Stat } from "@/components/dashboard/ui";
import { diasDesde } from "@/lib/atividade";
import { comGitHub } from "@/lib/painel";
import { fmtInt } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Issues" };

const filas = () => [
  { nome: "Com você", nota: "você é responsável", busca: "is:open assignee:@me", vazio: "Nenhuma issue sob a sua responsabilidade." },
  { nome: "Nos seus repositórios", nota: "todas as abertas", busca: "is:open user:@me", vazio: "Nenhuma issue aberta nos seus repositórios." },
  { nome: "Abertas por você", nota: "em qualquer lugar", busca: "is:open author:@me", vazio: "Você não tem issues abertas." },
  { nome: "Fechadas em 30 dias", nota: "nos seus repositórios", busca: `is:closed user:@me closed:>=${new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10)}`, vazio: "Nada fechado nos últimos 30 dias." },
];

export default async function Page() {
  const g = await comGitHub("Issues");
  if (!("client" in g)) return g.tela;
  const FILAS = filas();
  const listas = await Promise.all(FILAS.map((f) => g.client.search(`is:issue archived:false ${f.busca.replace(/@me/g, g.login)}`)));
  const falhou = listas.some((l) => l === null);
  const abertas = [...new Map(listas.slice(0, 3).flatMap((l) => l?.items ?? []).map((i) => [i.id, i])).values()];
  return (
    <>
      <PageTitle title="Issues" desc="O que está com você, o que você abriu e o que chegou nos seus repositórios." />
      {falhou && <p role="status" className="mb-4 rounded-[14px] bg-warning/10 px-5 py-3 text-[14px] text-ink">O GitHub limita as buscas por minuto e uma das listas não veio. Atualize daqui a pouco.</p>}
      <div className="sx-stats grid grid-cols-2 lg:grid-cols-4">
        {FILAS.map((f, i) => <Stat key={f.nome} label={f.nome} value={listas[i] ? fmtInt(listas[i]!.total_count) : "?"} sub={f.nota} />)}
      </div>
      {abertas.some((i) => diasDesde(i.created_at) > 14) && <p className="mt-4 text-[14px] text-mute"><b className="text-danger">{abertas.filter((i) => diasDesde(i.created_at) > 14).length}</b> esperando há mais de duas semanas, em vermelho nas listas.</p>}
      <div className="mt-3 grid items-start gap-3 xl:grid-cols-2">
        {FILAS.map((f, i) => <Panel key={f.nome}><PanelHeader title={f.nome} hint={listas[i] && listas[i]!.total_count > listas[i]!.items.length ? `mostrando ${listas[i]!.items.length} de ${listas[i]!.total_count}` : f.nota} /><ListaTrabalho itens={listas[i]?.items ?? []} vazio={f.vazio} /></Panel>)}
      </div>
    </>
  );
}
