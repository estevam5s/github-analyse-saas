import { PageTitle, Panel, PanelHeader, Stat } from "@/components/dashboard/ui";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient, getAccessForUser } from "@/lib/saas";

export const dynamic = "force-dynamic";
export const metadata = { title: "Auditoria" };

export default async function AuditoriaPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.audit_advanced) {
    return (
      <>
        <PageTitle title="Auditoria avançada" desc="Trilha completa de eventos da sua conta." />
        <Upsell feature="Auditoria avançada" plan={access.plan_slug} required="enterprise"
          bullets={["Cada ação registrada com ator, alvo e horário", "Exportável em JSON/CSV", "Base para compliance e SLA"]} />
      </>
    );
  }

  const admin = createAdminClient();
  const { data: logs } = await admin
    .from("saas_audit_logs")
    .select("id,action,target,level,created_at")
    .eq("actor_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const byAction = new Map<string, number>();
  for (const l of logs ?? []) byAction.set(l.action.split(".")[0], (byAction.get(l.action.split(".")[0]) ?? 0) + 1);
  const top = [...byAction.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);

  return (
    <>
      <PageTitle title="Auditoria avançada" desc="Últimos 100 eventos registrados na sua conta." />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Eventos" value={String((logs ?? []).length)} sub="últimos 100" />
        {top.map(([k, v]) => <Stat key={k} label={`ações ${k}`} value={String(v)} />)}
      </div>
      <Panel>
        <PanelHeader title="Trilha de eventos" hint="ação · alvo · quando" />
        <div className="divide-y divide-hairline">
          {(logs ?? []).map((l) => (
            <div key={l.id} className="flex items-center gap-2 px-4 py-2 text-[13.5px]">
              <span className={`ascii-marker ${l.level === "error" ? "text-danger" : "text-ink"}`}>[{l.level === "error" ? "x" : "•"}]</span>
              <code className="font-medium text-ink">{l.action}</code>
              {l.target && <span className="truncate text-mute">{l.target}</span>}
              <span className="ml-auto shrink-0 text-[12px] tabular-nums text-mute">{new Date(l.created_at).toLocaleString("pt-BR")}</span>
            </div>
          ))}
          {(logs ?? []).length === 0 && <p className="px-4 py-4 text-[14px] text-mute">Nenhum evento ainda.</p>}
        </div>
      </Panel>
    </>
  );
}
