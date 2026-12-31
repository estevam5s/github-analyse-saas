import type { GhEvento, RepoSummary } from "@/lib/github";

const DIA = 86_400_000;
export const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export type Dia = { data: string; n: number };

/** Sequência atual, maior sequência e melhor dia. O dia de hoje ainda vazio não quebra a sequência. */
export function sequencias(dias: Dia[]) {
  let maior = 0, corrente = 0, melhor: Dia | null = null, ativos = 0;
  for (const d of dias) {
    if (d.n > 0) { corrente++; ativos++; maior = Math.max(maior, corrente); if (!melhor || d.n > melhor.n) melhor = d; } else corrente = 0;
  }
  let atual = 0;
  for (let i = dias.length - 1; i >= 0; i--) { if (dias[i].n > 0) atual++; else if (i !== dias.length - 1) break; }
  return { atual, maior, melhor, ativos };
}

export const porDiaDaSemana = (dias: Dia[]) => dias.reduce((a, d) => { a[new Date(`${d.data}T12:00:00`).getDay()] += d.n; return a; }, Array(7).fill(0) as number[]);

/** Compara os últimos `janela` dias com os `janela` dias antes deles. */
export function comparar(dias: Dia[], janela: number) {
  const soma = (l: Dia[]) => l.reduce((a, d) => a + d.n, 0);
  const agora = soma(dias.slice(-janela)), antes = soma(dias.slice(-2 * janela, -janela));
  return { agora, antes, variacao: antes ? Math.round(((agora - antes) / antes) * 100) : null };
}

/** Texto de cada acontecimento do GitHub em português. Devolve nulo para o que não interessa. */
export function descrever(e: GhEvento): { oque: string; url: string; tipo: string } | null {
  const casa = `https://github.com/${e.repo.name}`, p = e.payload ?? {};
  switch (e.type) {
    case "PushEvent": { const n = p.distinct_size ?? p.size ?? p.commits?.length, ramo = String(p.ref ?? "").replace("refs/heads/", ""); return { tipo: "Envio", oque: `${n ? `${n} ${n === 1 ? "commit" : "commits"}` : "Envio"} em ${ramo || "um ramo"}`, url: p.head ? `${casa}/commit/${p.head}` : casa }; }
    case "PullRequestEvent": return { tipo: "Pull request", oque: `${({ opened: "Abriu", closed: p.pull_request?.merged ? "Mesclou" : "Fechou", reopened: "Reabriu", merged: "Mesclou" } as Record<string, string>)[p.action] ?? "Atualizou"} o PR #${p.number ?? p.pull_request?.number}${p.pull_request?.title ? `: ${p.pull_request.title}` : ""}`, url: `${casa}/pull/${p.number ?? p.pull_request?.number}` };
    case "PullRequestReviewEvent": return { tipo: "Revisão", oque: `Revisou o PR #${p.pull_request?.number}`, url: `${casa}/pull/${p.pull_request?.number}` };
    case "IssuesEvent": return { tipo: "Issue", oque: `${({ opened: "Abriu", closed: "Fechou", reopened: "Reabriu" } as Record<string, string>)[p.action] ?? "Atualizou"} a issue #${p.issue?.number}: ${p.issue?.title ?? ""}`, url: `${casa}/issues/${p.issue?.number}` };
    case "IssueCommentEvent": return { tipo: "Comentário", oque: `Comentou em #${p.issue?.number}`, url: p.comment?.html_url ?? casa };
    case "ReleaseEvent": return { tipo: "Versão", oque: `Publicou a versão ${p.release?.tag_name ?? ""}`, url: p.release?.html_url ?? casa };
    case "CreateEvent": return { tipo: "Criação", oque: p.ref_type === "repository" ? "Criou o repositório" : `Criou ${p.ref_type === "tag" ? "a etiqueta" : "o ramo"} ${p.ref ?? ""}`, url: casa };
    case "DeleteEvent": return { tipo: "Remoção", oque: `Apagou ${p.ref_type === "tag" ? "a etiqueta" : "o ramo"} ${p.ref ?? ""}`, url: casa };
    case "ForkEvent": return { tipo: "Fork", oque: "Fez um fork", url: casa };
    case "WatchEvent": return { tipo: "Estrela", oque: "Deu uma estrela", url: casa };
    default: return null;
  }
}

export const diasDesde = (iso: string) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / DIA));
export function haQuanto(iso: string) {
  const min = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (min < 60) return min < 2 ? "agora" : `há ${min} min`;
  if (min < 1440) return `há ${Math.round(min / 60)} h`;
  const d = Math.round(min / 1440);
  return d < 31 ? `há ${d} ${d === 1 ? "dia" : "dias"}` : d < 365 ? `há ${Math.round(d / 30.4)} ${Math.round(d / 30.4) === 1 ? "mês" : "meses"}` : `há ${(d / 365).toFixed(1).replace(".", ",")} anos`;
}

export type Cuidado = { peso: number; titulo: string; porque: string; repos: RepoSummary[] };
/** O que merece atenção, tirado só da lista de repositórios. */
export function cuidados(repos: RepoSummary[]): Cuidado[] {
  const vivos = repos.filter((r) => !r.archived && !r.fork);
  return [
    { peso: 3, titulo: "Issues e PRs acumulados", porque: "Dez ou mais abertos no mesmo repositório", repos: vivos.filter((r) => r.open_issues_count >= 10).sort((a, b) => b.open_issues_count - a.open_issues_count) },
    { peso: 2, titulo: "Públicos sem descrição", porque: "Quem chega pela busca não sabe o que é", repos: vivos.filter((r) => !r.private && !r.description) },
    { peso: 1, titulo: "Parados há mais de um ano", porque: "Arquivar evita que alguém dependa deles", repos: vivos.filter((r) => diasDesde(r.pushed_at) > 365) },
    { peso: 1, titulo: "Acima de 500 MB", porque: "Clonar fica lento e o Actions gasta mais", repos: vivos.filter((r) => r.size > 512_000).sort((a, b) => b.size - a.size) },
  ].filter((c) => c.repos.length).sort((a, b) => b.peso - a.peso);
}

export type Nota = { feito: boolean; texto: string; pontos: number };
/** Saúde do repositório, de 0 a 100, com cada ponto explicado. */
export function saude(r: RepoSummary & { license?: unknown; has_wiki?: boolean }, extra: { arquivos: Record<string, unknown> | null; falhas: number; execucoes: number; versoes: number }): { nota: number; itens: Nota[] } {
  const a = extra.arquivos ?? {};
  const itens: Nota[] = [
    { feito: !!a.readme, texto: "Tem README", pontos: 20 },
    { feito: !!r.description, texto: "Tem descrição", pontos: 10 },
    { feito: !!(r.license || a.license), texto: "Tem licença", pontos: 10 },
    { feito: !!a.contributing, texto: "Explica como contribuir", pontos: 5 },
    { feito: diasDesde(r.pushed_at) <= 90, texto: "Recebeu código nos últimos 90 dias", pontos: 20 },
    { feito: extra.execucoes > 0, texto: "Tem automação no Actions", pontos: 15 },
    { feito: extra.execucoes > 0 && extra.falhas / extra.execucoes <= 0.15, texto: "Até 15% das execuções falham", pontos: 10 },
    { feito: extra.versoes > 0, texto: "Publica versões", pontos: 10 },
  ];
  return { nota: itens.reduce((s, i) => s + (i.feito ? i.pontos : 0), 0), itens };
}
