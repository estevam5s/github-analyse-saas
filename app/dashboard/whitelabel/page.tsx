import { PageTitle } from "@/components/dashboard/ui";
import { WhitelabelForm } from "@/components/dashboard/plan-suite";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient, getAccessForUser } from "@/lib/saas";

export const dynamic = "force-dynamic";
export const metadata = { title: "White-label" };

export default async function WhitelabelPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.white_label) {
    return (
      <>
        <PageTitle title="White-label" desc="Sua marca nos dashboards e relatórios." />
        <Upsell feature="White-label" plan={access.plan_slug} required="enterprise"
          bullets={["Nome, logo e cor da sua marca", "Links públicos sem 'powered by'", "Relatórios com a sua identidade"]} />
      </>
    );
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("whitelabel_settings")
    .select("brand_name,logo_url,accent_color,hide_badge")
    .eq("user_id", user!.id)
    .maybeSingle();

  return (
    <>
      <PageTitle title="White-label" desc="Aplique a identidade da sua empresa aos dashboards compartilhados." />
      <WhitelabelForm initial={data ?? { brand_name: null, logo_url: null, accent_color: null, hide_badge: false }} />
    </>
  );
}
