import { NextResponse } from "next/server";

import { authApiKey } from "@/lib/api-key";
import { getUserGitHub, getAiUsageThisMonth } from "@/lib/gh-server";
import { aggregateRepos } from "@/lib/github";

export const runtime = "nodejs";

/**
 * API pública v1 (Pro+): métricas agregadas da conta GitHub conectada.
 * Autenticação: Authorization: Bearer gan_…
 */
export async function GET(req: Request) {
  const auth = await authApiKey(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { access } = auth;

  const gh = await getUserGitHub(access.user_id);
  if (!gh) return NextResponse.json({ error: "github_not_connected" }, { status: 400 });

  const repos = await gh.client.listRepos();
  const m = aggregateRepos(repos);
  const aiUsed = await getAiUsageThisMonth(access.user_id);

  return NextResponse.json({
    plan: access.plan_slug,
    github_user: gh.username,
    totals: {
      repos: m.totalRepos,
      stars: m.stars,
      forks: m.forksCount,
      stale_repos: m.staleRepos.length,
    },
    top_languages: m.topLanguages,
    ai_usage: { used: aiUsed, limit: access.limits.ai_per_month },
    generated_at: new Date().toISOString(),
  });
}
