import assert from "node:assert/strict";
import { test } from "node:test";
import { juntar, porHora, quadro, ranking, teto, variacao, type Colecao } from "../lib/numeros";
import { agrupar, dataValida, diasEntre, intervalo, lerPeriodo } from "../lib/periodo";

const H = "2026-12-31";
test("presets e comparação", () => {
  const p = lerPeriodo({}, -1, H);
  assert.deepEqual([p.de, p.ate, p.dias, p.cde, p.cate], ["2026-12-02", H, 30, "2026-11-02", "2026-12-01"]);
  assert.deepEqual([lerPeriodo({ p: "hoje" }, -1, H).cde, lerPeriodo({ p: "ontem" }, -1, H).de], ["2026-12-30", "2026-12-30"]);
  const m = lerPeriodo({ p: "mespassado" }, -1, "2026-03-15"); assert.deepEqual([m.de, m.ate], ["2026-02-01", "2026-02-28"]);
  const a = lerPeriodo({ p: "7", c: "ano" }, -1, H); assert.equal(new Date(a.de).getUTCDay(), new Date(a.cde!).getUTCDay());
  assert.equal(lerPeriodo({ c: "nao" }, -1, H).cde, null);
});
test("datas livres: trocadas, futuras, inválidas e longas demais", () => {
  const p = lerPeriodo({ p: "outro", de: "2027-05-01", ate: "2026-12-20" }, -1, H); assert.deepEqual([p.de, p.ate], ["2026-12-20", H]);
  assert.equal(lerPeriodo({ p: "outro", de: "2026-02-30", ate: H }, -1, H).dias, 30);
  assert.equal(dataValida("2026-02-30"), false);
  const l = lerPeriodo({ p: "outro", de: "2020-01-01", ate: H }, -1, H); assert.equal(l.dias, 365); assert.equal(l.cortado, true);
  assert.equal(lerPeriodo({ p: "<script>" }, -1, H).chave, "30");
});
test("o plano limita o histórico", () => { const p = lerPeriodo({ p: "365" }, 30, H); assert.equal(p.dias, 30); assert.equal(p.cortado, true); });
test("agrupa sem perder nada", () => {
  const d = diasEntre("2026-01-01", "2026-12-31"), v = d.map((_, i) => i % 5), s = v.reduce((a, b) => a + b, 0);
  for (const g of ["dia", "semana", "mes"] as const) assert.equal(agrupar(d, v, g).reduce((a, b) => a + b.n, 0), s);
  assert.equal(agrupar(d, v, "mes").length, 12);
  assert.equal(intervalo("2026-12-02", "2026-12-31"), "2 dez a 31 dez 2026");
});
const rep = (n: string, l: string | null = "TypeScript") => ({ nameWithOwner: n, primaryLanguage: l ? { name: l } : null });
const vazio = { totalCount: 0, nodes: [] };
const C: Colecao = {
  totalCommitContributions: 9, totalPullRequestContributions: 1, totalPullRequestReviewContributions: 0, totalIssueContributions: 0, totalRepositoryContributions: 0, restrictedContributionsCount: 2,
  contributionCalendar: { totalContributions: 12, weeks: [{ contributionDays: [{ date: "2026-12-30", contributionCount: 5 }, { date: "2026-12-31", contributionCount: 7 }] }] },
  commitContributionsByRepository: [{ repository: rep("a/x"), contributions: { totalCount: 5, nodes: [{ occurredAt: "2026-12-30T08:00:00Z", commitCount: 5 }] } }, { repository: rep("b/y", null), contributions: { totalCount: 4, nodes: [{ occurredAt: "2026-12-31T08:00:00Z", commitCount: 4 }] } }],
  pullRequestContributions: { totalCount: 1, nodes: [{ occurredAt: "2026-12-31T10:00:00Z", pullRequest: { merged: true, repository: rep("a/x") } }] },
  pullRequestReviewContributions: vazio, issueContributions: vazio, repositoryContributions: vazio,
};
test("quadro: totais oficiais e filtro por dono", () => {
  const q = quadro(C, "2026-12-30", H); assert.deepEqual([q.totais.total, q.totais.commit, q.totais.ativos, q.restritas], [12, 9, 2, 2]); assert.deepEqual(q.series.total, [5, 7]);
  const a = quadro(C, "2026-12-30", H, "a"); assert.deepEqual([a.totais.total, a.totais.commit, a.totais.pr, a.totais.ativos], [6, 5, 1, 1]);
  assert.deepEqual(ranking(q.itens, [], (i) => i.r, "commit").map((x) => [x.nome, x.n, x.antes]), [["a/x", 5, 0], ["b/y", 4, 0]]);
  assert.equal(ranking(q.itens, null, (i) => i.l).length, 1);
});
test("variação, teto e hora de Brasília", () => {
  assert.deepEqual([variacao(15, 10), variacao(5, 0), variacao(0, 4)], [50, null, -100]);
  assert.deepEqual([0, 3, 7, 11, 95, 130, 890].map(teto), [2, 4, 8, 20, 100, 200, 1000]);
  assert.equal(porHora(["2026-12-31T02:30:00Z"])[23], 1);
});
test("pedaços: junta as listas e mantém o total oficial", () => {
  const so = (d: string): Colecao => ({ ...C, commitContributionsByRepository: C.commitContributionsByRepository.filter((x) => x.contributions.nodes[0].occurredAt.startsWith(d)), pullRequestContributions: d.endsWith("31") ? C.pullRequestContributions : vazio });
  const j = juntar({ ...C, commitContributionsByRepository: [] }, [so("2026-12-30"), so(H)]);
  assert.deepEqual(quadro(j, "2026-12-30", H).totais, quadro(C, "2026-12-30", H).totais);
});
