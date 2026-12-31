"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { botaoEntrada, CampoSenha, TelaEntrada, tituloEntrada } from "@/components/auth-experience";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export default function NovaSenha() {
  const router = useRouter();
  const supabase = React.useMemo(() => createSupabaseBrowser(), []);
  const [sessao, setSessao] = React.useState<boolean | null>(null);
  const [senha, setSenha] = React.useState("");
  const [erro, setErro] = React.useState("");
  const [ocupado, setOcupado] = React.useState(false);
  React.useEffect(() => { supabase.auth.getUser().then(({ data }) => setSessao(!!data.user)); }, [supabase]);

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setErro("");
    if (senha.length < 8) return setErro("Use 8 caracteres ou mais.");
    setOcupado(true);
    const { error } = await supabase.auth.updateUser({ password: senha });
    setOcupado(false);
    if (error) return setErro(/different|same/i.test(error.message) ? "Escolha uma senha diferente da atual." : "Não deu para trocar a senha. Peça um link novo.");
    router.push("/dashboard"); router.refresh();
  }

  return (
    <TelaEntrada titulo={<>Uma senha nova,<br />o mesmo painel</>}>
      <h1 className={tituloEntrada}>Troque a senha</h1>
      {sessao === false ? (
        <><p className="mt-3 text-base text-[#0E1116]/65">O link venceu ou já foi usado. Peça outro na tela de entrada.</p><Link href="/login" className={`${botaoEntrada} mt-8`}>Voltar para a entrada</Link></>
      ) : (
        <form onSubmit={salvar} className="mt-8 space-y-3">
          <CampoSenha rotulo="Senha nova" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" />
          {erro && <p role="alert" className="rounded-[10px] bg-[#C62828]/10 px-4 py-3 text-sm text-[#A61B1B]">{erro}</p>}
          <button type="submit" disabled={ocupado || !sessao} className={botaoEntrada}>{ocupado && <Loader2 className="size-5 animate-spin" />}Salvar a senha</button>
        </form>
      )}
    </TelaEntrada>
  );
}
