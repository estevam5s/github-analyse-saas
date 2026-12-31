import { ListaTrabalho } from "@/components/dashboard/graficos";
import { Panel, PanelHeader, PageTitle, Stat } from "@/components/dashboard/ui";
import { diasDesde } from "@/lib/atividade";
import { comGitHub } from "@/lib/painel";
import { fmtInt } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pull requests" };

const filas = () => [
  { nome: "Esperando a sua revisão", nota: "pediram para você olhar", busca: "is:open review-requested:@me", vazio: "Ninguém está esperando por você." },
  { nome: "Abertos por você", nota: "ainda não mesclados", busca: "is:open author:@me", vazio: "Nenhum pull request seu em aberto." },
  { nome: "Nos seus repositórios", nota: "de outras pessoas e robôs", busca: "is:open user:@me -author:@me", vazio: "Nenhum pull request de fora em aberto." },
  { nome: "Mesclados em 30 dias", nota: "abertos por você", busca: `is:merged author:@me merged:>=${new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10)}`, vazio: "Nada mesclado nos últimos 30 dias." },
];

export default async function Page() {
  const g = await comGitHub("Pull requests");
  if (!("client" in g)) return g.tela;
  const FILAS = filas();
  const listas = await Promise.all(FILAS.map((f) => g.client.search(`is:pr archived:false ${f.busca.replace(/@me/g, g.login)}`)));
  const falhou = listas.some((l) => l === null);
  const abertas = [...new Map(listas.slice(0, 3).flatMap((l) => l?.items ?? []).map((i) => [i.id, i])).values()];
  return (
    <>
      <PageTitle title="Pull requests" desc="Os seus, os que esperam a sua revisão e os que já entraram." />
      {falhou && <p role="status" className="mb-4 rounded-[18px] bg-warning/10 px-5 py-3 text-[14px] text-ink">O GitHub limita as buscas por minuto e uma das listas não veio. Atualize daqui a pouco.</p>}
      <div className="sx-stats grid grid-cols-2 lg:grid-cols-4">
        {FILAS.map((f, i) => <Stat key={f.nome} label={f.nome} value={listas[i] ? fmtInt(listas[i]!.total_count) : "?"} sub={f.nota} />)}
      </div>
      {abertas.some((i) => diasDesde(i.created_at) > 14) && <p className="mt-4 text-[14px] text-mute"><b className="text-danger">{abertas.filter((i) => diasDesde(i.created_at) > 14).length}</b> esperando há mais de duas semanas, em vermelho nas listas.</p>}
      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        {FILAS.map((f, i) => <Panel key={f.nome}><PanelHeader title={f.nome} hint={listas[i] && listas[i]!.total_count > listas[i]!.items.length ? `mostrando ${listas[i]!.items.length} de ${listas[i]!.total_count}` : f.nota} /><ListaTrabalho itens={listas[i]?.items ?? []} vazio={f.vazio} /></Panel>)}
      </div>
    </>
  );
}
