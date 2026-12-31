import { ConnectGitHub } from "@/components/dashboard/connect-github";
import { PageTitle, Panel, PanelHeader, Stat } from "@/components/dashboard/ui";
import { Upsell } from "@/components/dashboard/upsell";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getAccessForUser } from "@/lib/saas";
import { getUserGitHub } from "@/lib/gh-server";
import { computeDora, overallRating, type Metric } from "@/lib/dora";

export const dynamic = "force-dynamic";
export const metadata = { title: "Relatórios DORA por time" };

export default async function RelatoriosPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const access = await getAccessForUser(user!.id, user!.email ?? null);

  if (!access.limits.dora_teams) {
    return (
      <>
        <PageTitle title="Relatórios DORA por time" desc="As 4 métricas DORA agregadas por organização/time." />
        <Upsell feature="Relatórios DORA por time" plan={access.plan_slug} required="team"
          bullets={["Deploy frequency, lead time, CFR e MTTR por time", "Comparativo entre organizações", "Base para rituais de engenharia"]} />
      </>
    );
  }

  const gh = await getUserGitHub(user!.id);
  if (!gh) {
    return (
      <>
        <PageTitle title="Relatórios DORA por time" desc="Conecte o GitHub para gerar os relatórios." />
        <ConnectGitHub />
      </>
    );
  }

  // agrupa por dono (org/usuário) e mede o repositório mais ativo de cada time
  const repos = await gh.client.listRepos();
  const groups = new Map<string, typeof repos>();
  for (const r of repos) {
    const key = r.owner?.login ?? r.full_name.split("/")[0];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  const teams = [...groups.entries()]
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 4);

  const windowDays = 30;
  const reports: { team: string; repoCount: number; sample: string; metrics: Metric[]; overall: string }[] = [];
  for (const [team, list] of teams) {
    const sample = [...list].sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())[0];
    if (!sample) continue;
    const [owner, name] = sample.full_name.split("/");
    try {
      const [pulls, releases, runsRes] = await Promise.all([
        gh.client.pulls(owner, name, "all"),
        gh.client.releases(owner, name),
        gh.client.workflowRunsList(owner, name, sample.default_branch),
      ]);
      const { metrics } = computeDora({
        windowDays,
        mergedPRs: (pulls as any[]).map((p) => ({ created_at: p.created_at, merged_at: p.merged_at, base: p.base })),
        releases: (releases as any[]).map((r) => ({ published_at: r.published_at })),
        runs: ((runsRes?.workflow_runs as any[]) ?? []).map((r) => ({ created_at: r.created_at, updated_at: r.updated_at, conclusion: r.conclusion, head_branch: r.head_branch })),
        defaultBranch: sample.default_branch,
      });
      reports.push({ team, repoCount: list.length, sample: sample.full_name, metrics, overall: overallRating(metrics) });
    } catch {
      /* time sem dados suficientes, segue */
    }
  }

  return (
    <>
      <PageTitle title="Relatórios DORA por time" desc={`Medição do repositório mais ativo de cada time · janela de ${windowDays} dias.`} />
      <div className="sx-stats mb-3 grid grid-cols-2 lg:grid-cols-4">
        <Stat label="Times detectados" value={String(groups.size)} sub="por dono no GitHub" />
        <Stat label="Times no relatório" value={String(reports.length)} sub="top 4 por nº de repos" />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {reports.map((r) => (
          <Panel key={r.team}>
            <PanelHeader title={r.team} hint={`${r.repoCount} repositório(s) · amostra: ${r.sample}`} action={<span className="text-[12px] font-bold uppercase text-ink">{r.overall === "—" ? "sem dados" : r.overall}</span>} />
            <div className="divide-y divide-hairline">
              {r.metrics.map((m) => (
                <div key={m.key} className="flex items-center gap-2 px-4 py-2.5 text-[14px]">
                  <span className="text-charcoal">{m.label}</span>
                  <span className="ml-auto font-bold tabular-nums text-ink">{m.value}</span>
                  <span className="w-20 text-right text-[12px] uppercase text-mute">{m.rating === "—" ? "sem dados" : m.rating}</span>
                </div>
              ))}
            </div>
          </Panel>
        ))}
        {reports.length === 0 && <p className="text-[14px] text-mute">Sem dados suficientes para montar o relatório.</p>}
      </div>
    </>
  );
}
