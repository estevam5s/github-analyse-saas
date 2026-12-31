import { PageTitle, Stat } from "@/components/dashboard/ui";
import { TeamManager } from "@/components/dashboard/plan-suite";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient, getAccessForUser, PLAN_NAMES } from "@/lib/saas";

export const dynamic = "force-dynamic";
export const metadata = { title: "Equipe" };

export default async function EquipePage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  // Inicial = 1 usuário (sem convites); -1 = ilimitado
  if (access.limits.members !== -1 && access.limits.members <= 1) {
    return (
      <>
        <PageTitle title="Equipe" desc="Convide membros para acompanhar métricas e usar a IA com você." />
        <div className="sx-stats mb-3 grid grid-cols-2 lg:grid-cols-4">
          <Stat label="Assentos no plano" value="1" sub={`plano ${PLAN_NAMES[access.plan_slug]}`} />
        </div>
        <Upsell
          feature="Membros de equipe"
          plan={access.plan_slug}
          required="starter"
          bullets={["Starter: até 3 membros", "Pro: até 10 membros", "Team: até 50 membros + SSO sob demanda", "Enterprise: membros ilimitados"]}
        />
      </>
    );
  }

  const admin = createAdminClient();
  const { data: members } = await admin
    .from("team_members")
    .select("id,email,role,status,created_at")
    .eq("owner_id", user!.id)
    .order("created_at");

  return (
    <>
      <PageTitle title="Equipe" desc={`Gerencie os assentos do plano ${PLAN_NAMES[access.plan_slug]}.`} />
      <TeamManager
        initialMembers={members ?? []}
        limit={access.limits.members}
        plan={PLAN_NAMES[access.plan_slug] ?? access.plan_slug}
        canSso={access.limits.sso}
      />
    </>
  );
}
