import Link from "next/link";

import { RepoList } from "@/components/dashboard/repo-list";
import { Empty, PageTitle, Stat } from "@/components/dashboard/ui";
import { diasDesde } from "@/lib/atividade";
import { comGitHub } from "@/lib/painel";
import { fmtInt } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Repositórios" };

export default async function ReposPage() {
  const g = await comGitHub("Repositórios");
  if (!("client" in g)) return g.tela;
  const repos = await g.client.listRepos();
  const soPublicos = g.scopes.length > 0 && !g.scopes.includes("repo");
  return (
    <>
      <PageTitle title="Repositórios" desc={`Tudo o que @${g.login} alcança no GitHub: próprios, de organizações e como colaborador.`} />
      {soPublicos && <p role="status" className="mb-4 rounded-[14px] bg-warning/10 px-5 py-3 text-[14px] text-ink">A ligação não tem a permissão <b>repo</b>, então os privados não aparecem. <Link href="/conta" className="underline underline-offset-4">Ligar de novo em Conta</Link>.</p>}
      {repos.length === 0 ? <Empty title="O GitHub não devolveu nenhum repositório" hint="Se eles são de uma organização, ela precisa liberar o acesso do aplicativo ou do token." /> : (
        <>
          <div className="sx-stats mb-5 grid grid-cols-2 lg:grid-cols-4">
            <Stat label="Repositórios" value={fmtInt(repos.length)} sub={`${repos.filter((r) => r.private).length} privados`} />
            <Stat label="Com envio em 30 dias" value={fmtInt(repos.filter((r) => diasDesde(r.pushed_at) <= 30).length)} />
            <Stat label="Issues e PRs abertos" value={fmtInt(repos.reduce((a, r) => a + r.open_issues_count, 0))} />
            <Stat label="Donos" value={fmtInt(new Set(repos.map((r) => r.owner.login)).size)} sub="você, organizações e colegas" />
          </div>
          <RepoList repos={repos} />
        </>
      )}
    </>
  );
}
