import { cache } from "react";

import { createAdminClient } from "@/lib/saas";
import { cifrado, cifrar, decifrar } from "@/lib/cofre";
import { GitHubClient } from "@/lib/github";
import { tokenDoGitHubValido } from "@/lib/gh-token";

export type Ligacao =
  | { estado: "sem" }
  | { estado: "vencida"; username: string | null }
  | { estado: "fora"; username: string | null }
  | { estado: "ok"; username: string | null; client: GitHubClient; scopes: string[] };

/** Recupera e decifra o token GitHub salvo (OAuth ou PAT). */
export async function tokenDoGitHub(userId: string): Promise<{ token: string; username: string | null } | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("github_connections")
    .select("access_token,github_username")
    .eq("user_id", userId)
    .maybeSingle();
  const token = decifrar(data?.access_token);
  if (!token) return null;
  // Até 30/12/2026 a entrada com Google gravava aqui o token do Google. Ele nunca serviu para o GitHub: sai do banco.
  if (!tokenDoGitHubValido(token)) {
    await admin.from("github_connections").delete().eq("user_id", userId);
    return null;
  }
  // Linha gravada antes da cifra: passa a ficar cifrada na primeira leitura.
  if (!cifrado(data!.access_token)) {
    await admin.from("github_connections").update({ access_token: cifrar(token) }).eq("user_id", userId);
  }
  return { token, username: data!.github_username ?? null };
}

/** Situação real da ligação: o GitHub é consultado, para token revogado não virar "zero repositórios". */
export const ligacaoGitHub = cache(async (userId: string): Promise<Ligacao> => {
  const t = await tokenDoGitHub(userId);
  if (!t) return { estado: "sem" };
  const client = new GitHubClient(t.token, `gh-${userId}`);
  const v = await client.verify();
  if (v.ok) return { estado: "ok", client, username: v.user?.login ?? t.username, scopes: v.scopes };
  return { estado: v.status === 401 ? "vencida" : "fora", username: t.username };
});

/** Cliente pronto, ou nulo quando não há ligação que funcione. */
export async function getUserGitHub(userId: string): Promise<{ client: GitHubClient; username: string | null } | null> {
  const l = await ligacaoGitHub(userId);
  return l.estado === "ok" ? { client: l.client, username: l.username } : null;
}

/** Uso de IA no período atual (yyyy-mm). */
export async function getAiUsageThisMonth(userId: string): Promise<number> {
  const admin = createAdminClient();
  const period = new Date().toISOString().slice(0, 7);
  const { data } = await admin
    .from("app_usage")
    .select("count")
    .eq("user_id", userId)
    .eq("kind", "ai")
    .eq("period", period)
    .maybeSingle();
  return data?.count ?? 0;
}
