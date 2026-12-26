import { createAdminClient } from "@/lib/saas";
import { cifrado, cifrar, decifrar } from "@/lib/cofre";
import { GitHubClient } from "@/lib/github";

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
  // Linha gravada antes da cifra: passa a ficar cifrada na primeira leitura.
  if (!cifrado(data!.access_token)) {
    await admin.from("github_connections").update({ access_token: cifrar(token) }).eq("user_id", userId);
  }
  return { token, username: data!.github_username ?? null };
}

/** O mesmo, já com o cliente do GitHub pronto. */
export async function getUserGitHub(userId: string): Promise<{ client: GitHubClient; username: string | null } | null> {
  const t = await tokenDoGitHub(userId);
  return t ? { client: new GitHubClient(t.token), username: t.username } : null;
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
