/** Dados estruturados para buscadores: quem faz, o que é e onde fica. Só fatos, sem nota nem avaliação. */
const DADOS = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': 'https://gitanalytica.sysresearch.com.br/#site', url: 'https://gitanalytica.sysresearch.com.br', name: 'GitAnalytica', inLanguage: 'pt-BR', publisher: { '@id': 'https://gitanalytica.sysresearch.com.br/#autor' } },
    { '@type': 'Person', '@id': 'https://gitanalytica.sysresearch.com.br/#autor', name: 'Estevam Souza', url: 'https://www.estevamsouza.com.br' },
    { '@type': 'SoftwareApplication', name: 'GitAnalytica', url: 'https://gitanalytica.sysresearch.com.br', applicationCategory: 'DeveloperApplication', operatingSystem: 'Web', inLanguage: 'pt-BR', description: 'Métricas de engenharia, nota de qualidade e revisão com IA para repositórios do GitHub.', author: { '@id': 'https://gitanalytica.sysresearch.com.br/#autor' } },
  ],
};
export const DadosDoSite = () => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(DADOS).replace(/</g, '\\u003c') }} />;
