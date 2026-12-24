import { NextResponse } from "next/server";

import { authApiKey } from "@/lib/api-key";
import { getUserGitHub } from "@/lib/gh-server";

export const runtime = "nodejs";

/** API pública v1 (Pro+): lista de repositórios com sinais básicos. */
export async function GET(req: Request) {
  const auth = await authApiKey(req);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { access } = auth;

  const gh = await getUserGitHub(access.user_id);
  if (!gh) return NextResponse.json({ error: "github_not_connected" }, { status: 400 });

  const cap = access.limits.repos === -1 ? Infinity : access.limits.repos;
  const repos = (await gh.client.listRepos())
    .slice(0, Math.min(250, cap === Infinity ? 250 : cap))
    .map((r) => ({
      full_name: r.full_name,
      private: r.private,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      open_issues: r.open_issues_count,
      archived: r.archived,
      pushed_at: r.pushed_at,
    }));

  return NextResponse.json({ count: repos.length, repos });
}
