import type { Metadata } from 'next';
import { PaginaNaoEncontrada } from '@/components/legal/documentos';
import { Rodape } from "@/components/site/v2/secoes";
import { Topo } from "@/components/site/v2/topo";

export const metadata: Metadata = { title: 'Página não encontrada', robots: { index: false, follow: true } };
const PAGINAS: [string, string, string][] = [
  ['/', 'Início', 'Números e revisão dos seus repositórios'],
  ['/#recursos', 'Recursos', 'Métricas, nota de qualidade e varredura'],
  ['/#planos', 'Planos', 'Do grátis ao time inteiro'],
  ['/#faq', 'Perguntas', 'Acesso ao GitHub, teste e reembolso'],
  ['/login', 'Entrar', 'Acesse o painel com a sua conta'],
];

export default function NaoEncontrada() {
  return <div className="lp-v2 min-h-screen"><Topo /><main id="conteudo" tabIndex={-1}><PaginaNaoEncontrada paginas={PAGINAS} /></main><Rodape /></div>;
}
