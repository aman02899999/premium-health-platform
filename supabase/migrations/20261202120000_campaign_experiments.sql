-- Optional, explicitly selected A/B experiments. Existing campaigns stay unchanged.
alter table public.campaigns add column if not exists variant_offer text
  check (variant_offer is null or char_length(variant_offer) between 5 and 160);
alter table public.campaigns add column if not exists variant_subject text
  check (variant_subject is null or char_length(variant_subject) between 1 and 120);
alter table public.message_outbox add column if not exists campaign_variant text
  check (campaign_variant is null or campaign_variant in ('A','B'));
