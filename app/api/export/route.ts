import { NextResponse } from "next/server";

import { createAdminClient, getAccessForUser, getUserFromRequest, logAudit } from "@/lib/saas";
import { getUserGitHub } from "@/lib/gh-server";

export const runtime = "nodejs";
export const maxDuration = 60;

function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

/** Exportação de dados (Enterprise): ?what=repos|ai|audit&format=json|csv */
export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.data_export) return NextResponse.json({ error: "plan_required", feature: "data_export", plan: access.plan_slug }, { status: 402 });

  const url = new URL(req.url);
  const what = url.searchParams.get("what") || "repos";
  const format = url.searchParams.get("format") === "csv" ? "csv" : "json";
  const admin = createAdminClient();

  let rows: Record<string, unknown>[] = [];
  if (what === "repos") {
    const gh = await getUserGitHub(user.id);
    if (!gh) return NextResponse.json({ error: "github_not_connected" }, { status: 400 });
    rows = (await gh.client.listRepos()).map((r) => ({
      full_name: r.full_name, private: r.private, language: r.language, stars: r.stargazers_count,
      forks: r.forks_count, open_issues: r.open_issues_count, archived: r.archived, pushed_at: r.pushed_at,
    }));
  } else if (what === "ai") {
    const { data } = await admin
      .from("ai_jobs")
      .select("kind,repo_full_name,status,created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1000);
    rows = data ?? [];
  } else if (what === "audit") {
    const { data } = await admin
      .from("saas_audit_logs")
      .select("action,target,level,created_at")
      .eq("actor_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1000);
    rows = data ?? [];
  } else {
    return NextResponse.json({ error: "invalid_what" }, { status: 400 });
  }

  await logAudit({ actor: user.email, actor_id: user.id, action: "export.data", target: `${what}.${format}` });

  const stamp = new Date().toISOString().slice(0, 10);
  if (format === "csv") {
    return new Response(toCsv(rows), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="gitanalytica-${what}-${stamp}.csv"`,
      },
    });
  }
  return new Response(JSON.stringify({ exported_at: new Date().toISOString(), what, rows }, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="gitanalytica-${what}-${stamp}.json"`,
    },
  });
}
