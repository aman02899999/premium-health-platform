-- Lets signed-in members sync their workout log (/workouts) across devices.
-- Adds 'rfc-workout-log' to the keys allowed in public.user_data. Existing rows are untouched;
-- the row-level security policies (own rows only) already cover the new key.
alter table public.user_data drop constraint if exists user_data_key_check;
alter table public.user_data
  add constraint user_data_key_check
  check (key in ('rfc-plan', 'rfc-food-log', 'rfc-food-target', 'rfc-progress', 'rfc-workout-log'));
