import { cifrar } from "@/lib/cofre";
import { tokenDoGitHubValido } from "@/lib/gh-token";
import { GitHubClient } from "@/lib/github";
import { createAdminClient, logAudit } from "@/lib/saas";

/** Confere o acesso no GitHub e guarda, cifrado, na conta de quem está no painel. */
export async function guardarLigacao(user: { id: string; email?: string | null }, token: string, tipo: "pat" | "oauth") {
  if (!tokenDoGitHubValido(token)) return { erro: "invalid_token", status: 400 } as const;
  const v = await new GitHubClient(token).verify();
  if (!v.ok) return v.status === 401 ? ({ erro: "invalid_token", status: 400 } as const) : ({ erro: "github_fora", status: 502 } as const);
  const admin = createAdminClient();
  const { error } = await admin.from("github_connections").upsert(
    { user_id: user.id, github_username: v.user.login, access_token: cifrar(token), token_type: tipo, scopes: v.scopes ?? [], avatar_url: v.user.avatar_url, connected_at: new Date().toISOString() },
    { onConflict: "user_id" },
  );
  if (error) { console.error("[github] ligação não guardada", error.message); return { erro: "nao_gravou", status: 500 } as const; }
  await admin.from("profiles").update({ github_username: v.user.login }).eq("id", user.id);
  await logAudit({ actor: user.email, actor_id: user.id, action: "github.connect", target: v.user.login });
  return { ok: true, username: v.user.login as string, avatar_url: v.user.avatar_url as string, scopes: v.scopes } as const;
}
