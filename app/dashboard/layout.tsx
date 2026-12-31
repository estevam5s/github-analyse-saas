import Link from "next/link";
import { redirect } from "next/navigation";

import { cookies } from "next/headers";

import { DashboardShell } from "@/components/dashboard/sidebar";
import { TfaGuard } from "@/components/TfaGuard";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient, getAccessForUser, PLAN_NAMES } from "@/lib/saas";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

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

  const jar = await cookies();
  const { data: gh } = await createAdminClient().from("github_connections").select("github_username,avatar_url").eq("user_id", user.id).maybeSingle();
  const nome = PLAN_NAMES[access.plan_slug] ?? access.plan_slug;
  const plano = access.trial_active
    ? { texto: trialDaysLeft === 1 ? "O teste do Pro acaba hoje" : `Teste do Pro: ${trialDaysLeft} dias`, acao: "Escolher um plano", href: "/assinatura" }
    : { texto: access.blocked ? "O seu teste acabou" : `Plano ${nome}`, acao: access.blocked || access.plan_slug === "free" ? "Assinar" : "Ver a assinatura", href: "/assinatura" };

  return (
    <DashboardShell plano={plano} isAdmin={access.is_admin} flags={flags} pinned={jar.get("sx-lateral")?.value !== "auto"} tema={jar.get("ga-tema")?.value === "escuro" ? "escuro" : "claro"}
      conta={{ nome: gh?.github_username ?? user.email?.split("@")[0] ?? "conta", email: user.email ?? null, avatar: gh?.avatar_url }}>
      <TfaGuard email={user.email} />
      {access.blocked && <p role="status" className="mx-4 mt-3 rounded-[12px] bg-danger/10 px-4 py-2 text-[13.5px] text-danger lg:mx-5">O seu teste acabou e os recursos pagos estão fechados. <Link href="/assinatura" className="font-medium underline underline-offset-2">Assinar agora</Link></p>}
      <main id="conteudo" tabIndex={-1} className="sx-enter w-full px-4 py-4 lg:px-5">{children}</main>
    </DashboardShell>
  );
}
