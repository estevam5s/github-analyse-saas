import { PageTitle } from "@/components/dashboard/ui";
import { ShareManager } from "@/components/dashboard/plan-suite";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient, getAccessForUser } from "@/lib/saas";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboards compartilhados" };

const BASE = process.env.NEXT_PUBLIC_APP_URL || "https://github-analyse-saas.vercel.app";

export default async function CompartilhadosPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.shared_dashboards) {
    return (
      <>
        <PageTitle title="Dashboards compartilhados" desc="Links públicos somente leitura para stakeholders." />
        <Upsell feature="Dashboards compartilhados" plan={access.plan_slug} required="team"
          bullets={["Links públicos com métricas ao vivo", "Sem login para quem recebe", "Revogue quando quiser"]} />
      </>
    );
  }

  const admin = createAdminClient();
  const { data: shares } = await admin
    .from("shared_dashboards")
    .select("id,token,title,kind,active,created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <PageTitle title="Dashboards compartilhados" desc="Compartilhe métricas com quem não tem conta — somente leitura." />
      <ShareManager initialShares={shares ?? []} origin={BASE} />
    </>
  );
}
