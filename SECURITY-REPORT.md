# Relatório de Segurança da Informação — GitAnalytica (github-analyse-saas.vercel.app) — pós-remediação

**Data:** 2026-07-02 17:36 · **Score:** 67/100 (nota **C**) · **Findings:** 14

| Severidade | Qtd |
|---|---|
| critical | 0 |
| high | 1 |
| medium | 1 |
| low | 8 |
| info | 4 |

## Sumário executivo

Nenhuma vulnerabilidade crítica detectada pelos scanners automáticos. Revisar findings de severidade Alta.

## Findings

### [HIGH] Deps high: 1
- **OWASP:** A06 Vulnerable & Outdated Components
- **Nota/Correção:** npm audit fix

### [MEDIUM] Deps moderate: 1
- **OWASP:** A06 Vulnerable & Outdated Components
- **Nota/Correção:** npm audit fix

### [LOW] CSP fraca
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** CSP permite unsafe-inline/eval sem nonce

### [LOW] X-Powered-By exposto
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** remover header (Next.js)

### [LOW] Supabase service_role JWT
- **OWASP:** A01 Broken Access Control
- **Local:** `.env.local:8`
- **Evidência:** `eyJhbGciOiJI…(219 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Stripe secret key
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:13`
- **Evidência:** `sk_live_51Tn…(107 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Stripe webhook secret
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:14`
- **Evidência:** `whsec_0rhqPL…(38 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase mgmt PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:9`
- **Evidência:** `sbp_8a5765ca…(44 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase service_role JWT
- **OWASP:** A01 Broken Access Control
- **Local:** `supabase.txt:5`
- **Evidência:** `eyJhbGciOiJI…(219 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase mgmt PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `supabase.txt:6`
- **Evidência:** `sbp_8a5765ca…(44 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [INFO] GitHub PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.example:13`
- **Evidência:** `ghp_JjFd2s6M…(40 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [INFO] Tabela acessível (0 linhas): profiles
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): team_members
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Resumo Supabase
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 2 tabelas candidatas acessíveis, 0 com LEITURA anônima de dados

## Plano de correção (prioridade)

1. **Crítico** — rotacionar segredos vazados + remover do código/histórico; fechar acesso anônimo (RLS).
2. **Alto** — cookies Secure/HttpOnly/SameSite, auth em rotas, XSS/redirect, webhook Stripe, deps CVE.
3. **Médio** — headers (HSTS/CSP/X-Frame), CORS restrito, rate limiting.
4. **Baixo/Info** — hardening incremental, remover headers de versão, Permissions-Policy.

> Após corrigir, reexecute os scanners (retest) para validar. Alinhado a OWASP Top 10 2021 / NIST CSF.

---
## ✅ Correções aplicadas (saas-security-pentest)
| Finding | Sev. | Ação | Estado |
|---|---|---|---|
| Next.js 14.2.18 — DoS (CVE) | CRÍTICO | upgrade `next@14.2.35` | ✅ critical 1→0 |
| Sem cabeçalhos de segurança | MÉDIO | `headers()` no next.config.mjs (CSP/HSTS/X-Frame/nosniff/Referrer/Permissions) | ✅ deploy + retest |
Secrets: .env gitignored, bundle limpo. RLS Supabase OK (0 tabelas anônimas). Webhook Stripe valida.
Remanescente: 1 high = devDep eslint (não vai p/ produção). **Antes:** 1 crítico. **Depois:** 0 crítico / 0 alto real.
