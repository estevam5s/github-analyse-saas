import { NextResponse } from "next/server";

import { AI } from "@/lib/openrouter";
import { createAdminClient, getAccessForUser, getUserFromRequest, logAudit } from "@/lib/saas";
import { getAiUsageThisMonth, getUserGitHub } from "@/lib/gh-server";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Varredura de vulnerabilidades (Pro+): GET histórico · POST roda uma varredura (consome 1 ação de IA). */
export async function GET(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.vuln_scan) return NextResponse.json({ error: "plan_required", feature: "vuln_scan", plan: access.plan_slug }, { status: 402 });
  const admin = createAdminClient();
  const { data } = await admin
    .from("vuln_scans")
    .select("id,repo_full_name,status,summary,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(30);
  return NextResponse.json({ scans: data ?? [] });
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const access = await getAccessForUser(user.id, user.email ?? null);
  if (!access.limits.vuln_scan) return NextResponse.json({ error: "plan_required", feature: "vuln_scan", plan: access.plan_slug }, { status: 402 });

  // cota de IA
  const limit = access.limits.ai_per_month;
  const used = await getAiUsageThisMonth(user.id);
  if (limit !== -1 && used >= limit) return NextResponse.json({ error: "ai_limit", used, limit }, { status: 402 });

  const body = await req.json().catch(() => ({}));
  const repoFull = String(body.repo || "");
  const [owner, name] = repoFull.split("/");
  if (!owner || !name) return NextResponse.json({ error: "invalid_repo" }, { status: 400 });

  const gh = await getUserGitHub(user.id);
  if (!gh) return NextResponse.json({ error: "github_not_connected" }, { status: 400 });

  // sinais: manifestos de dependências + readme
  const [pkg, requirements, readme] = await Promise.all([
    gh.client.fileContent(owner, name, "package.json"),
    gh.client.fileContent(owner, name, "requirements.txt"),
    gh.client.readme(owner, name),
  ]);
  const code = [
    pkg ? `--- package.json ---\n${pkg.slice(0, 6000)}` : "",
    requirements ? `--- requirements.txt ---\n${requirements.slice(0, 3000)}` : "",
    !pkg && !requirements && readme ? `--- README ---\n${readme.slice(0, 6000)}` : "",
  ].filter(Boolean).join("\n\n") || "(sem manifestos de dependências acessíveis)";

  let summary = "";
  let status = "done";
  try {
    summary = await AI.vulnScan({ filename: `${repoFull} (dependências)`, code });
  } catch {
    status = "failed";
    summary = "A análise de IA falhou. Tente novamente.";
  }

  const admin = createAdminClient();
  const period = new Date().toISOString().slice(0, 7);
  await admin.rpc("increment_ai_usage", { p_user: user.id, p_period: period });
  const { data } = await admin
    .from("vuln_scans")
    .insert({ user_id: user.id, repo_full_name: repoFull, status, summary: summary.slice(0, 20000) })
    .select("id,repo_full_name,status,summary,created_at")
    .single();
  await logAudit({ actor: user.email, actor_id: user.id, action: "security.scan", target: repoFull });

  return NextResponse.json({ ok: status === "done", scan: data, used: used + 1, limit });
}
