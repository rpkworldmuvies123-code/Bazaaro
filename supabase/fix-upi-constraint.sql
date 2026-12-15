-- Run once in Supabase SQL Editor if saving a storefront reports
-- "invalid regular expression: invalid repetition count(s)".
alter table public.businesses
  drop constraint if exists businesses_upi_id_check;

alter table public.businesses
  drop constraint if exists businesses_upi_id_valid;

alter table public.businesses
  add constraint businesses_upi_id_valid
  check (
    char_length(upi_id) between 5 and 80
    and upi_id ~ '^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$'
  );
