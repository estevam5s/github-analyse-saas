import type { Metadata } from 'next';
import { ListaLegal, AberturaLegal } from '@/components/legal/documentos';
import { Rodape } from "@/components/site/v2/secoes";
import { Topo } from "@/components/site/v2/topo";

const TITULO = 'Documentos legais', TEXTO = 'Termos, privacidade, cookies, segurança e SLA do GitAnalytica, em linguagem direta.';
export const metadata: Metadata = { title: TITULO, description: TEXTO, alternates: { canonical: '/legal' }, openGraph: { title: TITULO, description: TEXTO, url: '/legal', type: 'website', images: ['/og.png'] } };

export default function Pagina() {
  return <div className="lp-v2 min-h-screen"><Topo /><main id="conteudo" tabIndex={-1}><AberturaLegal titulo={TITULO} texto={TEXTO} /><ListaLegal /></main><Rodape /></div>;
}
