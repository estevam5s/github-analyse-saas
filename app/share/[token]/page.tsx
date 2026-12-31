import { Check } from "lucide-react";
import { notFound } from "next/navigation";

import { BarRow, Panel, PanelHeader, Stat } from "@/components/dashboard/ui";
import { createAdminClient } from "@/lib/saas";
import { getUserGitHub } from "@/lib/gh-server";
import { aggregateRepos } from "@/lib/github";
import { fmtInt } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard compartilhado" };

/** Página pública (somente leitura) de um dashboard compartilhado — Team+. */
export default async function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[a-f0-9]{16,64}$/.test(token)) notFound();

  const admin = createAdminClient();
  const { data: share } = await admin
    .from("shared_dashboards")
    .select("user_id,title,kind,active,created_at")
    .eq("token", token)
    .maybeSingle();
  if (!share || !share.active) notFound();

  const [{ data: wl }, gh] = await Promise.all([
    admin.from("whitelabel_settings").select("brand_name,logo_url,accent_color,hide_badge").eq("user_id", share.user_id).maybeSingle(),
    getUserGitHub(share.user_id),
  ]);
  if (!gh) notFound();

  const repos = await gh.client.listRepos();
  const m = aggregateRepos(repos);
  const maxLang = m.topLanguages[0]?.bytes ?? 1;
  const brand = wl?.brand_name || "GitAnalytica";
  const accent = wl?.accent_color || undefined;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-8 flex items-center justify-between border-b border-hairline pb-4">
        <div className="flex items-center gap-3">
          {wl?.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={wl.logo_url} alt={brand} className="size-8 rounded-sm object-contain" />
          ) : (
            <span className="ascii-marker text-[20px]" style={accent ? { color: accent } : undefined}>[▣]</span>
          )}
          <div>
            <h1 className="text-[20px] font-bold tracking-tight text-ink">{share.title}</h1>
            <p className="text-[12px] text-mute">{brand} · atualizado agora · somente leitura</p>
          </div>
        </div>
        <span className="rounded-sm border border-hairline px-2 py-1 text-[11px] uppercase text-mute">público</span>
      </header>

      <div className="sx-stats grid grid-cols-2 lg:grid-cols-4">
        <Stat label="Repositórios" value={fmtInt(m.totalRepos)} />
        <Stat label="Estrelas" value={fmtInt(m.stars)} />
        <Stat label="Forks" value={fmtInt(m.forksCount)} />
        <Stat label="Repos parados" value={fmtInt(m.staleRepos.length)} sub="> 180 dias sem push" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Linguagens" hint="por bytes" />
          <div className="p-4">
            {m.topLanguages.map((l) => <BarRow key={l.name} label={l.name} value={l.bytes} max={maxLang} suffix={`${l.pct}%`} />)}
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Top por estrelas" />
          <div className="divide-y divide-hairline">
            {m.byStars.slice(0, 8).map((r) => (
              <div key={r.id} className="flex items-center gap-2 px-4 py-2.5 text-[14px]">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
                <span className="truncate font-medium text-ink">{r.full_name}</span>
                <span className="ml-auto text-[12px] text-mute">★ {fmtInt(r.stargazers_count)}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {!wl?.hide_badge && (
        <p className="mt-10 text-center text-[12px] text-mute">
          powered by <a href="/" className="font-medium text-ink underline underline-offset-2">GitAnalytica</a>
        </p>
      )}
    </div>
  );
}
