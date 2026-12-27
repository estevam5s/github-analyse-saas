export type Secao = { h: string; p?: string[]; l?: string[] };
export type DocLegal = { slug: string; titulo: string; resumo: string; secoes: Secao[] };

/** Mudou o texto? Atualize as duas datas. */
export const LEGAL_DATA = '26 de dezembro de 2026';
export const LEGAL_ISO = '2026-12-26';
/** Endereço medido pelo Portal de Sistemas para o quadro do SLA. */
export const LEGAL_URL = 'https://gitanalytica.sysresearch.com.br';

/** Os textos descrevem o que o código faz hoje. Mudou cookie, login ou fornecedor, mude aqui também. */
export const LEGAL: DocLegal[] = [
  {
    slug: "termos",
    titulo: "Termos de Uso",
    resumo: "O que você pode e não pode fazer, e o que esperar do sistema.",
    secoes: [
      {
        h: "1. O que é",
        p: [
          "O GitAnalytica lê os repositórios do GitHub que você liga e mostra métricas, nota de qualidade, revisão de código com IA e varredura de falhas.",
          "É um projeto independente, sem vínculo com o GitHub."
        ]
      },
      {
        h: "2. Quem pode usar",
        p: [
          "As páginas públicas são abertas a todos. A conta é criada na própria tela de entrada, com e-mail, Google ou GitHub.",
          "Quem tem acesso responde pela própria senha e avisa se desconfiar de uso por outra pessoa."
        ]
      },
      {
        h: "3. O que não pode",
        p: [
          "Tentar entrar sem autorização, testar senhas, derrubar o serviço ou procurar falhas sem combinar antes. Se achou uma falha, avise pelo formulário de contato.",
          "Analisar repositório privado sem autorização do dono ou usar a varredura para atacar sistemas de outras pessoas.",
          "Copiar telas, textos ou marca para se passar pelo sistema."
        ]
      },
      {
        h: "4. Limites",
        p: [
          "Nota, revisão e varredura são indicações. Não substituem a revisão de uma pessoa nem um teste de segurança completo.",
          "O sistema é oferecido como está. O responsável responde por danos causados por dolo ou culpa e nos casos em que a lei não permite afastar a responsabilidade, inclusive o Código de Defesa do Consumidor quando ele se aplicar."
        ]
      },
      {
        h: "5. Preço",
        p: [
          "Os preços estão em [Planos](/#planos). O cadastro está fechado e as contas são abertas por convite. A conta nova usa o Pro por 7 dias, sem cartão.",
          "Quem contrata pela internet pode desistir em até 7 dias e receber o valor de volta (Código de Defesa do Consumidor, art. 49). Cancelar interrompe as cobranças seguintes, e o acesso segue até o fim do período pago."
        ]
      },
      {
        h: "6. Mudanças, lei e foro",
        p: [
          "Se estes termos mudarem, a data no topo da página muda junto.",
          "Vale a lei brasileira. O foro é o da comarca de Florianópolis, Santa Catarina, sem tirar do consumidor o direito de usar o foro da própria cidade."
        ]
      },
      {
        h: "7. Renovação, preço e aceite",
        p: [
          "A assinatura renova sozinha no fim de cada mês ou ano, pelo valor mostrado antes do pagamento, até você cancelar. O preço da tela é o total: não há taxa extra.",
          "Antes de pagar você marca que leu e aceita estes termos. Guardamos a data, o plano e a versão aceita. O pedido de reembolso dos 7 dias pode ser feito em Conta, Seus dados."
        ]
      },
      {
        h: "8. Menores de idade",
        p: [
          "As contas são para maiores de 18 anos. Quem tem de 16 a 17 anos só usa com autorização dos pais ou do responsável, e não criamos conta para menores de 16.",
          "O sistema não foi feito para crianças e não pede dados delas. Se souber de uma conta de criança, avise pelo [formulário de contato](https://www.estevamsouza.com.br/contact) e nós apagamos."
        ]
      }
    ]
  },
  {
    slug: "privacidade",
    titulo: "Política de Privacidade",
    resumo: "Quais dados são tratados, para quê e com quem.",
    secoes: [
      {
        h: "1. Quem é responsável",
        p: [
          "O sistema é feito e mantido por Estevam Souza, desenvolvedor, pessoa física, no Brasil. Fale por aqui: [formulário de contato](https://www.estevamsouza.com.br/contact). Ele é o controlador dos dados de visita, de contato, de conta e de cobrança.",
          "Para os dados que cada cliente guarda sobre outras pessoas (autores, commits, pull requests e trechos de código dos repositórios ligados), quem decide é o cliente (controlador), e Estevam Souza só trata os dados em nome dele (operador)."
        ]
      },
      {
        h: "2. Dados de quem visita o site",
        p: [
          "Base legal: legítimo interesse em manter o site seguro e responder quem escreve (LGPD, art. 7º, IX)."
        ],
        l: [
          "Conversa do chat: o que você escrever, os arquivos que mandar e o e-mail, se você deixar, para responder e retomar o assunto.",
          "Registro técnico do servidor: IP, horário e endereço pedido, para segurança e para resolver defeitos."
        ]
      },
      {
        h: "3. Dados de quem entra no sistema",
        l: [
          "Conta: nome, e-mail e senha (só o resumo, no serviço de login).",
          "GitHub: nome de usuário, foto e o código de acesso que você autoriza, para ler os repositórios.",
          "Uso: análises, revisões, varreduras e painéis compartilhados.",
          "Assinatura: plano, situação e identificação do pagamento na Stripe."
        ]
      },
      {
        h: "4. Inteligência artificial",
        p: [
          "Quando você pede revisão, documentação ou varredura com IA, o trecho de código ligado ao pedido vai a um modelo pelo OpenRouter. Não use em código que você não pode mostrar a terceiros."
        ]
      },
      {
        h: "5. Com quem os dados passam",
        p: [
          "Nada é vendido nem usado para anúncio de terceiros. Pode haver entrega por ordem judicial."
        ],
        l: [
          "Vercel, Estados Unidos: hospeda as páginas e as rotas do sistema e registra os pedidos recebidos.",
          "Supabase, Estados Unidos: banco de dados, arquivos e logins.",
          "Stripe, Estados Unidos e Irlanda: pagamento das assinaturas. O número do cartão é digitado na página dela e não passa por este sistema.",
          "Cloudflare, Estados Unidos: verificação contra robôs na tela de entrada (Turnstile).",
          "Google, Estados Unidos: entrada com a conta Google, para quem escolhe esse botão.",
          "GitHub, Estados Unidos: fonte dos repositórios que você liga e entrada com a conta GitHub, para quem escolhe esse botão.",
          "Telegram: entrega o código da segunda etapa do login do administrador.",
          "Upstash, Estados Unidos: contador que limita tentativas por IP, quando ligado.",
          "Provedor de e-mail: entrega os avisos da conta e as mensagens dos formulários.",
          "Contabo, empresa da Alemanha: servidor próprio onde fica o atendimento pelo chat do site (Chatwoot).",
          "OpenRouter, Estados Unidos: encaminha o pedido aos modelos de inteligência artificial, só quando você usa um recurso de IA."
        ]
      },
      {
        h: "6. Fora do Brasil",
        p: [
          "Parte desses fornecedores fica fora do Brasil, e a transferência segue os contratos de tratamento de dados que cada um oferece (LGPD, arts. 33 a 36)."
        ]
      },
      {
        h: "7. Por quanto tempo",
        p: [
          "Os prazos estão na [Política de Retenção e Descarte](/legal/retencao)."
        ]
      },
      {
        h: "8. Seus direitos",
        p: [
          "Você pode pedir confirmação, acesso, correção, cópia ou eliminação dos seus dados, e se opor ao tratamento, pelo [formulário de contato](https://www.estevamsouza.com.br/contact). A resposta sai em até 15 dias. Se não ficar satisfeito, procure a [ANPD](https://www.gov.br/anpd).",
          "Você também pode cortar o acesso ao GitHub a qualquer momento, em Settings, Applications, na sua conta de lá."
        ]
      },
      {
        h: "9. Baixar os seus dados e pedir a exclusão",
        p: [
          "Quem tem conta baixa uma cópia dos dados e pede a exclusão em Conta, Seus dados. O pedido fica registrado e a resposta sai em até 15 dias.",
          "Quem não tem conta pede pelo [formulário de contato](https://www.estevamsouza.com.br/contact)."
        ]
      },
      {
        h: "10. Treinamento de inteligência artificial",
        p: [
          "Não usamos o seu conteúdo para treinar modelos. A IA recebe só o trecho ligado ao que você pediu.",
          "O provedor do modelo segue as regras dele, que não controlamos: não coloque senha, documento nem dado de saúde no pedido."
        ]
      },
      {
        h: "11. E-mails",
        p: [
          "Mandamos só e-mails sobre a conta e o pagamento. Não mandamos propaganda. Se isso mudar, vamos pedir uma autorização separada, que você poderá retirar em qualquer mensagem."
        ]
      }
    ]
  },
  {
    slug: "cookies",
    titulo: "Política de Cookies",
    resumo: "O que fica guardado no seu navegador.",
    secoes: [
      {
        h: "1. Visitando o site",
        p: [
          "Visitar as páginas públicas não grava cookie de anúncio nem de medição."
        ],
        l: [
          "A resposta ao aviso de cookies fica guardada no navegador para o aviso não voltar.",
          "Código da conversa do chat, só se você abrir o chat."
        ]
      },
      {
        h: "2. Entrando no sistema",
        p: [
          "São dados necessários ou de preferência sua. Nenhum serve para publicidade."
        ],
        l: [
          "Sessão do login.",
          "Jeito de ver o menu lateral.",
          "Prova da segunda etapa do login do administrador."
        ]
      },
      {
        h: "3. De outras empresas",
        l: [
          "Stripe: grava os dela na página de pagamento.",
          "Cloudflare: a verificação contra robôs da tela de entrada pode gravar um cookie próprio.",
          "Google: só se você entrar com a conta Google."
        ]
      },
      {
        h: "4. Como apagar",
        p: [
          "Limpe os dados do site nas configurações do navegador. Quem estiver conectado precisará entrar de novo."
        ]
      }
    ]
  },
  {
    slug: "lgpd",
    titulo: "LGPD: como cumprimos",
    resumo: "Como a Lei Geral de Proteção de Dados é seguida na prática.",
    secoes: [
      {
        h: "1. Papéis",
        p: [
          "O sistema é feito e mantido por Estevam Souza, desenvolvedor, pessoa física, no Brasil. Fale por aqui: [formulário de contato](https://www.estevamsouza.com.br/contact). Ele é o controlador dos dados de visita, de contato, de conta e de cobrança.",
          "Para os dados que cada cliente guarda sobre outras pessoas (autores, commits, pull requests e trechos de código dos repositórios ligados), quem decide é o cliente (controlador), e Estevam Souza só trata os dados em nome dele (operador)."
        ]
      },
      {
        h: "2. Princípios na prática",
        l: [
          "Necessidade: só os repositórios que você autoriza são lidos.",
          "Finalidade: a IA recebe só o trecho ligado ao pedido.",
          "Transparência: estas páginas dizem o que é tratado e onde fica.",
          "Segurança: medidas descritas na [Política de Segurança da Informação](/legal/seguranca-informacao)."
        ]
      },
      {
        h: "3. Bases legais usadas",
        l: [
          "Execução do serviço: manter conectado quem tem acesso e guardar o que a pessoa lança.",
          "Legítimo interesse: segurança, combate a abuso e resposta a quem escreve.",
          "Execução do contrato e obrigação legal: cobrança da assinatura e documentos fiscais.",
          "Legítimo interesse do time dono do repositório: autoria de commits e revisões."
        ]
      },
      {
        h: "4. Fornecedores que tratam dados",
        l: [
          "Vercel, Estados Unidos: hospeda as páginas e as rotas do sistema e registra os pedidos recebidos.",
          "Supabase, Estados Unidos: banco de dados, arquivos e logins.",
          "Stripe, Estados Unidos e Irlanda: pagamento das assinaturas. O número do cartão é digitado na página dela e não passa por este sistema.",
          "Cloudflare, Estados Unidos: verificação contra robôs na tela de entrada (Turnstile).",
          "Google, Estados Unidos: entrada com a conta Google, para quem escolhe esse botão.",
          "GitHub, Estados Unidos: fonte dos repositórios que você liga e entrada com a conta GitHub, para quem escolhe esse botão.",
          "Telegram: entrega o código da segunda etapa do login do administrador.",
          "Upstash, Estados Unidos: contador que limita tentativas por IP, quando ligado.",
          "Provedor de e-mail: entrega os avisos da conta e as mensagens dos formulários.",
          "Contabo, empresa da Alemanha: servidor próprio onde fica o atendimento pelo chat do site (Chatwoot).",
          "OpenRouter, Estados Unidos: encaminha o pedido aos modelos de inteligência artificial, só quando você usa um recurso de IA."
        ]
      },
      {
        h: "5. Pedidos sobre dados pessoais",
        p: [
          "Estevam Souza recebe os pedidos pelo [formulário de contato](https://www.estevamsouza.com.br/contact). Diga qual sistema e qual pedido; não mande senha nem documento na primeira mensagem.",
          "A resposta sai em até 15 dias."
        ]
      },
      {
        h: "6. Incidente",
        p: [
          "Se um incidente puder causar risco ou dano relevante, a ANPD e as pessoas afetadas são avisadas em até 3 dias úteis, como pede a Resolução CD/ANPD nº 15/2024."
        ]
      }
    ]
  },
  {
    slug: "licenca",
    titulo: "Licença de Uso do Software",
    resumo: "O que a licença permite.",
    secoes: [
      {
        h: "1. De quem é",
        p: [
          "O código, as telas e a marca do GitAnalytica são de Estevam Souza, com todos os direitos reservados (Leis 9.609/1998 e 9.610/1998). O código não é aberto.",
          "GitHub é marca da GitHub, Inc."
        ]
      },
      {
        h: "2. O que quem tem acesso pode fazer",
        p: [
          "Usar o sistema para a finalidade dele, enquanto o acesso estiver liberado. A licença é pessoal, sem exclusividade e não pode ser repassada.",
          "Os dados lançados continuam sendo de quem os lançou."
        ]
      },
      {
        h: "3. O que não pode",
        p: [
          "Copiar, vender, alugar, publicar o código ou criar um produto derivado sem autorização por escrito. A engenharia reversa só é permitida nos casos previstos em lei."
        ]
      },
      {
        h: "4. Partes de terceiros",
        p: [
          "Bibliotecas de código aberto usadas no sistema continuam com as licenças delas."
        ]
      },
      {
        h: "5. Fim da licença",
        p: [
          "O acesso termina quando você encerra a conta ou quando estas regras são descumpridas."
        ]
      }
    ]
  },
  {
    slug: "dados",
    titulo: "Acordo de Tratamento de Dados (operador)",
    resumo: "Regras para tratar dados em nome de quem usa o GitAnalytica.",
    secoes: [
      {
        h: "1. Quando vale",
        p: [
          "Vale para os dados de outras pessoas que cada cliente guarda no sistema: autores, commits, pull requests e trechos de código dos repositórios ligados."
        ]
      },
      {
        h: "2. Papéis",
        p: [
          "O cliente é o controlador: decide quais dados entram e por quê. Estevam Souza é o operador: trata os dados só para prestar o serviço e seguindo as instruções recebidas (LGPD, art. 39)."
        ]
      },
      {
        h: "3. Obrigações do operador",
        l: [
          "Usar os dados só para a finalidade combinada.",
          "Manter sigilo e dar acesso só a quem precisa.",
          "Aplicar as medidas da [Política de Segurança da Informação](/legal/seguranca-informacao).",
          "Avisar o controlador em até 48 horas depois de confirmar um incidente com os dados dele.",
          "Ajudar o controlador a responder pedidos de titulares e da ANPD."
        ]
      },
      {
        h: "4. Suboperadores",
        p: [
          "Um fornecedor novo é informado nesta página antes de começar a tratar os dados."
        ],
        l: [
          "Vercel, Estados Unidos: hospeda as páginas e as rotas do sistema e registra os pedidos recebidos.",
          "Supabase, Estados Unidos: banco de dados, arquivos e logins.",
          "Stripe, Estados Unidos e Irlanda: pagamento das assinaturas. O número do cartão é digitado na página dela e não passa por este sistema.",
          "Cloudflare, Estados Unidos: verificação contra robôs na tela de entrada (Turnstile).",
          "Google, Estados Unidos: entrada com a conta Google, para quem escolhe esse botão.",
          "GitHub, Estados Unidos: fonte dos repositórios que você liga e entrada com a conta GitHub, para quem escolhe esse botão.",
          "Telegram: entrega o código da segunda etapa do login do administrador.",
          "Upstash, Estados Unidos: contador que limita tentativas por IP, quando ligado.",
          "Provedor de e-mail: entrega os avisos da conta e as mensagens dos formulários.",
          "Contabo, empresa da Alemanha: servidor próprio onde fica o atendimento pelo chat do site (Chatwoot).",
          "OpenRouter, Estados Unidos: encaminha o pedido aos modelos de inteligência artificial, só quando você usa um recurso de IA."
        ]
      },
      {
        h: "5. Obrigações do controlador",
        p: [
          "Ter base legal para os dados, informar as pessoas, manter a lista de acessos em dia e não lançar dado sensível que o sistema não peça."
        ]
      },
      {
        h: "6. Fim do serviço",
        p: [
          "Os dados são devolvidos ou apagados em até 30 dias depois do pedido, salvo o que a lei mandar guardar."
        ]
      }
    ]
  },
  {
    slug: "retencao",
    titulo: "Política de Retenção e Descarte de Dados",
    resumo: "Por quanto tempo cada dado fica e como é apagado.",
    secoes: [
      {
        h: "1. Prazos",
        l: [
          "Análises, revisões e a ligação com o GitHub: enquanto a conta existir ou até você desligar.",
          "Mensagens do chat: até serem apagadas pelo responsável ou a pedido.",
          "Contador de tentativas por IP: some sozinho quando o prazo dele acaba.",
          "Dados da assinatura: pelo prazo fiscal, na Stripe."
        ]
      },
      {
        h: "2. Como é apagado",
        p: [
          "O que tem prazo automático some sozinho. O resto é apagado do banco por você, pelo painel, ou pelo responsável, a seu pedido."
        ]
      },
      {
        h: "3. Cópias de segurança",
        p: [
          "Um dado apagado pode continuar em uma cópia de segurança até ela ser substituída. Se a cópia for restaurada, a exclusão é refeita."
        ]
      },
      {
        h: "4. Quando não apagamos na hora",
        p: [
          "Quando a lei manda guardar, como nos documentos fiscais, ou quando o dado é prova em uma disputa."
        ]
      },
      {
        h: "5. Como pedir",
        p: [
          "Pelo [formulário de contato](https://www.estevamsouza.com.br/contact), com resposta em até 15 dias."
        ]
      }
    ]
  },
  {
    slug: "sla",
    titulo: "Acordo de Nível de Serviço (SLA)",
    resumo: "A meta de disponibilidade, os números medidos e o atendimento.",
    secoes: [
      {
        h: "1. O que este acordo cobre",
        p: [
          "O endereço público do GitAnalytica e as telas que ele abre."
        ]
      },
      {
        h: "2. Meta e medição",
        p: [
          "A meta é ficar no ar 99,5% do tempo. Uma checagem externa abre o endereço a cada 5 minutos; se falhar, tenta até três vezes antes de contar como queda. O resultado dos últimos 30 dias aparece no quadro desta página.",
          "É uma meta, não uma garantia: não há crédito nem multa por parada."
        ]
      },
      {
        h: "3. Atendimento",
        p: [
          "Canal: [formulário de contato](https://www.estevamsouza.com.br/contact)."
        ],
        l: [
          "Falha de segurança ou suspeita de vazamento: tratada antes de tudo.",
          "Sistema fora do ar: correção no mesmo dia, sempre que possível.",
          "Defeito que não impede o uso e sugestão: sem prazo fixo."
        ]
      },
      {
        h: "4. Manutenção",
        p: [
          "Uma atualização troca a versão no ar sem parar o sistema na maior parte das vezes. Pode haver alguns segundos de falha, sem aviso."
        ]
      },
      {
        h: "5. Fora deste acordo",
        p: [
          "Internet de quem acessa e parada de fornecedores: Vercel, Supabase, Stripe, Cloudflare, Google, GitHub, Telegram, Upstash, provedor de e-mail, Contabo, OpenRouter."
        ]
      },
      {
        h: "6. Prazos contratados",
        p: [
          "Quem precisar de prazo garantido precisa de um contrato próprio, por escrito."
        ]
      }
    ]
  },
  {
    slug: "seguranca-informacao",
    titulo: "Política de Segurança da Informação",
    resumo: "Como o sistema e os dados são protegidos.",
    secoes: [
      {
        h: "1. Objetivo",
        p: [
          "Proteger a confidencialidade, a integridade e a disponibilidade das informações, com medidas proporcionais ao risco de cada dado."
        ]
      },
      {
        h: "2. Medidas em vigor",
        l: [
          "Cada conta só enxerga os próprios registros. A regra fica no banco de dados, não só na tela.",
          "O código de acesso do GitHub é usado só no servidor.",
          "Verificação contra robôs na tela de entrada.",
          "Limite de tentativas por endereço de internet nas rotas sensíveis.",
          "Segunda etapa por Telegram no login do administrador.",
          "Aviso de pagamento da Stripe aceito só com assinatura válida.",
          "HTTPS em todos os endereços, com HSTS, e política de conteúdo (CSP) que recusa origens desconhecidas."
        ]
      },
      {
        h: "3. Acesso",
        p: [
          "Cada pessoa tem só o acesso de que precisa.",
          "Chaves que dão acesso total ao banco ficam só no servidor, nunca no navegador."
        ]
      },
      {
        h: "4. Mudanças no sistema",
        p: [
          "O código fica em repositório com histórico, o que permite republicar a versão anterior se uma atualização falhar."
        ]
      },
      {
        h: "5. Incidentes",
        l: [
          "Conter: tirar o acesso e trocar as chaves afetadas.",
          "Investigar pelos registros disponíveis.",
          "Corrigir e registrar a causa.",
          "Avisar a ANPD e as pessoas afetadas quando houver risco ou dano relevante."
        ]
      },
      {
        h: "6. Achou uma falha?",
        p: [
          "Avise pelo [formulário de contato](https://www.estevamsouza.com.br/contact), sem publicar antes. Não acesse dados de outras pessoas nem derrube o serviço para provar."
        ]
      },
      {
        h: "7. Revisão",
        p: [
          "Esta política é revista uma vez por ano e depois de qualquer incidente relevante."
        ]
      }
    ]
  }
];

export const docLegal = (slug: string) => LEGAL.find((d) => d.slug === slug);
