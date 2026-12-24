-- ============================================================
-- Migração: funcionalidades por plano (equipe, API keys, dashboards
-- compartilhados, white-label, varreduras de vulnerabilidade)
-- ============================================================

-- Membros da equipe (limite por plano: 1/3/10/50/-1)
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'member',          -- member|viewer|admin
  status text not null default 'invited',       -- invited|active
  created_at timestamptz not null default now(),
  unique (owner_id, email)
);
create index if not exists idx_team_members_owner on public.team_members(owner_id);

-- Chaves de API do usuário (Pro+)
create table if not exists public.user_api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  prefix text not null,                          -- gan_xxxx (exibição)
  key_hash text not null unique,                 -- sha256 da chave completa
  last_used_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_user_api_keys_user on public.user_api_keys(user_id);

-- Dashboards compartilhados (Team+)
create table if not exists public.shared_dashboards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token text not null unique,
  title text not null default 'Dashboard',
  kind text not null default 'overview',        -- overview|dora
  config jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_shared_dashboards_user on public.shared_dashboards(user_id);

-- White-label (Enterprise)
create table if not exists public.whitelabel_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  brand_name text,
  logo_url text,
  accent_color text,
  hide_badge boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Varreduras de vulnerabilidade (Pro+)
create table if not exists public.vuln_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repo_full_name text not null,
  status text not null default 'done',           -- done|failed
  summary text,
  created_at timestamptz not null default now()
);
create index if not exists idx_vuln_scans_user on public.vuln_scans(user_id, created_at desc);

-- RLS: dono vê/gerencia apenas o que é seu (APIs usam service_role no servidor)
alter table public.team_members enable row level security;
alter table public.user_api_keys enable row level security;
alter table public.shared_dashboards enable row level security;
alter table public.whitelabel_settings enable row level security;
alter table public.vuln_scans enable row level security;

drop policy if exists team_members_owner on public.team_members;
create policy team_members_owner on public.team_members for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists user_api_keys_owner on public.user_api_keys;
create policy user_api_keys_owner on public.user_api_keys for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists shared_dashboards_owner on public.shared_dashboards;
create policy shared_dashboards_owner on public.shared_dashboards for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists whitelabel_owner on public.whitelabel_settings;
create policy whitelabel_owner on public.whitelabel_settings for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists vuln_scans_owner on public.vuln_scans;
create policy vuln_scans_owner on public.vuln_scans for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
