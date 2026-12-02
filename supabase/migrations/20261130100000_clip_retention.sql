-- Retention is restricted to terminal cancelled recordings. Existing rows get no
-- retroactive cancellation timestamp, so they cannot be deleted automatically.
alter table public.phone_clips add column if not exists cancelled_at timestamptz;
alter table public.phone_clips add column if not exists private_media_purged_at timestamptz;
