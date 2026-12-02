-- One-time evergreen poster jobs. No public Data API access.
create table if not exists public.evergreen_publish_queue (
  version text primary key check (version ~ '^[0-9a-f]{64}$'),
  campaign text not null check (campaign in ('trial','planner','coach','membership','gym-bag','journal')),
  platform text not null check (platform in ('instagram','facebook')),
  language text not null check (language in ('English','Hindi','Hinglish')),
  scheduled_date date not null,
  copy_version text not null check (copy_version ~ '^[0-9a-f]{64}$'),
  image_bytes bytea check (octet_length(image_bytes) between 1 and 750000),
  status text not null default 'queued' check (status in ('queued','dispatching','published','blocked','expired','needs_reconciliation')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  provider_id text,
  reason text,
  unique (platform, scheduled_date),
  unique (campaign, platform, language)
);
alter table public.evergreen_publish_queue enable row level security;
revoke all on public.evergreen_publish_queue from anon, authenticated, public;
-- Keep access on the existing privileged server connection. No client policies.
