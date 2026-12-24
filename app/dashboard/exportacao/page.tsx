import { PageTitle } from "@/components/dashboard/ui";
import { ExportButtons } from "@/components/dashboard/plan-suite";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getAccessForUser } from "@/lib/saas";

export const dynamic = "force-dynamic";
export const metadata = { title: "Exportação de dados" };

export default async function ExportacaoPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.data_export) {
    return (
      <>
        <PageTitle title="Exportação de dados" desc="Leve seus dados para onde quiser." />
        <Upsell feature="Exportação de dados" plan={access.plan_slug} required="enterprise"
          bullets={["Inventário de repositórios em JSON/CSV", "Histórico de ações de IA", "Trilha de auditoria completa"]} />
      </>
    );
  }

  return (
    <>
      <PageTitle title="Exportação de dados" desc="Baixe seus dados em JSON ou CSV — sem lock-in." />
      <ExportButtons />
    </>
  );
}
