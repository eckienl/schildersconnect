-- Applied via Supabase MCP (migration 021_aanmelding_afmelden): secret token per launch signup, for the unsubscribe link in the confirmation mail.
alter table public.launch_signups add column if not exists token uuid not null default gen_random_uuid();
create unique index if not exists launch_signups_token on public.launch_signups (token);
