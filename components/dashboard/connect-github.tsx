"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Github, KeyRound, Loader2, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const NOVO_TOKEN = "https://github.com/settings/tokens/new?description=GitAnalytica&scopes=repo,read:org,read:user";
const O_QUE_ABRE = ["Todos os repositórios, inclusive os privados e os de organizações", "Commits, pull requests, issues e versões", "Resultado das suas automações no Actions"];

export function ConnectGitHub({ falhou }: { falhou?: boolean } = {}) {
  const router = useRouter();
  const [token, setToken] = React.useState("");
  const [busy, setBusy] = React.useState<"" | "conta" | "token">("");
  const [error, setError] = React.useState<string | null>(null);
  const [sit, setSit] = React.useState<{ estado: string; username: string | null } | null>(null);

  React.useEffect(() => { fetch("/api/gh/connect").then((r) => (r.ok ? r.json() : null)).then(setSit).catch(() => {}); }, []);

  async function connectPat(e: React.FormEvent) {
    e.preventDefault();
    setBusy("token"); setError(null);
    const d = await fetch("/api/gh/connect", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) }).then((r) => r.json()).catch(() => ({}));
    setBusy("");
    if (d.ok) { setToken(""); router.refresh(); }
    else setError(d.error === "invalid_token" ? "O GitHub recusou esse token. Confira se copiou inteiro e se ele não venceu." : d.error === "github_fora" ? "O GitHub não respondeu agora. Tente de novo em um minuto." : "Não deu para guardar a ligação. Tente de novo.");
  }

  const [cod, setCod] = React.useState<{ codigo: string; intervalo: number } | null>(null);
  const [copiado, setCopiado] = React.useState(false);
  const [erroConta, setErroConta] = React.useState<string | null>(null);

  async function pedirCodigo() {
    setBusy("conta"); setErroConta(null); setCopiado(false);
    const d = await fetch("/api/gh/codigo", { method: "POST" }).then((r) => r.json()).catch(() => ({}));
    setBusy("");
    if (d.codigo) setCod(d);
    else setErroConta(d.error === "muitas" ? "Muitos pedidos seguidos. Espere dez minutos." : "O GitHub não respondeu agora. Tente de novo em um minuto.");
  }

  async function copiarEAbrir() {
    try { await navigator.clipboard.writeText(cod!.codigo); setCopiado(true); } catch { /* sem permissão: o código está na tela */ }
  }

  // enquanto o código está na tela, pergunta ao servidor se o GitHub já autorizou
  React.useEffect(() => {
    if (!cod) return;
    let vivo = true, t: ReturnType<typeof setTimeout>, espera = cod.intervalo;
    const conferir = async () => {
      const d = await fetch("/api/gh/codigo", { method: "PUT" }).then((r) => r.json()).catch(() => ({ esperando: true }));
      if (!vivo) return;
      if (d.esperando) { espera = Math.max(espera, d.intervalo ?? 0); t = setTimeout(conferir, (espera + 1) * 1000); return; }
      setCod(null);
      if (d.ok) { setPronto(d.username); router.refresh(); }
      else setErroConta(d.error === "negado" ? "Você cancelou no GitHub. Peça outro código para tentar de novo." : d.error === "venceu" ? "O código venceu. Peça outro." : "O GitHub autorizou, mas não deu para guardar a ligação. Tente de novo.");
    };
    t = setTimeout(conferir, (espera + 1) * 1000);
    return () => { vivo = false; clearTimeout(t); };
  }, [cod, router]);
  const [pronto, setPronto] = React.useState<string | null>(null);

  const aviso = sit?.estado === "vencida" ? <>O GitHub não aceita mais o acesso guardado{sit.username ? <> de <b>@{sit.username}</b></> : null}. Ele venceu ou foi revogado, por isso os repositórios sumiram. Ligue de novo para eles voltarem.</> : sit?.estado === "fora" ? <>O GitHub não respondeu agora. A sua ligação continua guardada: atualize a página em um minuto.</> : null;

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {falhou && <p role="alert" className="rounded-[14px] bg-danger/10 px-4 py-3 text-[14px] text-ink lg:col-span-2">A ligação por aquele caminho não terminou. Use <b>Continuar com GitHub</b> aqui embaixo: agora ela é feita com um código.</p>}
      {aviso && <p role="status" className="flex items-start gap-3 rounded-[14px] bg-warning/10 px-5 py-4 text-[14px] text-ink lg:col-span-2"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" /><span>{aviso}</span></p>}
      <section className="sx-panel flex flex-col p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Github className="size-[18px]" />Ligar com a conta do GitHub</h2>
        <p className="mt-1 text-[14px] text-mute">Você digita um código no GitHub, autoriza, e esta página se atualiza sozinha.</p>
        <ul className="my-5 grid gap-2 text-[14px] text-charcoal">{O_QUE_ABRE.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" />{x}</li>)}</ul>
        {pronto ? <p role="status" className="mt-auto flex items-center gap-2 text-[14px] text-ink"><Loader2 className="size-4 animate-spin" />Ligado como @{pronto}. Buscando os repositórios.</p>
          : cod ? <div className="mt-auto grid gap-3">
            <p className="text-[13px] text-mute">Digite este código no GitHub</p>
            <output className="select-all rounded-[14px] bg-surface-soft py-4 text-center text-[28px] font-[680] tracking-[0.12em] tabular-nums text-ink">{cod.codigo}</output>
            <a href="https://github.com/login/device" target="_blank" rel="noopener noreferrer" onClick={copiarEAbrir} className="sx-chip forte h-11 w-full justify-center bg-ink">Copiar e abrir o GitHub<ExternalLink className="size-4" /></a>
            <p role="status" className="flex items-center gap-2 text-[13px] text-mute"><Loader2 className="size-3.5 animate-spin" />{copiado ? "Código copiado. " : ""}Esperando a sua autorização</p>
            <p className="text-[12.5px] text-mute">Para ver repositórios privados de uma organização, toque em Grant ao lado dela antes de Authorize.</p>
          </div>
          : <>{erroConta && <p role="alert" className="mb-3 mt-auto text-[13px] text-danger">{erroConta}</p>}<Button onClick={pedirCodigo} size="lg" className={erroConta ? "w-full" : "mt-auto w-full"} disabled={!!busy}>{busy === "conta" ? <Loader2 className="size-4 animate-spin" /> : <Github className="size-4" />} Continuar com GitHub</Button></>}
      </section>
      <section className="sx-panel flex flex-col p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink"><KeyRound className="size-[18px]" />Ligar com um token</h2>
        <p className="mt-1 text-[14px] text-mute">Serve quando o e-mail do GitHub é outro ou a organização bloqueia aplicativos.</p>
        <a href={NOVO_TOKEN} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-fit items-center gap-1.5 text-[14px] font-medium text-ink underline underline-offset-4">Criar o token no GitHub, já com as permissões<ExternalLink className="size-3.5" /></a>
        <form onSubmit={connectPat} className="mt-auto space-y-3 pt-5">
          <div className="space-y-1.5"><Label htmlFor="pat">Token pessoal</Label><Input id="pat" type="password" autoComplete="off" spellCheck={false} value={token} onChange={(e) => setToken(e.target.value)} placeholder="ghp_ ou github_pat_" /></div>
          {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}
          <Button type="submit" variant="secondary" size="lg" className="w-full" disabled={!!busy || !token.trim()}>{busy === "token" && <Loader2 className="size-4 animate-spin" />} Ligar com o token</Button>
        </form>
        <p className="mt-3 text-[12.5px] text-mute">O token fica cifrado no banco e só o servidor o usa. Para cancelar, revogue no GitHub ou desligue em Conta.</p>
      </section>
    </div>
  );
}
