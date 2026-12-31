import { ConnectGitHub } from "@/components/dashboard/connect-github";
import { PageTitle } from "@/components/dashboard/ui";
import { Upsell } from "@/components/dashboard/upsell";
import { Explorar } from "@/components/painel/explorar";
import { buscarDados, donoValido } from "@/lib/gh-dados";
import { ligacaoGitHub } from "@/lib/gh-server";
import { hojeSP, lerPeriodo } from "@/lib/periodo";
import { getAccessForUser } from "@/lib/saas";
import { createSupabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata = { title: "Explorar" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const { data: { user } } = await (await createSupabaseServer()).auth.getUser();
  const [access, gh] = await Promise.all([getAccessForUser(user!.id, user!.email ?? null), ligacaoGitHub(user!.id)]);
  if (!access.limits.advanced_analytics) return <><PageTitle title="Explorar" desc="Monte o seu próprio gráfico." /><Upsell feature="Explorar" plan={access.plan_slug} required="starter" /></>;
  if (gh.estado !== "ok") return <><PageTitle title="Explorar" desc="Ligue o GitHub para montar gráficos." /><ConnectGitHub /></>;
  const p = lerPeriodo(q, access.limits.history_days), dono = donoValido(q.dono);
  return <Explorar dados={await buscarDados(gh.client, gh.username ?? "", p, dono)} p={p} dono={dono} hoje={hojeSP()} />;
}
