-- Wanneer de klant een reactie voor het eerst zag, zodat nieuwe reacties opvallen.
alter table public.responses add column if not exists customer_seen_at timestamptz;
