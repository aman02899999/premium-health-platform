-- Separate authorization and outcome for each destination. No public API access.
create table if not exists public.clip_distribution (
  clip_id uuid not null references public.phone_clips(id) on delete restrict,
  platform text not null check (platform in ('youtube','instagram','facebook')),
  version text not null check (version ~ '^[0-9a-f]{64}$'),
  media_hash text not null check (media_hash ~ '^[0-9a-f]{64}$'),
  status text not null default 'queued' check (status in ('queued','dispatching','published','cancelled','needs_reconciliation')),
  approved_by text not null check (char_length(approved_by) between 1 and 200),
  approved_at timestamptz not null default now(),
  claimed_at timestamptz,
  updated_at timestamptz not null default now(),
  provider_id text check (char_length(provider_id) <= 200),
  primary key (clip_id, platform),
  check (status <> 'published' or provider_id is not null)
);
alter table public.clip_distribution enable row level security;
revoke all on public.clip_distribution from anon, authenticated, public;
create index if not exists clip_distribution_pending on public.clip_distribution(platform, approved_at) where status='queued';
