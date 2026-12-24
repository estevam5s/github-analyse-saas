-- ============================================================================
-- GitAnalytica — SQL de produção (Supabase / Postgres)
-- Analytics, Gestão e IA para GitHub. Idempotente, com RLS, índices,
-- constraints, triggers, views e seed. Rodar inteiro no SQL editor.
-- ============================================================================

create extension if not exists pgcrypto;

-- ─────────────────────────── util: updated_at ──────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ============================================================================
-- 1) SAAS CORE
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  github_username text,
  plan_slug text not null default 'free',
  trial_ends_at timestamptz,
  blocked boolean not null default false,
  role text not null default 'user',          -- user | admin
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_plans (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  price_month integer not null default 0,     -- centavos (BRL)
  price_year integer not null default 0,
  stripe_price_month text,
  stripe_price_year text,
  limits jsonb not null default '{}'::jsonb,
  features jsonb not null default '[]'::jsonb,
  highlighted boolean not null default false,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.app_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  plan_slug text not null default 'free',
  status text not null default 'inactive',    -- active|trialing|past_due|canceled|inactive
  stripe_customer_id text,
  stripe_subscription_id text,
  cycle text default 'month',                 -- month|year
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  refund_eligible_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_payment_events (
  id uuid primary key default gen_random_uuid(),
  event_id text unique not null,              -- idempotência (Stripe event.id)
  type text,
  user_id uuid,
  payload jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- metering de uso (IA por período yyyy-mm)
create table if not exists public.app_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'ai',
  period text not null,                       -- '2026-06'
  count integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, kind, period)
);

-- ============================================================================
-- 2) DOMÍNIO GITHUB
-- ============================================================================

create table if not exists public.github_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  github_username text,
  access_token text,                          -- PAT ou provider_token (server-only via RLS)
  token_type text default 'pat',              -- pat | oauth
  scopes text[] default '{}',
  avatar_url text,
  connected_at timestamptz not null default now(),
  last_sync timestamptz
);

create table if not exists public.repositories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  gh_id bigint not null,
  full_name text not null,
  name text not null,
  owner text not null,
  private boolean default false,
  fork boolean default false,
  archived boolean default false,
  language text,
  stars integer default 0,
  forks integer default 0,
  open_issues integer default 0,
  default_branch text default 'main',
  html_url text,
  description text,
  topics text[] default '{}',
  pushed_at timestamptz,
  tracked boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, gh_id)
);

create table if not exists public.repo_snapshots (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid not null references public.repositories(id) on delete cascade,
  captured_at timestamptz not null default now(),
  commits integer default 0,
  prs_open integer default 0,
  prs_merged integer default 0,
  issues_open integer default 0,
  contributors integer default 0,
  releases integer default 0,
  languages jsonb default '{}'::jsonb,
  metrics jsonb default '{}'::jsonb
);

create table if not exists public.ai_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repo_full_name text,
  kind text not null,                         -- review|readme|architecture|vuln|quality|overview|commit|chat
  status text not null default 'done',
  input jsonb default '{}'::jsonb,
  output text,
  tokens integer default 0,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 3) ADMIN / GESTÃO DO ECOSSISTEMA (admin.md)
-- ============================================================================

create table if not exists public.saas_products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  category text,
  domain text,
  status text default 'ativo',
  price_month integer default 0,
  price_year integer default 0,
  customers integer default 0,
  mrr integer default 0,
  arr integer default 0,
  churn numeric default 0,
  conversion numeric default 0,
  arpu integer default 0,
  ltv integer default 0,
  costs integer default 0,
  profit integer default 0,
  sort_order integer default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.saas_promotions (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  description text,
  kind text default 'percent',                -- percent | fixed
  value numeric default 0,
  stripe_coupon text,
  active boolean default true,
  max_redemptions integer,
  redemptions integer default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.saas_audit_logs (
  id bigserial primary key,
  actor text,
  actor_id uuid,
  level text default 'info',                  -- info|warn|error|security
  action text not null,
  target text,
  detail jsonb default '{}'::jsonb,
  ip text,
  created_at timestamptz not null default now()
);

create table if not exists public.saas_service_status (
  id uuid primary key default gen_random_uuid(),
  service text unique not null,
  status text default 'operational',          -- operational|degraded|down
  latency_ms integer default 0,
  uptime numeric default 100,
  checked_at timestamptz not null default now()
);

create table if not exists public.saas_seo_settings (
  id integer primary key default 1,
  meta_title text,
  meta_description text,
  og_image text,
  twitter_handle text,
  canonical text,
  robots text default 'index,follow',
  ga_id text,
  gtm_id text,
  gsc_verification text,
  updated_at timestamptz not null default now(),
  constraint seo_singleton check (id = 1)
);

create table if not exists public.saas_backups (
  id uuid primary key default gen_random_uuid(),
  kind text default 'manual',                 -- manual | auto
  size_bytes bigint default 0,
  tables_count integer default 0,
  status text default 'done',
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.saas_api_keys (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  prefix text not null,
  key_hash text not null,
  scopes text[] default '{read}',
  last_used timestamptz,
  active boolean default true,
  created_at timestamptz not null default now()
);

create table if not exists public.saas_visitors (
  id bigserial primary key,
  path text,
  country text,
  city text,
  device text,
  browser text,
  os text,
  referrer text,
  ip text,
  created_at timestamptz not null default now()
);

create table if not exists public.saas_feature_flags (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  enabled boolean default false,
  description text,
  rollout integer default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.saas_support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  email text,
  subject text,
  message text,
  status text default 'open',                 -- open|pending|closed
  priority text default 'normal',
  created_at timestamptz not null default now()
);

create table if not exists public.saas_finance_entries (
  id uuid primary key default gen_random_uuid(),
  product_slug text,
  type text not null,                         -- receita|despesa|investimento
  category text,
  description text,
  amount integer not null default 0,          -- centavos
  date date not null default current_date,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 4) ÍNDICES
-- ============================================================================
create index if not exists idx_subs_user on public.app_subscriptions(user_id);
create index if not exists idx_subs_status on public.app_subscriptions(status);
create index if not exists idx_usage_user_period on public.app_usage(user_id, period);
create index if not exists idx_repos_user on public.repositories(user_id);
create index if not exists idx_repos_pushed on public.repositories(pushed_at desc);
create index if not exists idx_snap_repo on public.repo_snapshots(repository_id, captured_at desc);
create index if not exists idx_ai_user on public.ai_jobs(user_id, created_at desc);
create index if not exists idx_audit_created on public.saas_audit_logs(created_at desc);
create index if not exists idx_audit_level on public.saas_audit_logs(level);
create index if not exists idx_visitors_created on public.saas_visitors(created_at desc);
create index if not exists idx_visitors_country on public.saas_visitors(country);

-- ============================================================================
-- 5) TRIGGERS
-- ============================================================================
drop trigger if exists trg_touch_profiles on public.profiles;
create trigger trg_touch_profiles before update on public.profiles
  for each row execute function public.touch_updated_at();
drop trigger if exists trg_touch_subs on public.app_subscriptions;
create trigger trg_touch_subs before update on public.app_subscriptions
  for each row execute function public.touch_updated_at();
drop trigger if exists trg_touch_repos on public.repositories;
create trigger trg_touch_repos before update on public.repositories
  for each row execute function public.touch_updated_at();

-- novo usuário → profile (trial 7 dias, plano free) + subscription inativa
create or replace function public.handle_new_user_gha()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  is_admin boolean := lower(coalesce(new.email,'')) = lower('contato@estevamsouza.com.br');
begin
  insert into public.profiles (id, email, full_name, avatar_url, plan_slug, trial_ends_at, role, source)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url',
    case when is_admin then 'enterprise' else 'free' end,
    case when is_admin then null else now() + interval '7 days' end,
    case when is_admin then 'admin' else 'user' end,
    coalesce(new.raw_app_meta_data->>'provider','email')
  )
  on conflict (id) do nothing;

  insert into public.app_subscriptions (user_id, plan_slug, status)
  values (new.id, case when is_admin then 'enterprise' else 'free' end, case when is_admin then 'active' else 'inactive' end)
  on conflict (user_id) do nothing;

  return new;
end $$;

drop trigger if exists on_auth_user_created_gha on auth.users;
create trigger on_auth_user_created_gha after insert on auth.users
  for each row execute function public.handle_new_user_gha();

-- incremento atômico de uso de IA
create or replace function public.increment_ai_usage(p_user uuid, p_period text)
returns integer language plpgsql security definer set search_path = public as $$
declare v integer;
begin
  insert into public.app_usage (user_id, kind, period, count)
  values (p_user, 'ai', p_period, 1)
  on conflict (user_id, kind, period)
  do update set count = public.app_usage.count + 1, updated_at = now()
  returning count into v;
  return v;
end $$;

-- ============================================================================
-- 6) RLS
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.app_plans enable row level security;
alter table public.app_subscriptions enable row level security;
alter table public.app_usage enable row level security;
alter table public.github_connections enable row level security;
alter table public.repositories enable row level security;
alter table public.repo_snapshots enable row level security;
alter table public.ai_jobs enable row level security;
-- tabelas saas_* ficam sem policy (apenas service_role acessa)
alter table public.saas_products enable row level security;
alter table public.saas_promotions enable row level security;
alter table public.saas_audit_logs enable row level security;
alter table public.saas_service_status enable row level security;
alter table public.saas_seo_settings enable row level security;
alter table public.saas_backups enable row level security;
alter table public.saas_api_keys enable row level security;
alter table public.saas_visitors enable row level security;
alter table public.saas_feature_flags enable row level security;
alter table public.saas_support_tickets enable row level security;
alter table public.saas_finance_entries enable row level security;
alter table public.app_payment_events enable row level security;

-- planos: leitura pública
drop policy if exists plans_read on public.app_plans;
create policy plans_read on public.app_plans for select using (active = true);

-- profile próprio
drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles for select using (auth.uid() = id);
drop policy if exists profiles_self_upd on public.profiles;
create policy profiles_self_upd on public.profiles for update using (auth.uid() = id);

drop policy if exists subs_self on public.app_subscriptions;
create policy subs_self on public.app_subscriptions for select using (auth.uid() = user_id);

drop policy if exists usage_self on public.app_usage;
create policy usage_self on public.app_usage for select using (auth.uid() = user_id);

drop policy if exists conn_self on public.github_connections;
create policy conn_self on public.github_connections for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists repos_self on public.repositories;
create policy repos_self on public.repositories for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists snap_self on public.repo_snapshots;
create policy snap_self on public.repo_snapshots for select
  using (exists (select 1 from public.repositories r where r.id = repository_id and r.user_id = auth.uid()));

drop policy if exists ai_self on public.ai_jobs;
create policy ai_self on public.ai_jobs for select using (auth.uid() = user_id);

-- ============================================================================
-- 7) VIEW de overview admin
-- ============================================================================
create or replace view public.admin_overview as
select
  (select count(*) from public.profiles) as total_users,
  (select count(*) from public.profiles where trial_ends_at > now()) as trial_users,
  (select count(*) from public.app_subscriptions where status in ('active','trialing') and plan_slug <> 'free') as paying_users,
  (select count(*) from public.app_subscriptions where status = 'canceled') as canceled_users,
  (select count(*) from public.repositories) as total_repos,
  (select count(*) from public.ai_jobs) as total_ai_jobs,
  (select coalesce(sum(amount),0) from public.saas_finance_entries where type='receita') as total_revenue_cents;

-- ============================================================================
-- 8) SEED — planos, produto, SEO, status, flags
-- ============================================================================
insert into public.app_plans (slug,name,description,price_month,price_year,limits,features,highlighted,sort_order) values
('free','Inicial','Para devs solo começando a medir produtividade.',0,0,
 '{"repos":3,"ai_per_month":25,"history_days":30,"members":1,"advanced_analytics":false,"code_review_ai":false,"vuln_scan":false,"org_management":false,"api_access":false,"webhooks":false,"priority_support":false,"white_label":false}',
 '["Até 3 repositórios","Analytics essencial","25 ações de IA/mês","Histórico de 30 dias","1 usuário"]', false, 0),
('starter','Starter','Para freelancers que querem IA no fluxo.',3900,37400,
 '{"repos":15,"ai_per_month":300,"history_days":180,"members":3,"advanced_analytics":true,"code_review_ai":true,"vuln_scan":false,"org_management":false,"api_access":false,"webhooks":true,"priority_support":false,"white_label":false}',
 '["Até 15 repositórios","Analytics avançado","300 ações de IA/mês","Code review por IA","README/commit com IA","Histórico de 180 dias","Até 3 membros","Webhooks"]', false, 1),
('pro','Pro','Para times pequenos e produtos em evolução.',9900,95000,
 '{"repos":60,"ai_per_month":2000,"history_days":365,"members":10,"advanced_analytics":true,"code_review_ai":true,"vuln_scan":true,"org_management":true,"api_access":true,"webhooks":true,"priority_support":true,"white_label":false}',
 '["Até 60 repositórios","Tudo do Starter","Varredura de vulnerabilidades","Gestão de organização","Score de qualidade + arquitetura","2.000 ações de IA/mês","API de acesso","Histórico de 365 dias","Até 10 membros","Suporte prioritário"]', true, 2),
('team','Team','Para agências e times de engenharia.',29900,287000,
 '{"repos":250,"ai_per_month":10000,"history_days":730,"members":50,"advanced_analytics":true,"code_review_ai":true,"vuln_scan":true,"org_management":true,"api_access":true,"webhooks":true,"priority_support":true,"white_label":false}',
 '["Até 250 repositórios","Até 50 membros","10.000 ações de IA/mês","Histórico de 2 anos","Dashboards compartilhados","Relatórios DORA por time","SSO sob demanda"]', false, 3),
('enterprise','Enterprise','Para organizações com requisitos de escala.',79900,767000,
 '{"repos":-1,"ai_per_month":-1,"history_days":-1,"members":-1,"advanced_analytics":true,"code_review_ai":true,"vuln_scan":true,"org_management":true,"api_access":true,"webhooks":true,"priority_support":true,"white_label":true}',
 '["Repositórios, membros e IA ilimitados","White-label","Histórico ilimitado","SLA e auditoria avançada","Exportação de dados","Gerente de conta dedicado"]', false, 4)
on conflict (slug) do update set
  name=excluded.name, description=excluded.description, price_month=excluded.price_month,
  price_year=excluded.price_year, limits=excluded.limits, features=excluded.features,
  highlighted=excluded.highlighted, sort_order=excluded.sort_order;

insert into public.saas_products (slug,name,description,category,domain,status,price_month,price_year,sort_order)
values ('gitanalytica','GitAnalytica','Analytics, gestão e IA para GitHub.','Desenvolvimento','github-analyse-saas.vercel.app','ativo',9900,95000,0)
on conflict (slug) do update set name=excluded.name, description=excluded.description, price_month=excluded.price_month;

insert into public.saas_seo_settings (id, meta_title, meta_description, robots)
values (1,'GitAnalytica — Analytics, Gestão e IA para GitHub','Métricas de engenharia, gestão de repositórios e IA para o seu GitHub.','index,follow')
on conflict (id) do nothing;

insert into public.saas_service_status (service,status) values
 ('api','operational'),('database','operational'),('stripe','operational'),
 ('github','operational'),('ai','operational'),('webhooks','operational')
on conflict (service) do nothing;

insert into public.saas_feature_flags (key,enabled,description) values
 ('ai_code_review', true, 'Code review por IA'),
 ('vuln_scan', true, 'Varredura de vulnerabilidades'),
 ('org_management', true, 'Gestão de organização'),
 ('public_signup', true, 'Cadastro público aberto')
on conflict (key) do nothing;

-- ============================================================================
-- FIM
-- ============================================================================
