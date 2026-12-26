import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocumentoLegal, AberturaLegal } from '@/components/legal/documentos';
import { LEGAL, docLegal } from '@/lib/legal';
import { Rodape } from "@/components/site/v2/secoes";
import { Topo } from "@/components/site/v2/topo";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => LEGAL.map((d) => ({ slug: d.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = docLegal((await params).slug);
  return d ? { title: d.titulo, description: d.resumo, alternates: { canonical: `/legal/${d.slug}` }, openGraph: { title: d.titulo, description: d.resumo, url: `/legal/${d.slug}`, type: 'article', images: ['/og.png'] } } : { title: 'Página não encontrada', robots: { index: false } };
}

export default async function Pagina({ params }: P) {
  const d = docLegal((await params).slug);
  if (!d) notFound();
  return <div className="lp-v2 min-h-screen"><Topo /><main id="conteudo" tabIndex={-1}><AberturaLegal titulo={d.titulo} texto={d.resumo} /><DocumentoLegal d={d} /></main><Rodape /></div>;
}
