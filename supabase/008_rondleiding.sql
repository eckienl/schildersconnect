-- Rondleiding: welke uitleg (klant, schilder, admin) iemand al heeft gezien of overgeslagen.
alter table public.profiles add column if not exists tours_seen text[] not null default '{}';
