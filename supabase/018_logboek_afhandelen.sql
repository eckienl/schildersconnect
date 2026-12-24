-- Applied via Supabase MCP (migration 018_logboek_afhandelen): alarms and new-device logins stay on top of the log until an admin ticks them off.
alter table public.security_log add column if not exists handled_at timestamptz, add column if not exists handled_by text not null default '';
create index if not exists security_log_action_at on public.security_log (action, at desc);
alter table public.security_log add column if not exists needs_attention boolean generated always as (action = 'alarm' or (action = 'admin_inlog' and detail like '%nieuw apparaat%')) stored;
create index if not exists security_log_open_attention on public.security_log (at desc) where needs_attention and handled_at is null;
