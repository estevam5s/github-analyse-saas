import type { GitHubClient } from "@/lib/github";
import { itensDe, juntar, parcial, porHora, quadro, type Colecao, type Quadro } from "@/lib/numeros";
import { distancia, somar, type Periodo } from "@/lib/periodo";

export type Dados = { agora: Quadro; antes: Quadro | null; donos: string[]; parcial: boolean; horas: { agora: number[]; antes: number[] | null; total: number } | null };

/** O GitHub corta em 100 repositórios por consulta. Quando corta, o período vira pedaços menores, lidos ao mesmo tempo. */
async function completa(c: GitHubClient, de: string, ate: string): Promise<{ col: Colecao; cortada: boolean } | null> {
  const col = await c.contribuicoes(de, ate);
  if (!col) return null;
  const dias = distancia(de, ate) + 1;
  if (!parcial(col) || dias === 1) return { col, cortada: parcial(col) };
  const n = Math.min(dias, dias > 45 ? 12 : 8), corte = (i: number) => Math.floor((i * dias) / n);
  const pedacos = await Promise.all(Array.from({ length: n }, (_, i) => c.contribuicoes(somar(de, corte(i)), somar(de, corte(i + 1) - 1))));
  const bons = pedacos.filter((x) => x !== null);
  return bons.length < n ? { col, cortada: true } : { col: juntar(col, bons), cortada: bons.some(parcial) };
}

/** Tudo o que a visão geral e o Explorar usam: período, comparação e, num dia só, o horário de cada commit. */
export async function buscarDados(c: GitHubClient, login: string, p: Periodo, dono: string): Promise<Dados | null> {
  const umDia = p.dias === 1;
  const [a, b, ha, hb] = await Promise.all([
    completa(c, p.de, p.ate), p.cde ? completa(c, p.cde, p.cate!) : null,
    umDia ? c.commitsDoDia(login, p.de, dono) : null, umDia && p.cde ? c.commitsDoDia(login, p.cde, dono) : null,
  ]);
  if (!a) return null;
  const donos = [...itensDe(a.col).reduce((m, i) => m.set(i.o, (m.get(i.o) ?? 0) + i.n), new Map<string, number>())].sort((x, y) => y[1] - x[1]).map(([d]) => d);
  return { agora: quadro(a.col, p.de, p.ate, dono), antes: b && p.cde ? quadro(b.col, p.cde, p.cate!, dono) : null, donos, parcial: a.cortada, horas: ha ? { agora: porHora(ha.horas), antes: hb ? porHora(hb.horas) : null, total: ha.total } : null };
}
export const donoValido = (d: unknown) => (typeof d === "string" && /^[A-Za-z0-9-]{1,39}$/.test(d) ? d : "");
