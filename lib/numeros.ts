import { diasEntre, semanaDe } from "@/lib/periodo";

/** Contas do painel. Só funções puras: entram as contribuições do GitHub, saem os números das telas. */
export type Tipo = "commit" | "pr" | "revisao" | "issue" | "repo";
export const TIPOS: Record<Tipo, string> = { commit: "Commits", pr: "Pull requests abertos", revisao: "Revisões", issue: "Issues abertas", repo: "Repositórios criados" };
export type Item = { d: string; t: Tipo; r: string; o: string; l: string | null; n: number };

type No<T> = { totalCount: number; nodes: (T & { occurredAt: string })[] };
type Repo = { nameWithOwner: string; primaryLanguage: { name: string } | null };
export type Colecao = {
  totalCommitContributions: number; totalPullRequestContributions: number; totalPullRequestReviewContributions: number; totalIssueContributions: number; totalRepositoryContributions: number; restrictedContributionsCount: number;
  contributionCalendar: { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number }[] }[] };
  commitContributionsByRepository: { repository: Repo; contributions: No<{ commitCount: number }> }[];
  pullRequestContributions: No<{ pullRequest: { merged: boolean; repository: Repo } }>;
  pullRequestReviewContributions: No<{ pullRequest: { repository: Repo } }>;
  issueContributions: No<{ issue: { repository: Repo } }>;
  repositoryContributions: No<{ repository: Repo }>;
};
const R = "{nameWithOwner primaryLanguage{name}}";
export const CONSULTA = `query($de:DateTime!,$ate:DateTime!){viewer{contributionsCollection(from:$de,to:$ate){totalCommitContributions totalPullRequestContributions totalPullRequestReviewContributions totalIssueContributions totalRepositoryContributions restrictedContributionsCount contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}} commitContributionsByRepository(maxRepositories:100){repository${R} contributions(first:100){totalCount nodes{occurredAt commitCount}}} pullRequestContributions(first:100){totalCount nodes{occurredAt pullRequest{merged repository${R}}}} pullRequestReviewContributions(first:100){totalCount nodes{occurredAt pullRequest{repository${R}}}} issueContributions(first:100){totalCount nodes{occurredAt issue{repository${R}}}} repositoryContributions(first:100){totalCount nodes{occurredAt repository${R}}}}}}`;

const item = (t: Tipo, d: string, r: Repo, n = 1): Item => ({ d: d.slice(0, 10), t, r: r.nameWithOwner, o: r.nameWithOwner.split("/")[0], l: r.primaryLanguage?.name ?? null, n });
export function itensDe(c: Colecao): Item[] {
  return [
    ...c.commitContributionsByRepository.flatMap((x) => x.contributions.nodes.map((n) => item("commit", n.occurredAt, x.repository, n.commitCount))),
    ...c.pullRequestContributions.nodes.map((n) => item("pr", n.occurredAt, n.pullRequest.repository)),
    ...c.pullRequestReviewContributions.nodes.map((n) => item("revisao", n.occurredAt, n.pullRequest.repository)),
    ...c.issueContributions.nodes.map((n) => item("issue", n.occurredAt, n.issue.repository)),
    ...c.repositoryContributions.nodes.map((n) => item("repo", n.occurredAt, n.repository)),
  ];
}
/** O GitHub entrega no máximo 100 repositórios e 100 itens de cada tipo por consulta. */
export const parcial = (c: Colecao) => c.commitContributionsByRepository.length >= 100 || [c.pullRequestContributions, c.pullRequestReviewContributions, c.issueContributions, c.repositoryContributions].some((x) => x.totalCount > x.nodes.length);

/** Troca as listas cortadas pelas dos pedaços e mantém os totais oficiais do período inteiro. */
export function juntar(inteira: Colecao, pedacos: Colecao[]): Colecao {
  const lista = <K extends "pullRequestContributions" | "pullRequestReviewContributions" | "issueContributions" | "repositoryContributions">(k: K) => ({ totalCount: inteira[k].totalCount, nodes: pedacos.flatMap((p) => p[k].nodes as never[]) }) as Colecao[K];
  return { ...inteira, commitContributionsByRepository: pedacos.flatMap((p) => p.commitContributionsByRepository), pullRequestContributions: lista("pullRequestContributions"), pullRequestReviewContributions: lista("pullRequestReviewContributions"), issueContributions: lista("issueContributions"), repositoryContributions: lista("repositoryContributions") };
}

export type Medida = "total" | Tipo | "ativos";
export type Quadro = { dias: string[]; totais: Record<Medida, number>; series: Record<Medida, number[]>; itens: Item[]; restritas: number };

/** Sem filtro usa os totais oficiais; com um dono escolhido, soma só o que é dele. */
export function quadro(c: Colecao, de: string, ate: string, dono = ""): Quadro {
  const dias = diasEntre(de, ate), pos = new Map(dias.map((d, i) => [d, i]));
  const itens = itensDe(c).filter((i) => pos.has(i.d) && (!dono || i.o === dono));
  const zero = () => Array(dias.length).fill(0) as number[];
  const series: Quadro["series"] = { total: zero(), commit: zero(), pr: zero(), revisao: zero(), issue: zero(), repo: zero(), ativos: zero() };
  const vistos = dias.map(() => new Set<string>());
  for (const i of itens) { const p = pos.get(i.d)!; series[i.t][p] += i.n; vistos[p].add(i.r); if (dono) series.total[p] += i.n; }
  series.ativos = vistos.map((v) => v.size);
  if (!dono) for (const w of c.contributionCalendar.weeks) for (const d of w.contributionDays) { const p = pos.get(d.date); if (p !== undefined) series.total[p] = d.contributionCount; }
  const soma = (l: number[]) => l.reduce((a, b) => a + b, 0);
  const totais: Quadro["totais"] = {
    total: soma(series.total), ativos: new Set(itens.map((i) => i.r)).size,
    commit: dono ? soma(series.commit) : c.totalCommitContributions, pr: dono ? soma(series.pr) : c.totalPullRequestContributions, revisao: dono ? soma(series.revisao) : c.totalPullRequestReviewContributions,
    issue: dono ? soma(series.issue) : c.totalIssueContributions, repo: dono ? soma(series.repo) : c.totalRepositoryContributions,
  };
  return { dias, totais, series, itens, restritas: dono ? 0 : c.restrictedContributionsCount };
}

/** Variação em %. Sem base não existe porcentagem: devolve nulo. */
export const variacao = (agora: number, antes: number | null | undefined) => (antes ? Math.round(((agora - antes) / antes) * 100) : null);

export type Linha = { nome: string; n: number; antes: number | null };
export function ranking(agora: Item[], antes: Item[] | null, por: (i: Item) => string | null, tipo?: Tipo): Linha[] {
  const conta = (l: Item[]) => l.reduce((m, i) => { const k = por(i); return k && (!tipo || i.t === tipo) ? m.set(k, (m.get(k) ?? 0) + i.n) : m; }, new Map<string, number>());
  const b = antes && conta(antes);
  return [...conta(agora)].map(([nome, n]) => ({ nome, n, antes: b ? b.get(nome) ?? 0 : null })).sort((x, y) => y.n - x.n || x.nome.localeCompare(y.nome));
}
export const porSemana = (dias: string[], v: number[]) => dias.reduce((a, d, i) => { a[semanaDe(d)] += v[i]; return a; }, Array(7).fill(0) as number[]);

/** Topo "redondo" do eixo: 1, 2, 5, 10, 20, 50... sempre par nas metades quando dá. */
export function teto(max: number) {
  if (max <= 2) return 2;
  const p = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 5, 6, 8, 10].map((m) => m * p).find((x) => x >= max && Number.isInteger(x / 2)) ?? 10 * p;
}
/** Quanto do dia cada hora recebeu, em 24 casas no horário de Brasília. */
export function porHora(datas: string[]) {
  const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo" });
  return datas.reduce((a, d) => { a[Number(f.format(new Date(d)))]++; return a; }, Array(24).fill(0) as number[]);
}
