/**
 * Cadastro de contas novas (fechado desde 27/12/2026).
 *
 * Para reabrir: NEXT_PUBLIC_SIGNUP_ENABLED=true na Vercel, publicar de novo e ligar
 * "Allow new users to sign up" no Supabase. Com o cadastro fechado, a conta é criada pelo dono.
 */
export const SIGNUP_ENABLED = process.env.NEXT_PUBLIC_SIGNUP_ENABLED === "true";
export const SIGNUP_DISABLED_MSG =
  "O cadastro está fechado. Se você já tem conta, entre com ela. Para pedir uma, escreva para contato@estevamsouza.com.br.";

export const pedirAcesso = (plano?: string, email?: string) =>
  `mailto:contato@estevamsouza.com.br?subject=${encodeURIComponent(plano ? `GitAnalytica: quero o plano ${plano}` : "GitAnalytica: quero uma conta")}${email ? `&body=${encodeURIComponent(`Meu e-mail para a conta: ${email}`)}` : ""}`;

/** Botão principal do site: cria a conta ou pede acesso, conforme o cadastro. */
export const COMECAR = SIGNUP_ENABLED ? { href: "/login?mode=signup", texto: "Criar conta" } : { href: pedirAcesso(), texto: "Pedir acesso" };
