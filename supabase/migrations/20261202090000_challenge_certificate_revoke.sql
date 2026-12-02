-- Knowledge Challenge: the gym can cancel a certificate (for example, answers copied) and restore
-- it. Additive only: nothing is deleted, the certificate code stays, and the public verify page
-- shows "not valid" while it is cancelled.
alter table public.challenge_attempts
  add column if not exists certificate_revoked_at timestamptz,
  add column if not exists certificate_revoked_by text not null default '',
  add column if not exists certificate_revoked_reason text not null default '';

do $$ begin
  alter table public.challenge_attempts
    add constraint challenge_attempts_revoke_reason_len check (char_length(certificate_revoked_reason) <= 500);
exception when duplicate_object then null; end $$;
