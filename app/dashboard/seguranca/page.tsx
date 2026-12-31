import { ConnectGitHub } from "@/components/dashboard/connect-github";
import { PageTitle, Stat } from "@/components/dashboard/ui";
import { VulnScanner } from "@/components/dashboard/plan-suite";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient, getAccessForUser } from "@/lib/saas";
import { getAiUsageThisMonth, getUserGitHub } from "@/lib/gh-server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Segurança" };

export default async function SegurancaPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.vuln_scan) {
    return (
      <>
        <PageTitle title="Segurança" desc="Varredura de vulnerabilidades nas dependências dos seus repositórios." />
        <Upsell feature="Varredura de vulnerabilidades" plan={access.plan_slug} required="pro"
          bullets={["Análise de manifestos (package.json, requirements.txt) por IA", "Histórico de varreduras por repositório", "Consome ações de IA do seu plano"]} />
      </>
    );
  }

  const gh = await getUserGitHub(user!.id);
  if (!gh) {
    return (
      <>
        <PageTitle title="Segurança" desc="Conecte o GitHub para varrer seus repositórios." />
        <ConnectGitHub />
      </>
    );
  }

  const admin = createAdminClient();
  const [repos, { data: scans }, aiUsed] = await Promise.all([
    gh.client.listRepos(),
    admin.from("vuln_scans").select("id,repo_full_name,status,summary,created_at").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(30),
    getAiUsageThisMonth(user!.id),
  ]);
  const done = (scans ?? []).filter((s) => s.status === "done").length;

  return (
    <>
      <PageTitle title="Segurança" desc="Varredura de vulnerabilidades com IA sobre os manifestos de dependências." />
      <div className="sx-stats mb-3 grid grid-cols-2 lg:grid-cols-4">
        <Stat label="Varreduras feitas" value={String((scans ?? []).length)} sub={`${done} concluída(s)`} />
        <Stat label="Ações de IA no mês" value={access.limits.ai_per_month === -1 ? String(aiUsed) : `${aiUsed}/${access.limits.ai_per_month}`} />
        <Stat label="Repositórios" value={String(repos.length)} />
      </div>
      <VulnScanner
        repos={repos.map((r) => r.full_name)}
        initialScans={scans ?? []}
        aiUsed={aiUsed}
        aiLimit={access.limits.ai_per_month}
      />
    </>
  );
}
