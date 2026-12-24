-- ============================================================================
-- Migração aditiva: PR review automático (webhooks) + histórico de reviews
-- ============================================================================

create table if not exists public.gh_webhooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repo_full_name text not null,
  gh_hook_id bigint,
  secret text not null,
  events text[] default '{pull_request}',
  auto_review boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, repo_full_name)
);

create table if not exists public.pr_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  repo_full_name text not null,
  pr_number integer not null,
  pr_title text,
  status text not null default 'done',        -- done | skipped | error
  summary text,
  files_changed integer default 0,
  posted boolean default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_webhooks_repo on public.gh_webhooks(repo_full_name);
create index if not exists idx_webhooks_user on public.gh_webhooks(user_id);
create index if not exists idx_prreviews_user on public.pr_reviews(user_id, created_at desc);

alter table public.gh_webhooks enable row level security;
alter table public.pr_reviews enable row level security;

drop policy if exists webhooks_self on public.gh_webhooks;
create policy webhooks_self on public.gh_webhooks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists prreviews_self on public.pr_reviews;
create policy prreviews_self on public.pr_reviews for select using (auth.uid() = user_id);
