// Uso real do painel na prévia local (Supabase de mentira). PW=<pasta com playwright-core> node testes/painel.mjs [base]
import { createRequire } from "node:module";
const { chromium } = createRequire((process.env.PW ?? process.cwd()) + "/")("playwright-core");
const base = process.argv[2] ?? "http://localhost:9010", host = new URL(base).hostname.split(".")[0];
const sessao = "base64-" + Buffer.from(JSON.stringify({ access_token: ["{}", JSON.stringify({ sub: "1", exp: 4e9 }), "x"].map((x) => Buffer.from(x).toString("base64url")).join("."), refresh_token: "x", token_type: "bearer", expires_in: 9e8, expires_at: 4e9, user: { id: "1" } })).toString("base64url");
const b = await chromium.launch({ channel: "chrome" });
const abrir = async (larg = 1440, cookies = {}) => { const c = await b.newContext({ viewport: { width: larg, height: 900 }, locale: "pt-BR", hasTouch: larg < 700 }); await c.addCookies(Object.entries({ [`sb-${host}-auth-token`]: sessao, ...cookies }).map(([name, value]) => ({ name, value, url: base }))); await c.addInitScript(() => { sessionStorage.setItem("abertura", "1"); localStorage.setItem("ghanalyse-cookie-consent", "1"); }); const p = await c.newPage(); p.setDefaultTimeout(20000); p.erros = []; p.on("pageerror", (e) => p.erros.push(e.message)); return p; };
const ir = async (p, r) => { const x = await p.goto(base + r, { waitUntil: "load", timeout: 45000 }); await p.locator("h1").first().waitFor(); await p.waitForTimeout(700); return x; };
const ok = (c, m) => { if (!c) throw new Error(m); };
let falhas = 0; const quero = process.env.SO;
const caso = async (n, f) => { if (quero && !n.includes(quero)) return; try { await f(); console.log("ok", n); } catch (e) { falhas++; console.log("FALHA", n, String(e.message).split("\n")[0]); } };
const D = "/dashboard", ROTAS = [D, ...["repositorios", "pulls", "issues", "atividade", "analytics", "explorar", "ao-vivo", "dora", "relatorios", "ia", "qualidade", "seguranca", "automacoes", "webhooks", "api", "equipe", "organizacao", "compartilhados", "auditoria", "exportacao", "whitelabel", "repositorios/estevam5s/aft"].map((r) => `${D}/${r}`), "/conta", "/assinatura", "/admin", "/admin/marca", "/admin/feedback"];

const fila = [...ROTAS];
await Promise.all([1, 2, 3].map(async () => { for (let r; (r = fila.shift()); ) await caso(`abre ${r}`, async () => {
  const p = await abrir(); const x = await ir(p, r); ok(x.status() === 200, `código ${x.status()}`);
  for (const w of [1440, 375]) { await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(400); const m = await p.evaluate(() => ({ s: document.documentElement.scrollWidth - innerWidth, h: document.querySelectorAll("h1").length, t: /—|undefined|NaN|\[\+\]/.exec(document.querySelector("#conteudo")?.innerText ?? "")?.[0], v: /.{0,30}(—|undefined|NaN|\[\+\]).{0,20}/.exec(document.querySelector("#conteudo")?.innerText ?? "")?.[0] })); ok(m.s <= 0, `sobra ${m.s} em ${w}`); ok(m.h === 1, `h1 ${m.h}`); ok(!m.t, `texto ${m.t} perto de "${m.v}"`); }
  ok(!p.erros.length, p.erros[0]); await p.context().close();
}); }));

await Promise.all([
  caso("barra: recolhe, abre com o mouse e o conteúdo acompanha", async () => {
    const p = await abrir(); await ir(p, "/dashboard/webhooks"); const X = () => p.locator("#conteudo").evaluate((e) => Math.round(e.getBoundingClientRect().left));
    ok(await X() === 244, `fixa ${await X()}`); await p.getByRole("button", { name: "Recolher a barra" }).click(); await p.mouse.move(900, 500); await p.waitForTimeout(500); ok(await X() === 60, `solta ${await X()}`);
    await p.mouse.move(20, 300); await p.waitForTimeout(500); ok(await X() === 244, "não abriu com o mouse"); await p.mouse.move(900, 500); await p.waitForTimeout(500); ok(await X() === 60, "não fechou");
    await p.reload(); await p.waitForTimeout(500); ok(await X() === 60, "não guardou"); await p.mouse.move(20, 300); await p.getByRole("button", { name: "Fixar a barra" }).click(); await p.mouse.move(900, 500); await p.waitForTimeout(500); ok(await X() === 244, "não fixou");
  }),
  caso("visão geral: medida, período, dono e metas", async () => {
    const p = await abrir(); await ir(p, D);
    await p.getByTitle("Mostrar no gráfico").nth(1).click(); await p.getByRole("heading", { name: "Commits ao longo do tempo" }).waitFor();
    await p.getByRole("button", { name: "Metas por dia" }).click(); await p.getByLabel("Commits", { exact: true }).fill("50"); await p.getByRole("button", { name: "Guardar" }).click(); await p.getByText("meta 50").waitFor();
    await p.getByRole("button", { name: "Período", exact: true }).click(); await p.getByRole("button", { name: "Últimos 7 dias" }).click(); await p.waitForURL(/p=7/); await p.getByText(/em \d de 7 dias/).waitFor();
    await p.getByRole("button", { name: "Comparar com" }).click(); await p.getByRole("button", { name: "Sem comparação" }).click(); await p.waitForURL(/c=nao/); await p.getByText("sem base").first().waitFor();
    await p.getByRole("button", { name: "Dono dos repositórios" }).click(); await p.locator(".sx-menu").getByRole("button", { name: "estevam5s", exact: true }).click(); await p.waitForURL(/dono=estevam5s/);
  }),
  caso("gráfico: dica com o mouse e com as setas", async () => {
    const p = await abrir(); await ir(p, D); const g = p.locator("svg[role=img][tabindex]").first(), r = await g.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + 80); await p.locator(".pn-dica").waitFor(); await p.mouse.move(5, 5); await g.focus(); await p.keyboard.press("ArrowRight"); ok(/dez|nov|jan/.test(await p.locator(".pn-dica").innerText()), "sem data");
  }),
  caso("mais opções: CSV, esconder cartão e atualizar", async () => {
    const p = await abrir(); await ir(p, D); await p.getByRole("button", { name: "Mais opções" }).click(); const [d] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Baixar em CSV" }).click()]); ok(/gitanalytica-.*\.csv/.test(d.suggestedFilename()), d.suggestedFilename());
    await p.getByRole("button", { name: "Mais opções" }).click(); await p.getByLabel("Merece atenção").uncheck(); await p.keyboard.press("Escape"); ok(await p.getByRole("heading", { name: "Merece atenção" }).count() === 0, "cartão continua"); await p.reload(); await p.waitForTimeout(1500); ok(await p.getByRole("heading", { name: "Merece atenção" }).count() === 0, "não guardou");
    await p.getByRole("button", { name: "Mais opções" }).click(); const [r] = await Promise.all([p.waitForResponse(/painel\/atualizar/), p.getByRole("button", { name: "Atualizar agora" }).click()]); ok(r.ok(), `atualizar ${r.status()}`);
  }),
  caso("busca: atalho, tela e repositório", async () => {
    const p = await abrir(); await ir(p, "/dashboard/webhooks"); await p.keyboard.press("Meta+k"); const c = p.getByRole("dialog").getByRole("textbox"); await c.fill("exporta"); await p.keyboard.press("Enter"); await p.waitForURL(/exportacao/);
    await p.waitForTimeout(500); await p.keyboard.press("Meta+k"); await p.getByText(/procurar em \d+/).waitFor(); await c.fill("portal-sistemas"); await p.getByRole("option").first().waitFor(); await p.keyboard.press("Enter"); await p.waitForURL(/repositorios\/.*portal-sistemas/);
  }),
  caso("explorar: medir, agrupar, guardar e baixar", async () => {
    const p = await abrir(); await ir(p, "/dashboard/explorar"); await p.getByLabel("Repositório", { exact: true }).check(); await p.getByRole("heading", { name: "Commits por repositório" }).waitFor(); ok(await p.locator("tbody tr").count() > 50, "poucas linhas"); await p.getByLabel("Filtrar a tabela").fill("pytrack"); ok(await p.locator("tbody tr").count() < 20, "não filtrou");
    await p.getByRole("button", { name: "Guardar" }).click(); await p.getByLabel("Mês", { exact: true }).check(); await p.getByRole("button", { name: /^Commits por repositório/ }).click(); await p.getByRole("heading", { name: "Commits por repositório" }).waitFor();
    const [d] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Baixar CSV" }).click()]); ok(/csv$/.test(d.suggestedFilename()), "sem CSV");
  }),
  caso("ao vivo: números, acontecimentos e pausa", async () => { const p = await abrir(); await ir(p, "/dashboard/ao-vivo"); await p.getByText("Commits hoje").waitFor(); await p.getByRole("button", { name: "Pausar" }).click(); await p.getByRole("button", { name: "Continuar" }).waitFor(); }),
  caso("conta: tema escuro fica guardado, avisos e voltar ao site", async () => {
    const p = await abrir(); await ir(p, "/dashboard/webhooks"); await p.getByRole("button", { name: "estevam5s" }).click(); await p.getByRole("menuitemradio", { name: "Tema escuro" }).click(); await p.reload(); ok(await p.locator(".sx-app").getAttribute("data-tema") === "escuro", "tema não guardou");
    await p.waitForTimeout(600); await p.getByRole("button", { name: /^Avisos/ }).click(); await p.getByText("Esperando por você").waitFor(); await p.keyboard.press("Escape"); await p.getByRole("button", { name: "estevam5s" }).click(); await p.getByRole("menuitem", { name: "Voltar ao site" }).click(); await p.waitForURL((u) => u.pathname === "/");
  }),
  caso("celular: gaveta abre, navega e fecha", async () => { const p = await abrir(375); await ir(p, "/dashboard/webhooks"); await p.getByRole("button", { name: "Abrir menu" }).click(); await p.waitForTimeout(400); await p.getByRole("link", { name: "Exportação" }).click(); await p.waitForURL(/exportacao/); await p.waitForTimeout(500); ok(await p.locator(".sx-app").getAttribute("data-menu") === null, "gaveta ficou aberta"); }),
  caso("endereços estranhos não quebram", async () => { const p = await abrir(); for (const q of ["?p=outro&de=2026-13-99&ate=x", "?p=ontem&c=ano&dono=..%2F", "?dono=naoexiste123"]) { const r = await ir(p, D + q); ok(r.status() === 200 && !p.erros.length, `${q} ${r.status()} ${p.erros[0]}`); } }),
]);
await b.close(); console.log(falhas ? `${falhas} falhas` : "tudo certo"); process.exit(falhas ? 1 : 0);
