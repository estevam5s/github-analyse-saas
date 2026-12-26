import Link from "next/link";
import { redirect } from "next/navigation";

import { cookies } from "next/headers";

import { DashboardShell } from "@/components/dashboard/sidebar";
import { TfaGuard } from "@/components/TfaGuard";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getAccessForUser } from "@/lib/saas";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");
  const tfaGuard = <TfaGuard email={user.email} />;

  const access = await getAccessForUser(user.id, user.email ?? null);

  const trialDaysLeft = access.trial_ends_at
    ? Math.max(0, Math.ceil((new Date(access.trial_ends_at).getTime() - Date.now()) / 86_400_000))
    : 0;

  const flags = {
    advanced_analytics: access.limits.advanced_analytics,
    vuln_scan: access.limits.vuln_scan,
    quality_score: access.limits.quality_score,
    api_access: access.limits.api_access,
    webhooks: access.limits.webhooks,
    org_management: access.limits.org_management,
    shared_dashboards: access.limits.shared_dashboards,
    dora_teams: access.limits.dora_teams,
    data_export: access.limits.data_export,
    audit_advanced: access.limits.audit_advanced,
    white_label: access.limits.white_label,
    members: access.limits.members,
  };

  return (
    <DashboardShell plan={access.plan_slug} isAdmin={access.is_admin} flags={flags} pinned={(await cookies()).get("sx-lateral")?.value === "fixa"}>
      {tfaGuard}
      <div>
        {/* banner de trial / bloqueio */}
        {access.trial_active && (
          <div className="mx-4 mt-4 rounded-full bg-canvas px-4 py-2 text-center text-[13px] text-charcoal shadow-[inset_0_0_0_1px_rgb(var(--gx-hairline))] lg:mx-8">
            <span className="mr-1 inline-block size-2 rounded-full bg-[#aeec46] align-middle" aria-hidden /> Teste Pro ativo: {trialDaysLeft} dia(s) restante(s).{" "}
            <Link href="/assinatura" className="font-medium text-ink underline underline-offset-2">
              Escolher um plano
            </Link>
          </div>
        )}
        {access.blocked && (
          <div className="mx-4 mt-4 rounded-full bg-danger/10 px-4 py-2 text-center text-[13px] text-danger lg:mx-8">
            Seu teste expirou. Recursos premium estão bloqueados.{" "}
            <Link href="/assinatura" className="font-medium underline underline-offset-2">
              Assinar agora
            </Link>
          </div>
        )}

        <main id="conteudo" tabIndex={-1} className="sx-enter mx-auto w-full max-w-[1600px] px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </DashboardShell>
  );
}
