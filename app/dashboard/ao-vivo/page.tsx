import { PageTitle } from "@/components/dashboard/ui";
import { AoVivo } from "@/components/painel/ao-vivo";
import { comGitHub } from "@/lib/painel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ao vivo" };

export default async function Page() {
  const g = await comGitHub("Ao vivo");
  return "client" in g ? <AoVivo /> : <>{g.tela ?? <PageTitle title="Ao vivo" />}</>;
}
