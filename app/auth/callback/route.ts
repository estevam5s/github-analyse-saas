import { cifrar } from "@/lib/cofre";
import { tokenDoGitHubValido } from "@/lib/gh-token";
import { GitHubClient } from "@/lib/github";
import { type NextRequest, NextResponse } from "next/server";

import { createSupabaseServer } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/saas";
import { destinoSeguro } from "@/lib/destino";
import { SIGNUP_ENABLED } from "@/lib/signup";

/**
 * Callback de OAuth (GitHub) e de links de e-mail (confirmação / recuperação).
 * Troca o `code` por sessão. Se houver provider_token do GitHub, salva a conexão.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = destinoSeguro(url.searchParams.get("next"), "/dashboard");
  const origin = url.origin;

  // O Supabase recusou criar a conta (cadastro desligado lá).
  if (/signup_disabled|signups not allowed/i.test(`${url.searchParams.get("error_code")} ${url.searchParams.get("error_description")}`)) return NextResponse.redirect(`${origin}/login?error=signup_disabled`);
  // quem já estava dentro e só ia ligar o GitHub volta para o painel com o motivo, e não para o login
  const voltar = (motivo: string) => NextResponse.redirect(next.startsWith("/dashboard") ? `${origin}/dashboard?github=${motivo}` : `${origin}/login?error=${motivo}`);
  if (!code) return voltar("missing_code");

  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return voltar("auth");

  // Cadastro fechado: a primeira entrada com Google ou GitHub cria a conta no Supabase. Se acabou de nascer, desfaz.
  const novo = data.user;
  if (!SIGNUP_ENABLED && novo && novo.app_metadata?.provider !== "email" && Date.now() - Date.parse(novo.created_at) < 120_000) {
    await supabase.auth.signOut();
    const { error: falha } = await createAdminClient().auth.admin.deleteUser(novo.id);
    if (falha) console.error("[auth/callback] conta nova não removida", falha.message);
    return NextResponse.redirect(`${origin}/login?error=signup_disabled`);
  }

  // Persiste a conexão GitHub quando o login foi via OAuth (provider_token disponível).
  let guardou = true;
  try {
    const providerToken = (data.session as any)?.provider_token as string | undefined;
    const user = data.user;
    // o token do Google também chega em provider_token: só o do GitHub é guardado
    if (tokenDoGitHubValido(providerToken)) guardou = false;
    const v = tokenDoGitHubValido(providerToken) ? await new GitHubClient(providerToken).verify() : null;
    if (providerToken && user && v?.ok) {
      const admin = createAdminClient();
      const ghUser: string | null = v.user?.login ?? null;
      const { error: falha } = await admin.from("github_connections").upsert(
        {
          user_id: user.id,
          github_username: ghUser,
          access_token: cifrar(providerToken),
          token_type: "oauth",
          scopes: v.scopes,
          avatar_url: v.user?.avatar_url ?? null,
          connected_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      guardou = !falha;
      if (falha) console.error("[auth/callback] ligação não guardada", falha.message);
      if (ghUser) await admin.from("profiles").update({ github_username: ghUser }).eq("id", user.id);
    }
  } catch (e) {
    console.error("[auth/callback] ligação não guardada", e instanceof Error ? e.message : "erro"); // não bloqueia o login
  }
  if (!guardou) return voltar("guardar");

  return NextResponse.redirect(`${origin}${next}`);
}
