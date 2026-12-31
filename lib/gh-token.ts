/** Só aceita o que tem cara de token do GitHub. Token de outro serviço nunca é guardado nem enviado para lá. */
export const tokenDoGitHubValido = (t: string | null | undefined): t is string =>
  !!t && /^(gh[oprsu]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|[0-9a-f]{40})$/.test(t);
