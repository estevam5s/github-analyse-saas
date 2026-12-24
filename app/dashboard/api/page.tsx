import { PageTitle, Panel, PanelHeader } from "@/components/dashboard/ui";
import { ApiKeysManager } from "@/components/dashboard/plan-suite";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient, getAccessForUser } from "@/lib/saas";

export const dynamic = "force-dynamic";
export const metadata = { title: "API" };

const BASE = process.env.NEXT_PUBLIC_APP_URL || "https://github-analyse-saas.vercel.app";

export default async function ApiPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.api_access) {
    return (
      <>
        <PageTitle title="API de acesso" desc="Integre suas métricas a qualquer sistema." />
        <Upsell feature="API de acesso" plan={access.plan_slug} required="pro"
          bullets={["Chaves de API com revogação", "GET /api/v1/metrics — métricas agregadas", "GET /api/v1/repos — inventário de repositórios"]} />
      </>
    );
  }

  const admin = createAdminClient();
  const { data: keys } = await admin
    .from("user_api_keys")
    .select("id,name,prefix,active,last_used_at,created_at")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <>
      <PageTitle title="API de acesso" desc="Chaves e endpoints para integrar o GitAnalytica ao seu stack." />
      <ApiKeysManager initialKeys={keys ?? []} />
      <Panel className="mt-6">
        <PanelHeader title="Endpoints" hint="autentique com Authorization: Bearer gan_…" />
        <div className="space-y-4 p-4">
          {[
            { m: "GET", p: "/api/v1/metrics", d: "Métricas agregadas: repositórios, estrelas, forks, linguagens e uso de IA." },
            { m: "GET", p: "/api/v1/repos", d: "Inventário de repositórios com sinais básicos (até o limite do plano)." },
          ].map((e) => (
            <div key={e.p}>
              <p className="text-[14px]"><b className="text-ink">{e.m}</b> <code className="text-charcoal">{e.p}</code></p>
              <p className="text-[13px] text-mute">{e.d}</p>
              <pre className="mt-1 overflow-auto rounded-sm border border-hairline bg-surface-soft p-3 text-[12.5px] text-charcoal">{`curl -H "Authorization: Bearer gan_SUACHAVE" \\\n  ${BASE}${e.p}`}</pre>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}
