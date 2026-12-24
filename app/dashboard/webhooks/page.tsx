import Link from "next/link";

import { PageTitle, Panel, PanelHeader, Stat } from "@/components/dashboard/ui";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient, getAccessForUser } from "@/lib/saas";

export const dynamic = "force-dynamic";
export const metadata = { title: "Webhooks" };

export default async function WebhooksPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.webhooks) {
    return (
      <>
        <PageTitle title="Webhooks" desc="Receba eventos de PR e dispare o review automático por IA." />
        <Upsell feature="Webhooks" plan={access.plan_slug} required="starter"
          bullets={["Webhook instalado direto no repositório", "PR aberto → review automático por IA", "Gerencie tudo na aba Automações"]} />
      </>
    );
  }

  const admin = createAdminClient();
  const [{ data: hooks }, { data: reviews }] = await Promise.all([
    admin.from("gh_webhooks").select("repo_full_name,auto_review,active,created_at").eq("user_id", user!.id).order("created_at", { ascending: false }),
    admin.from("pr_reviews").select("id,repo_full_name,pr_number,created_at").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(15),
  ]);
  const active = (hooks ?? []).filter((h) => h.active).length;

  return (
    <>
      <PageTitle title="Webhooks" desc="Eventos do GitHub chegando na plataforma em tempo real.">
        <Link href="/dashboard/automacoes" className="inline-flex h-9 items-center rounded-sm bg-ink px-4 text-[14px] font-medium text-canvas hover:bg-ink-deep">
          Instalar em um repositório
        </Link>
      </PageTitle>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Webhooks ativos" value={String(active)} sub={`${(hooks ?? []).length} configurado(s)`} />
        <Stat label="Reviews automáticos" value={String((reviews ?? []).length)} sub="últimos 15" />
      </div>

      <Panel>
        <PanelHeader title="Repositórios conectados" hint="evento pull_request → review por IA" />
        <div className="divide-y divide-hairline">
          {(hooks ?? []).map((h) => (
            <div key={h.repo_full_name} className="flex items-center gap-2 px-4 py-2.5 text-[14px]">
              <span className={`ascii-marker ${h.active ? "text-ink" : "text-ash"}`}>{h.active ? "[⇄]" : "[·]"}</span>
              <span className="font-medium text-ink">{h.repo_full_name}</span>
              <span className="text-[12px] text-mute">{h.auto_review ? "auto-review ligado" : "auto-review desligado"}</span>
              <span className="ml-auto text-[12px] text-mute">{new Date(h.created_at).toLocaleDateString("pt-BR")}</span>
            </div>
          ))}
          {(hooks ?? []).length === 0 && (
            <p className="px-4 py-4 text-[14px] text-mute">
              Nenhum webhook instalado. Vá em <Link href="/dashboard/automacoes" className="underline underline-offset-2">Automações</Link> e ative o review automático de um repositório.
            </p>
          )}
        </div>
      </Panel>

      <Panel className="mt-6">
        <PanelHeader title="Entregas recentes" hint="reviews de PR gerados a partir dos webhooks" />
        <div className="divide-y divide-hairline">
          {(reviews ?? []).map((r) => (
            <div key={r.id} className="flex items-center gap-2 px-4 py-2.5 text-[14px]">
              <span className="ascii-marker text-ink">[PR]</span>
              <span className="font-medium text-ink">{r.repo_full_name}</span>
              <span className="text-[12px] text-mute">#{r.pr_number}</span>
              <span className="ml-auto text-[12px] text-mute">{new Date(r.created_at).toLocaleString("pt-BR")}</span>
            </div>
          ))}
          {(reviews ?? []).length === 0 && <p className="px-4 py-4 text-[14px] text-mute">Nenhuma entrega ainda — abra um PR num repositório conectado.</p>}
        </div>
      </Panel>
    </>
  );
}
