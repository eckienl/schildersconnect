-- Eén schilder per opdracht: de klant kiest er één; vervalt die (niet betaald in 48 uur) of wordt hij terugbetaald, dan kan de klant opnieuw kiezen.
create or replace function public.select_response(p_response uuid, p_customer uuid, p_price int)
returns text language plpgsql security definer set search_path = public as $$
declare
  r record;
  v_taken int;
  v_week int;
  v_limit int;
begin
  perform expire_unpaid_leads();
  select resp.id, resp.status, resp.painter_id, j.id as job_id, j.customer_id, j.status as job_status
    into r
    from responses resp join jobs j on j.id = resp.job_id
   where resp.id = p_response
   for update of resp;

  if not found then return 'niet_gevonden'; end if;
  if r.customer_id <> p_customer then return 'geen_toegang'; end if;
  if r.job_status <> 'open' then return 'klus_gesloten'; end if;
  if r.status in ('awaiting_payment', 'chosen') then return 'al_gekozen'; end if;
  if r.status = 'refunded' then return 'niet_beschikbaar'; end if;

  select count(*) into v_taken from responses where job_id = r.job_id and status in ('awaiting_payment', 'chosen');
  if v_taken >= 1 then return 'maximum_bereikt'; end if;

  -- Weeklimiet van de schilder = maximaal aantal leads per 7 dagen (leeg = geen limiet).
  select weekly_limit into v_limit from painters where id = r.painter_id;
  if v_limit is not null then
    select count(*) into v_week from responses
     where painter_id = r.painter_id and status in ('awaiting_payment', 'chosen') and selected_at > now() - interval '7 days';
    if v_week >= v_limit then return 'weeklimiet_schilder'; end if;
  end if;

  update responses set status = 'awaiting_payment', selected_at = now(), lead_price_cents = p_price
   where id = p_response;
  return 'ok';
end;
$$;
