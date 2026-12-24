import { AiConsole } from "@/components/dashboard/ai-console";
import { ConnectGitHub } from "@/components/dashboard/connect-github";
import { PageTitle } from "@/components/dashboard/ui";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getAccessForUser } from "@/lib/saas";
import { getUserGitHub } from "@/lib/gh-server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Qualidade & Arquitetura" };

export default async function QualidadePage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.quality_score) {
    return (
      <>
        <PageTitle title="Qualidade & Arquitetura" desc="Score de qualidade e análise de arquitetura por IA." />
        <Upsell feature="Score de qualidade + arquitetura" plan={access.plan_slug} required="pro"
          bullets={["Score 0–100 por repositório com justificativa", "Análise de arquitetura do projeto/organização", "Consome ações de IA do seu plano"]} />
      </>
    );
  }

  const gh = await getUserGitHub(user!.id);
  if (!gh) {
    return (
      <>
        <PageTitle title="Qualidade & Arquitetura" desc="Conecte o GitHub para avaliar seus repositórios." />
        <ConnectGitHub />
      </>
    );
  }

  const repos = (await gh.client.listRepos()).map((r) => r.full_name);

  return (
    <>
      <PageTitle title="Qualidade & Arquitetura" desc="Rode 'Qualidade' para o score e 'Arquitetura' para a análise estrutural." />
      <AiConsole repos={repos} limits={access.limits} />
    </>
  );
}
