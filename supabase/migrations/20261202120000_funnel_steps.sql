-- Sales funnel map: how many browser visits reached each step on the gym website, per India day.
-- Counts only: no cookies, IP addresses, names or numbers are stored. Written and read by the
-- server connection only (RLS on, no policies).
create table if not exists public.funnel_steps_daily (
  day date not null,
  step text not null check (step in ('visit', 'prices', 'join', 'tap', 'form', 'reach')),
  hits integer not null default 0 check (hits >= 0),
  primary key (day, step)
);
alter table public.funnel_steps_daily enable row level security;
