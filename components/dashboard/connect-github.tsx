"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Github, KeyRound, Loader2, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowser } from "@/lib/supabase/client";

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

  async function connectOAuth() {
    setBusy("conta"); setError(null);
    const supabase = createSupabaseBrowser();
    const options = { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(window.location.pathname)}`, scopes: "read:user user:email repo read:org" };
    // quem já entrou só acrescenta o GitHub à conta; sem isso, um e-mail diferente criaria outra conta
    const { data: ids } = await supabase.auth.getUserIdentities();
    if (!ids?.identities.some((i) => i.provider === "github")) {
      const { error: naoLigou } = await supabase.auth.linkIdentity({ provider: "github", options });
      if (!naoLigou) return;
    }
    const { error: falha } = await supabase.auth.signInWithOAuth({ provider: "github", options });
    if (falha) { setBusy(""); setError("Não deu para abrir o GitHub. Use o token."); }
  }

  const aviso = sit?.estado === "vencida" ? <>O GitHub não aceita mais o acesso guardado{sit.username ? <> de <b>@{sit.username}</b></> : null}. Ele venceu ou foi revogado, por isso os repositórios sumiram. Ligue de novo para eles voltarem.</> : sit?.estado === "fora" ? <>O GitHub não respondeu agora. A sua ligação continua guardada: atualize a página em um minuto.</> : null;

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {falhou && <p role="alert" className="rounded-[14px] bg-danger/10 px-4 py-3 text-[14px] text-ink lg:col-span-2">A autorização no GitHub não terminou. Tente de novo e, na tela do GitHub, toque no botão verde <b>Authorize</b>. Se repetir, use o token ao lado.</p>}
      {aviso && <p role="status" className="flex items-start gap-3 rounded-[14px] bg-warning/10 px-5 py-4 text-[14px] text-ink lg:col-span-2"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" /><span>{aviso}</span></p>}
      <section className="sx-panel flex flex-col p-6">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Github className="size-[18px]" />Ligar com a conta do GitHub</h2>
        <p className="mt-1 text-[14px] text-mute">Você autoriza no próprio GitHub e volta para cá.</p>
        <ul className="my-5 grid gap-2 text-[14px] text-charcoal">{O_QUE_ABRE.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" />{x}</li>)}</ul>
        <Button onClick={connectOAuth} size="lg" className="mt-auto w-full" disabled={!!busy}>{busy === "conta" ? <Loader2 className="size-4 animate-spin" /> : <Github className="size-4" />} Continuar com GitHub</Button>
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
