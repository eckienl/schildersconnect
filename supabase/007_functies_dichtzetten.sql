-- SchildersConnect 007: interne functies niet van buitenaf aanroepbaar (melding van de Supabase Security Advisor).
-- Triggers werken gewoon door; alleen de directe aanroep via de API verdwijnt.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_proc where proname = 'rls_auto_enable' and pronamespace = 'public'::regnamespace) then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end $$;
