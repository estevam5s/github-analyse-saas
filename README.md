<div align="center">

<img src="brand/readme-banner.png" alt="GitAnalytica: analytics, gestão e IA para os seus repositórios do GitHub" width="100%" />

<br/><br/>

**Métricas DORA, score de qualidade, code review e varredura de vulnerabilidades com IA, lidos direto dos seus repositórios.**

[Site](https://github-analyse-saas.vercel.app) · [Criar conta](https://github-analyse-saas.vercel.app/login?mode=signup) · [Planos](https://github-analyse-saas.vercel.app/#planos) · [Identidade visual](brand/README.md)

<br/>

![Next.js](https://img.shields.io/badge/Next.js_14-0E1116?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_18-0E1116?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-0E1116?style=flat-square&logo=typescript&logoColor=3178C6)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-0E1116?style=flat-square&logo=tailwindcss&logoColor=06B6D4)
![Supabase](https://img.shields.io/badge/Supabase-0E1116?style=flat-square&logo=supabase&logoColor=3ECF8E)
![Stripe](https://img.shields.io/badge/Stripe-0E1116?style=flat-square&logo=stripe&logoColor=635BFF)
![Vercel](https://img.shields.io/badge/Vercel-0E1116?style=flat-square&logo=vercel&logoColor=white)

</div>

---

## Sumário

1. [O que é](#o-que-é)
2. [Para quem é](#para-quem-é)
3. [Funcionalidades](#funcionalidades)
4. [Planos](#planos)
5. [Arquitetura](#arquitetura)
6. [Rotas](#rotas)
7. [API pública v1](#api-pública-v1)
8. [Rodando localmente](#rodando-localmente)
9. [Variáveis de ambiente](#variáveis-de-ambiente)
10. [Publicação](#publicação)
11. [Segurança e privacidade](#segurança-e-privacidade)
12. [Identidade visual](#identidade-visual)
13. [Estrutura de pastas](#estrutura-de-pastas)
14. [Roadmap](#roadmap)
15. [Licença](#licença)

---

## O que é

O **GitAnalytica** conecta-se ao GitHub (OAuth ou token pessoal), lê o histórico dos repositórios e transforma commits, pull requests, releases e actions em indicadores de engenharia:

- **Entrega**: as quatro métricas DORA (frequência de deploy, lead time de mudanças, taxa de falha e tempo de recuperação).
- **Qualidade**: nota de A+ a D por repositório, com os pontos fortes e os riscos que puxam a nota.
- **Segurança**: varredura heurística baseada no OWASP Top 10, com severidade e correção sugerida.
- **IA no fluxo**: resumo de pull request, explicação de código, commits no padrão Conventional Commits, README e changelog gerados.

Tudo num painel único, com relatórios compartilháveis, exportação, webhooks, white label e uma API.

## Para quem é

| Perfil | O que ganha |
| --- | --- |
| Dev solo | Começa grátis com 3 repositórios e IA básica para entender o próprio código. |
| Times pequenos | DORA, code review por IA e varredura de vulnerabilidades em até 60 repositórios. |
| Gestão de engenharia | Visão por organização, relatórios e histórico longo para acompanhar evolução. |
| Consultorias | Relatórios white label para entregar análises aos clientes. |

## Funcionalidades

<table>
<tr><td width="50%" valign="top">

**Medir**
- Analytics de commits, PRs, releases, contributors e cadência (`/dashboard/analytics`)
- Métricas DORA (`/dashboard/dora`)
- Relatórios por período (`/dashboard/relatorios`)
- Auditoria de atividade (`/dashboard/auditoria`)

**Revisar**
- Score de qualidade (`/dashboard/qualidade`)
- Varredura de vulnerabilidades (`/dashboard/seguranca`)
- Code review e explicações por IA (`/dashboard/ia`)

</td><td width="50%" valign="top">

**Gerir**
- Repositórios, branches, issues e actions (`/dashboard/repositorios`)
- Organização e equipe (`/dashboard/organizacao`, `/dashboard/equipe`)
- Automações e webhooks (`/dashboard/automacoes`, `/dashboard/webhooks`)

**Compartilhar**
- Links públicos de relatório (`/share/[token]`)
- Exportação (`/dashboard/exportacao`)
- White label (`/dashboard/whitelabel`)
- API com chaves (`/dashboard/api`)

</td></tr>
</table>

## Planos

Preços em reais, mensal ou anual com 20% de desconto. Ao criar a conta, 7 dias no plano Pro sem cartão. Reembolso garantido em até 7 dias nos planos pagos. Nunca cobramos por GB.

| | Inicial | Starter | Pro | Team | Enterprise |
| --- | :---: | :---: | :---: | :---: | :---: |
| Mensal | R$ 0 | R$ 39 | R$ 99 | R$ 299 | R$ 799 |
| Anual | R$ 0 | R$ 374 | R$ 950 | R$ 2.870 | R$ 7.670 |
| Repositórios | 3 | 15 | 60 | 250 | ilimitados |
| Ações de IA por mês | 25 | 300 | 2.000 | 10.000 | ilimitadas |
| Code review por IA | | sim | sim | sim | sim |
| Varredura de vulnerabilidades | | | sim | sim | sim |

Os planos vivem na tabela `app_plans` do Supabase e são lidos pela página inicial; a análise de preços completa está em [`plano-preco.md`](plano-preco.md).

## Arquitetura

```mermaid
flowchart LR
  U[Navegador] -->|HTTPS| N[Next.js 14 na Vercel<br/>github-analyse-saas.vercel.app]
  N -->|Auth, Postgres, RLS| S[(Supabase)]
  N -->|REST e GraphQL| G[API do GitHub]
  N -->|Checkout, portal| P[Stripe]
  P -->|webhook assinado| N
  N -->|modelos de IA| O[OpenRouter]
  N -->|suporte| C[Chatwoot]
  N -->|rate limit| R[(Upstash Redis)]
```

- **Front e back no mesmo app**: App Router do Next.js, rotas de API em `app/api/*`.
- **Dados**: Supabase (Auth, Postgres com RLS por conta). A chave `service_role` só existe no servidor.
- **Cobrança**: Stripe com checkout, portal do cliente e webhook idempotente em `/api/saas/webhook`.
- **Suporte**: o chat do site conversa com o Chatwoot por uma ponte server-side (`/api/support`).

## Rotas

| Área | Caminhos |
| --- | --- |
| Público | `/`, `/login`, `/privacidade`, `/termos`, `/share/[token]` |
| Painel | `/dashboard` e as subrotas listadas em Funcionalidades, além de `/conta` e `/assinatura` |
| Admin | `/admin` (somente e-mails de administrador) |
| API interna | `/api/gh/*`, `/api/ai/*`, `/api/keys`, `/api/team`, `/api/share`, `/api/export`, `/api/whitelabel`, `/api/support` |
| Cobrança | `/api/saas/checkout`, `/api/saas/portal`, `/api/saas/subscription`, `/api/saas/plans`, `/api/saas/webhook` |

## API pública v1

Autenticação por chave criada em `/dashboard/api`, enviada no cabeçalho `Authorization: Bearer <chave>`.

```bash
# repositórios monitorados
curl -H "Authorization: Bearer $GITANALYTICA_KEY" https://github-analyse-saas.vercel.app/api/v1/repos

# métricas consolidadas
curl -H "Authorization: Bearer $GITANALYTICA_KEY" https://github-analyse-saas.vercel.app/api/v1/metrics
```

## Rodando localmente

Requisitos: Node.js 20 ou superior e um projeto Supabase.

```bash
npm install
cp .env.example .env.local   # preencha as variáveis abaixo
npm run dev                  # http://localhost:3001
```

| Script | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento na porta 3001 |
| `npm run build` | build de produção |
| `npm run start` | sobe o build na porta 3001 |
| `npm run lint` | lint |

## Variáveis de ambiente

Nunca versione valores reais. Os nomes usados em produção:

| Grupo | Variáveis |
| --- | --- |
| App | `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_SUPPORT_BRAND` |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PROJECT_REF` |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `TRIAL_DAYS`, `REFUND_DAYS` |
| GitHub | `GITHUB_API_BASE` (o token de cada usuário fica na conta dele) |
| IA | `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` |
| Proteção | `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` |
| Suporte | `CHATWOOT_URL`, `CHATWOOT_ACCOUNT_ID`, `CHATWOOT_INBOX_ID`, `CHATWOOT_TOKEN` |
| Admin | `ADMIN_EMAILS`, `NEXT_PUBLIC_ADMIN_EMAILS`, `ADMIN_API_KEY` |

## Publicação

O app roda na **Vercel** (projeto `github-analyse-saas`). A publicação é feita pela CLI a partir do commit:

```bash
vercel deploy --prod --yes
```

Depois de publicar, confira:

```bash
curl -sI https://github-analyse-saas.vercel.app/ | head -1                                              # 200
curl -s -o /dev/null -w '%{http_code}' https://github-analyse-saas.vercel.app/dashboard                  # 307 para o login
curl -s -o /dev/null -w '%{http_code}' -X POST https://github-analyse-saas.vercel.app/api/saas/webhook   # 400 sem assinatura
```

## Segurança e privacidade

- Isolamento por conta com RLS no Supabase; a `service_role` nunca vai para o navegador.
- Tokens do GitHub usados só no servidor e revogáveis a qualquer momento pelo usuário.
- Webhook da Stripe validado pela assinatura e processado de forma idempotente.
- Turnstile da Cloudflare no login e no cadastro, rate limit com Upstash Redis.
- Cabeçalhos de segurança (HSTS, CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy) em `next.config.mjs`.
- Relatório completo da última auditoria em [`SECURITY-REPORT.md`](SECURITY-REPORT.md).

## Identidade visual

<table>
<tr>
<td width="140" align="center"><img src="brand/web/icon-192.png" width="96" alt="Ícone do GitAnalytica" /></td>
<td>

**O símbolo é um nó de commit metade aceso, metade invertido dentro de uma placa**: metade código, metade métrica. É a mesma ideia do produto, que pega o que foi feito no repositório e mostra o que os números revelam.

Cores: tinta `#0E1116`, menta `#3DD6A3` e verde `#0F8A62` (texto e botões sobre fundo claro). Fonte: Inter, com JetBrains Mono para números e código.

</td>
</tr>
</table>

<p>
<img src="brand/logotipo-claro.png" alt="Logotipo horizontal sobre fundo claro" width="49%" />
<img src="brand/logotipo-escuro.png" alt="Logotipo horizontal sobre fundo escuro" width="49%" />
</p>

Arquivos-mestre, versões e regras de uso no [guia da marca](brand/README.md). No código, use o componente `components/brand/logo.tsx` (`LogoSimbolo` e `LogoIcone`) em vez de imagens soltas.

## Estrutura de pastas

```text
app/                 rotas (App Router): site, login, painel, admin e API
  dashboard/         telas do painel
  api/               rotas de servidor (GitHub, IA, cobrança, suporte, v1)
components/
  brand/logo.tsx     logo em SVG (símbolo e ícone)
  site/v2/           página inicial (topo, vitrine, seções, planos)
  shell/             estrutura do painel (barra lateral, topo)
lib/                 Supabase, Stripe, Turnstile, rate limit, utilitários
brand/               logo, ícones, banner do README e guia da marca
public/              favicon, ícones do app e imagem de compartilhamento
```

## Roadmap

- Conectores nativos para GitLab e Bitbucket
- Alertas quando uma métrica DORA piora
- Relatórios agendados por e-mail
- Comparativos por setor

## Licença

Projeto proprietário. Todos os direitos reservados. GitAnalytica não é afiliado ao GitHub; GitHub é marca da GitHub, Inc.
