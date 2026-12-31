/**
 * Cliente GitHub por-usuário. Recebe um token (OAuth do Supabase ou PAT salvo
 * em github_connections) e expõe os dados usados nos Analytics e na Gestão.
 * Sem token, cai no GITHUB_TOKEN de fallback (apenas para demos públicas).
 */
import { CONSULTA, type Colecao } from "@/lib/numeros";

const BASE = process.env.GITHUB_API_BASE || "https://api.github.com";

export type RepoSummary = {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  fork: boolean;
  archived: boolean;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  watchers_count: number;
  size: number;
  default_branch: string;
  pushed_at: string;
  updated_at: string;
  created_at: string;
  owner: { login: string; avatar_url: string };
  topics?: string[];
};

export type Contribuicoes = {
  totalCommitContributions: number; totalPullRequestContributions: number; totalPullRequestReviewContributions: number; totalIssueContributions: number; restrictedContributionsCount: number;
  contributionCalendar: { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number }[] }[] };
};
export type GhEvento = { id: string; type: string; created_at: string; repo: { name: string }; payload: any };
export type GhIssue = { id: number; number: number; title: string; html_url: string; repository_url: string; created_at: string; updated_at: string; comments: number; draft?: boolean; user: { login: string }; labels: { name: string; color: string }[] };

export class GitHubClient {
  /** `marca` separa o que está guardado de cada pessoa, para o "Atualizar agora" limpar só o dela. */
  constructor(private token: string | null = process.env.GITHUB_TOKEN || null, private marca?: string) {}
  private guardar(revalidate: number) { return this.marca ? { revalidate, tags: [this.marca] } : { revalidate }; }

  get hasToken() {
    return !!this.token;
  }

  private headers(): HeadersInit {
    const h: Record<string, string> = { Accept: "application/vnd.github+json" };
    if (this.token) h.Authorization = `Bearer ${this.token}`;
    return h;
  }

  async get<T = any>(path: string, params?: Record<string, string>, revalidate = 300): Promise<T | null> {
    const u = new URL(path.startsWith("http") ? path : `${BASE}${path}`);
    if (params) Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
    try {
      const res = await fetch(u.toString(), { headers: this.headers(), next: this.guardar(revalidate) });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    }
  }

  async getAll<T = any>(path: string, params: Record<string, string> = {}, maxPages = 5): Promise<T[]> {
    const out: T[] = [];
    for (let page = 1; page <= maxPages; page++) {
      const data = await this.get<T[]>(path, { per_page: "100", page: String(page), ...params });
      if (!Array.isArray(data) || data.length === 0) break;
      out.push(...data);
      if (data.length < 100) break;
    }
    return out;
  }

  /** Verifica o token e devolve o perfil + escopos. */
  async verify() {
    const u = new URL(`${BASE}/user`);
    try {
      const res = await fetch(u.toString(), { headers: this.headers(), cache: "no-store" });
      if (!res.ok) return { ok: false as const, status: res.status };
      const user = await res.json();
      const scopes = (res.headers.get("x-oauth-scopes") || "").split(",").map((s) => s.trim()).filter(Boolean);
      const rateLimit = res.headers.get("x-ratelimit-remaining");
      return { ok: true as const, user, scopes, rateLimit };
    } catch {
      return { ok: false as const, status: 0 };
    }
  }

  profile() {
    return this.get("/user");
  }

  /** Cinco páginas de cada vez: quem tem centenas de repositórios não espera uma após a outra. */
  async listRepos(params: Record<string, string> = {}): Promise<RepoSummary[]> {
    const q = { visibility: "all", affiliation: "owner,collaborator,organization_member", sort: "pushed", per_page: "100", ...params };
    const saida: RepoSummary[] = [];
    for (let ini = 1; ini <= 16; ini += 5) {
      const lote = await Promise.all([0, 1, 2, 3, 4].map((i) => this.get<RepoSummary[]>("/user/repos", { ...q, page: String(ini + i) })));
      for (const l of lote) if (Array.isArray(l)) saida.push(...l);
      if (!Array.isArray(lote[4]) || lote[4].length < 100) break;
    }
    return [...new Map(saida.map((r) => [r.id, r])).values()];
  }
  contribuicoes(de: string, ate: string) {
    return this.graphql<{ viewer: { contributionsCollection: Colecao } }>(CONSULTA, { de: `${de}T00:00:00Z`, ate: `${ate}T23:59:59Z` }).then((d) => d?.viewer.contributionsCollection ?? null);
  }
  /** Horário de cada commit de um dia, no fuso de Brasília. A busca do GitHub cobre só o ramo principal. */
  async commitsDoDia(login: string, dia: string, dono = "") {
    const q = `author:${login} author-date:${dia}T00:00:00-03:00..${dia}T23:59:59-03:00${dono ? ` user:${dono}` : ""}`;
    const pag = (n: number) => this.get<{ total_count: number; items: { commit: { author: { date: string } } }[] }>("/search/commits", { q, per_page: "100", page: String(n) }, 120);
    const um = await pag(1); if (!um) return null;
    const resto = um.total_count > 100 ? await Promise.all([2, 3].filter((n) => um.total_count > (n - 1) * 100).map(pag)) : [];
    return { total: um.total_count, horas: [um, ...resto].flatMap((x) => x?.items ?? []).map((i) => i.commit.author.date) };
  }

  repo(owner: string, repo: string) {
    return this.get<RepoSummary>(`/repos/${owner}/${repo}`);
  }

  languages(owner: string, repo: string) {
    return this.get<Record<string, number>>(`/repos/${owner}/${repo}/languages`);
  }

  contributors(owner: string, repo: string) {
    return this.getAll(`/repos/${owner}/${repo}/contributors`, { per_page: "30" }, 1);
  }

  commits(owner: string, repo: string, params: Record<string, string> = {}) {
    return this.getAll(`/repos/${owner}/${repo}/commits`, params, 3);
  }

  pulls(owner: string, repo: string, state = "all") {
    return this.getAll(`/repos/${owner}/${repo}/pulls`, { state, sort: "updated", direction: "desc" }, 2);
  }

  issues(owner: string, repo: string, state = "all") {
    return this.getAll(`/repos/${owner}/${repo}/issues`, { state, sort: "updated", direction: "desc" }, 2);
  }

  releases(owner: string, repo: string) {
    return this.getAll(`/repos/${owner}/${repo}/releases`, { per_page: "30" }, 1);
  }

  branches(owner: string, repo: string) {
    return this.getAll(`/repos/${owner}/${repo}/branches`, { per_page: "100" }, 1);
  }

  workflowRuns(owner: string, repo: string) {
    return this.get(`/repos/${owner}/${repo}/actions/runs`, { per_page: "30" });
  }

  participationStats(owner: string, repo: string) {
    return this.get<{ all: number[]; owner: number[] }>(`/repos/${owner}/${repo}/stats/participation`);
  }

  async readme(owner: string, repo: string): Promise<string | null> {
    const d = await this.get<{ content?: string }>(`/repos/${owner}/${repo}/readme`);
    if (!d?.content) return null;
    try {
      return Buffer.from(d.content, "base64").toString("utf-8");
    } catch {
      return null;
    }
  }

  async fileContent(owner: string, repo: string, path: string): Promise<string | null> {
    const d = await this.get<{ content?: string; encoding?: string }>(`/repos/${owner}/${repo}/contents/${path}`);
    if (!d?.content) return null;
    try {
      return Buffer.from(d.content, "base64").toString("utf-8");
    } catch {
      return null;
    }
  }

  /* ── Detalhe do repositório ── */
  /** 52 semanas com os sete dias de cada uma. O GitHub calcula na hora e responde 202 na primeira vez. */
  async commitActivity(owner: string, repo: string) {
    for (let i = 0; i < 3; i++) {
      try {
        const r = await fetch(`${BASE}/repos/${owner}/${repo}/stats/commit_activity`, { headers: this.headers(), next: { revalidate: i ? 0 : 900 } });
        if (r.status === 200) { const d = await r.json(); if (Array.isArray(d)) return d as { days: number[]; total: number; week: number }[]; }
        if (r.status !== 202) return null;
      } catch { return null; }
      await new Promise((ok) => setTimeout(ok, 900));
    }
    return null;
  }
  community(owner: string, repo: string) {
    return this.get<{ health_percentage: number; files: Record<string, unknown> }>(`/repos/${owner}/${repo}/community/profile`);
  }
  traffic(owner: string, repo: string, tipo: "views" | "clones") {
    return this.get<{ count: number; uniques: number }>(`/repos/${owner}/${repo}/traffic/${tipo}`);
  }
  events(login: string) {
    return this.getAll<GhEvento>(`/users/${login}/events`, {}, 3);
  }
  search(q: string, porPagina = 50) {
    return this.get<{ total_count: number; items: GhIssue[] }>("/search/issues", { q, per_page: String(porPagina), sort: "updated" }, 120);
  }
  /** Calendário de contribuições e, por repositório, o que a lista comum não traz. */
  async graphql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T | null> {
    try {
      const r = await fetch(`${BASE}/graphql`, { method: "POST", headers: { ...this.headers(), "Content-Type": "application/json" } as Record<string, string>, body: JSON.stringify({ query, variables }), next: this.guardar(300) });
      if (!r.ok) return null;
      return ((await r.json()).data ?? null) as T | null;
    } catch { return null; }
  }
  calendario() {
    return this.graphql<{ viewer: { login: string; contributionsCollection: Contribuicoes } }>(`{viewer{login contributionsCollection{totalCommitContributions totalPullRequestContributions totalPullRequestReviewContributions totalIssueContributions restrictedContributionsCount contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`);
  }

  /* ── DORA / deploys ── */
  deployments(owner: string, repo: string) {
    return this.getAll(`/repos/${owner}/${repo}/deployments`, { per_page: "100" }, 1);
  }
  workflowRunsList(owner: string, repo: string, branch?: string) {
    return this.get<{ workflow_runs: any[] }>(`/repos/${owner}/${repo}/actions/runs`, {
      per_page: "100",
      ...(branch ? { branch } : {}),
    });
  }

  /* ── Pull Requests (escrita) ── */
  pullFiles(owner: string, repo: string, number: number) {
    return this.getAll<{ filename: string; status: string; additions: number; deletions: number; patch?: string }>(
      `/repos/${owner}/${repo}/pulls/${number}/files`,
      { per_page: "100" },
      2,
    );
  }
  async createReview(owner: string, repo: string, number: number, body: string, event = "COMMENT") {
    const res = await fetch(`${BASE}/repos/${owner}/${repo}/pulls/${number}/reviews`, {
      method: "POST",
      headers: { ...this.headers(), "Content-Type": "application/json" } as Record<string, string>,
      body: JSON.stringify({ body, event }),
    });
    return { ok: res.ok, status: res.status };
  }

  /* ── Webhooks (escrita) ── */
  async createWebhook(owner: string, repo: string, url: string, secret: string, events: string[]) {
    const res = await fetch(`${BASE}/repos/${owner}/${repo}/hooks`, {
      method: "POST",
      headers: { ...this.headers(), "Content-Type": "application/json" } as Record<string, string>,
      body: JSON.stringify({
        name: "web",
        active: true,
        events,
        config: { url, content_type: "json", secret, insecure_ssl: "0" },
      }),
    });
    const d = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, id: d.id as number | undefined, message: d.message as string | undefined };
  }
  async deleteWebhook(owner: string, repo: string, hookId: number) {
    const res = await fetch(`${BASE}/repos/${owner}/${repo}/hooks/${hookId}`, { method: "DELETE", headers: this.headers() });
    return { ok: res.ok || res.status === 404 };
  }
}

/* ───────────────── Agregações de Analytics (puras, testáveis) ───────────── */

export type RepoMetrics = {
  totalRepos: number;
  publicRepos: number;
  privateRepos: number;
  archived: number;
  forks: number;
  stars: number;
  forksCount: number;
  openIssues: number;
  languages: Record<string, number>;
  topLanguages: { name: string; bytes: number; pct: number }[];
  byStars: RepoSummary[];
  recentlyActive: RepoSummary[];
  staleRepos: RepoSummary[];
};

export function aggregateRepos(repos: RepoSummary[]): RepoMetrics {
  const langBytes: Record<string, number> = {};
  let stars = 0, forksCount = 0, openIssues = 0;
  for (const r of repos) {
    stars += r.stargazers_count || 0;
    forksCount += r.forks_count || 0;
    openIssues += r.open_issues_count || 0;
    if (r.language) langBytes[r.language] = (langBytes[r.language] || 0) + (r.size || 1);
  }
  const totalLang = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const topLanguages = Object.entries(langBytes)
    .map(([name, bytes]) => ({ name, bytes, pct: Math.round((bytes / totalLang) * 1000) / 10 }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 8);

  const now = Date.now();
  const staleMs = 1000 * 60 * 60 * 24 * 180;

  return {
    totalRepos: repos.length,
    publicRepos: repos.filter((r) => !r.private).length,
    privateRepos: repos.filter((r) => r.private).length,
    archived: repos.filter((r) => r.archived).length,
    forks: repos.filter((r) => r.fork).length,
    stars,
    forksCount,
    openIssues,
    languages: langBytes,
    topLanguages,
    byStars: [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 10),
    recentlyActive: [...repos]
      .sort((a, b) => new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime())
      .slice(0, 10),
    staleRepos: repos.filter((r) => !r.archived && now - new Date(r.pushed_at).getTime() > staleMs).slice(0, 10),
  };
}
