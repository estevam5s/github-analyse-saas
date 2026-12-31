/** Datas do painel. Tudo em texto AAAA-MM-DD no horário de Brasília, para o dia nunca escorregar. */
export type Comparar = "anterior" | "ano" | "nao";
export type Periodo = { chave: string; de: string; ate: string; dias: number; comparar: Comparar; cde: string | null; cate: string | null; cortado: boolean };

export const PRESETS: [string, string][] = [["hoje", "Hoje"], ["ontem", "Ontem"], ["7", "Últimos 7 dias"], ["30", "Últimos 30 dias"], ["90", "Últimos 90 dias"], ["mes", "Este mês"], ["mespassado", "Mês passado"], ["ano", "Este ano"], ["365", "Últimos 365 dias"]];
export const COMPARACOES: [Comparar, string][] = [["anterior", "Período anterior"], ["ano", "Mesmo período do ano passado"], ["nao", "Sem comparação"]];

const DIA = 86_400_000;
const num = (d: string) => Date.parse(`${d}T00:00:00Z`);
export const somar = (d: string, n: number) => new Date(num(d) + n * DIA).toISOString().slice(0, 10);
export const distancia = (a: string, b: string) => Math.round((num(b) - num(a)) / DIA);
export const hojeSP = (agora = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);
export const dataValida = (d?: string | null): d is string => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(num(d)) && new Date(num(d)).toISOString().slice(0, 10) === d;
export const diasEntre = (de: string, ate: string) => Array.from({ length: Math.max(0, distancia(de, ate) + 1) }, (_, i) => somar(de, i));
export const semanaDe = (d: string) => new Date(num(d)).getUTCDay();

/** Lê o período do endereço. O GitHub só responde até um ano por consulta, e o plano limita o quanto se volta. */
export function lerPeriodo(q: Record<string, string | string[] | undefined>, historico = -1, hoje = hojeSP()): Periodo {
  const v = (k: string) => (Array.isArray(q[k]) ? q[k]![0] : (q[k] as string | undefined));
  let chave = v("p") ?? "30", de: string, ate = hoje;
  const [ano, mes] = hoje.split("-");
  if (chave === "outro" && dataValida(v("de")) && dataValida(v("ate"))) {
    de = v("de")!; ate = v("ate")!;
    if (de > ate) [de, ate] = [ate, de];
    if (ate > hoje) ate = hoje;
    if (de > ate) de = ate;
  } else if (chave === "hoje") de = hoje;
  else if (chave === "ontem") de = ate = somar(hoje, -1);
  else if (chave === "mes") de = `${ano}-${mes}-01`;
  else if (chave === "mespassado") { ate = somar(`${ano}-${mes}-01`, -1); de = `${ate.slice(0, 7)}-01`; }
  else if (chave === "ano") de = `${ano}-01-01`;
  else { if (!["7", "30", "90", "365"].includes(chave)) chave = "30"; de = somar(hoje, 1 - Number(chave)); }

  let cortado = false;
  if (distancia(de, ate) > 364) { de = somar(ate, -364); cortado = chave === "outro"; }
  if (historico !== -1 && distancia(de, hoje) >= historico) { de = somar(hoje, 1 - historico); if (ate < de) ate = de; cortado = true; }

  const c = v("c"), comparar: Comparar = c === "ano" || c === "nao" ? c : "anterior", dias = distancia(de, ate) + 1;
  const volta = comparar === "ano" ? 364 : dias; // 364 dias: o mesmo dia da semana, um ano antes
  return { chave, de, ate, dias, comparar, cde: comparar === "nao" ? null : somar(de, -volta), cate: comparar === "nao" ? null : somar(ate, -volta), cortado };
}

const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Date(num(d)).toLocaleDateString("pt-BR", { timeZone: "UTC", ...o }).replace(/\./g, "");
export const dataCurta = (d: string) => fmt(d, { day: "numeric", month: "short" }).replace(" de ", " ");
export const dataLonga = (d: string) => fmt(d, { day: "numeric", month: "short", year: "numeric" }).replace(/ de /g, " ");
export const intervalo = (de: string, ate: string) => (de === ate ? dataLonga(de) : de.slice(0, 4) === ate.slice(0, 4) ? `${dataCurta(de)} a ${dataLonga(ate)}` : `${dataLonga(de)} a ${dataLonga(ate)}`);

export type Grao = "dia" | "semana" | "mes";
export const graoDe = (dias: number): Grao => (dias <= 92 ? "dia" : "semana");
/** Junta valores diários em semanas (blocos de sete, contados do começo do período) ou meses. */
export function agrupar(dias: string[], valores: number[], grao: Grao): { rotulo: string; dica: string; n: number }[] {
  if (grao === "dia") return dias.map((d, i) => ({ rotulo: dataCurta(d), dica: dataLonga(d), n: valores[i] ?? 0 }));
  const blocos: { ini: string; fim: string; n: number }[] = [];
  dias.forEach((d, i) => {
    const novo = grao === "semana" ? i % 7 === 0 : !blocos.length || blocos.at(-1)!.ini.slice(0, 7) !== d.slice(0, 7);
    if (novo) blocos.push({ ini: d, fim: d, n: 0 });
    const b = blocos.at(-1)!; b.fim = d; b.n += valores[i] ?? 0;
  });
  return blocos.map((b) => ({ rotulo: grao === "mes" ? fmt(b.ini, { month: "short", year: "2-digit" }).replace(" de ", " ") : dataCurta(b.ini), dica: grao === "mes" ? fmt(b.ini, { month: "long", year: "numeric" }) : intervalo(b.ini, b.fim), n: b.n }));
}
