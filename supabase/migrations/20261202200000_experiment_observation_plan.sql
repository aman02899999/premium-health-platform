-- Existing experiments remain descriptive only; never retroactively plan them.
alter table public.campaigns add column if not exists observation_planned boolean not null default false;
alter table public.campaigns add column if not exists observation_sealed_at timestamptz;
alter table public.campaigns add column if not exists observation_expected integer check (observation_expected is null or observation_expected > 0);
alter table public.campaigns add column if not exists observation_digest text check (observation_digest is null or observation_digest ~ '^[0-9a-f]{32}$');
