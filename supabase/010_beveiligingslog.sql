-- Beveiligingslogboek: inlogs, mislukte inlogs, wie welke contactgegevens bekeek, en alarmen.
-- Alleen de server (service_role) kan erbij.
create table if not exists public.security_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  user_id uuid,
  email text not null default '',
  action text not null,
  detail text not null default '',
  ip text not null default '',
  ua text not null default ''
);
create index if not exists security_log_user_at on public.security_log (user_id, at desc);
create index if not exists security_log_email_at on public.security_log (email, at desc);
create index if not exists security_log_at on public.security_log (at desc);
alter table public.security_log enable row level security;
revoke all on public.security_log from anon, authenticated;
grant all on public.security_log to service_role;
grant usage, select on sequence public.security_log_id_seq to service_role;
