import { createAdminClient } from "@/lib/saas";
import type { Plan } from "@/components/site/plan-cards";
import { Faixa, Trilhos } from "@/components/site/v2/base";
import { Topo } from "@/components/site/v2/topo";
import { Hero, Vitrine } from "@/components/site/v2/vitrine";
import { Planos } from "@/components/site/v2/planos";
import { Chamada, Numeros, Perguntas, Plataforma, Recursos, Rodape, SecaoIA, Seguranca } from "@/components/site/v2/secoes";

export const metadata = { alternates: { canonical: "/" } };

export const dynamic = "force-dynamic";

async function getPlans(): Promise<Plan[]> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("app_plans")
      .select("slug,name,description,price_month,price_year,features,highlighted,sort_order")
      .eq("active", true)
      .order("sort_order");
    return (data ?? []).map((p: any) => ({ ...p, features: Array.isArray(p.features) ? p.features : [] }));
  } catch {
    return [];
  }
}

export default async function LandingPage() {
  const plans = await getPlans();
  return (
    <div className="lp-v2 min-h-screen">
      <Topo />
      <main id="conteudo" tabIndex={-1}>
        <Trilhos>
          <Hero />
        </Trilhos>
        <Faixa />
        <Vitrine />
        <Trilhos className="border-t border-[#E6E8EB]">
          <Numeros />
          <Plataforma />
          <Recursos />
        </Trilhos>
        <SecaoIA />
        <Trilhos>
          <Seguranca />
          <Planos plans={plans} />
          <Perguntas />
        </Trilhos>
        <Chamada />
      </main>
      <Rodape />
    </div>
  );
}
