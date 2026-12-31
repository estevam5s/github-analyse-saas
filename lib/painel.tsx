import { ConnectGitHub } from "@/components/dashboard/connect-github";
import { PageTitle } from "@/components/dashboard/ui";
import { ligacaoGitHub } from "@/lib/gh-server";
import type { GitHubClient } from "@/lib/github";
import { createSupabaseServer } from "@/lib/supabase/server";

/** Começo comum das telas que leem o GitHub: devolve o cliente pronto ou a tela de ligar a conta. */
export async function comGitHub(titulo: string): Promise<{ tela: React.ReactNode } | { client: GitHubClient; login: string; scopes: string[]; userId: string; email: string | null }> {
  const { data: { user } } = await (await createSupabaseServer()).auth.getUser();
  const l = await ligacaoGitHub(user!.id);
  if (l.estado !== "ok") return { tela: <><PageTitle title={titulo} desc="Ligue o GitHub para ver esta tela." /><ConnectGitHub /></> };
  return { client: l.client, login: l.username ?? "", scopes: l.scopes, userId: user!.id, email: user!.email ?? null };
}
