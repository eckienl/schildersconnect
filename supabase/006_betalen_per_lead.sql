-- SchildersConnect 006: van credits naar een vaste prijs per lead.
-- Een lead = de klant kiest een schilder. De schilder betaalt dan via iDEAL en krijgt direct de contactgegevens.
-- Betaalt hij niet binnen 48 uur, dan vervalt de keuze en kan de klant iemand anders kiezen.
-- Veilig om meerdere keren te draaien. Draai eerst 002, 003 en 005.

-- Reacties: nieuwe statussen
--   sent              reactie verstuurd, klant heeft nog niet gekozen
--   awaiting_payment  klant koos deze schilder, wacht op betaling (max. 48 uur)
--   chosen            betaald, contactgegevens zijn uitgewisseld
--   expired           niet op tijd betaald
--   refunded          terugbetaald na een terechte melding
alter table public.responses drop constraint if exists responses_status_check;
alter table public.responses add constraint responses_status_check
  check (status in ('sent', 'awaiting_payment', 'chosen', 'expired', 'refunded'));
alter table public.responses add column if not exists selected_at timestamptz;
alter table public.responses add column if not exists lead_price_cents int not null default 0;

-- Betalingen: een betaling hoort nu bij een lead; een terugbetaling krijgt een creditnota.
alter table public.purchases add column if not exists kind text not null default 'bundel';
alter table public.purchases add column if not exists response_id uuid references public.responses(id) on delete set null;
alter table public.purchases add column if not exists credit_of uuid references public.purchases(id) on delete set null;
alter table public.purchases add column if not exists refunded_at timestamptz;
alter table public.purchases alter column credits set default 0;
alter table public.purchases drop constraint if exists purchases_status_check;
alter table public.purchases add constraint purchases_status_check check (status in ('open', 'paid', 'cancelled', 'refunded'));
alter table public.purchases drop constraint if exists purchases_kind_check;
alter table public.purchases add constraint purchases_kind_check check (kind in ('bundel', 'lead', 'credit'));
create index if not exists purchases_response_idx on public.purchases(response_id);

-- Keuzes die niet binnen 48 uur betaald zijn laten vervallen (wordt aangeroepen bij het openen van pagina's).
create or replace function public.expire_unpaid_leads()
returns int language plpgsql security definer set search_path = public as $$
declare
  n int;
begin
  with gone as (
    update responses set status = 'expired'
     where status = 'awaiting_payment' and selected_at < now() - interval '48 hours'
    returning id
  )
  select count(*) into n from gone;
  update purchases set status = 'cancelled'
   where kind = 'lead' and status = 'open'
     and response_id in (select id from responses where status = 'expired');
  return n;
end;
$$;

-- De klant kiest een schilder. Er gaat nog geen geld af; de schilder moet nu betalen.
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
  if v_taken >= 3 then return 'maximum_bereikt'; end if;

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

-- Een betaling bevestigen (via Mollie of handmatig door de admin) en een factuurnummer geven.
-- Bij een lead komen de contactgegevens vrij; bij een oude creditbundel gaan er credits bij.
create or replace function public.confirm_purchase(p_purchase uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  p record;
begin
  select * into p from purchases where id = p_purchase for update;
  if not found then return 'niet_gevonden'; end if;
  if p.status = 'paid' then return 'al_verwerkt'; end if;
  if p.status not in ('open', 'cancelled') then return 'al_verwerkt'; end if;

  update purchases
     set status = 'paid',
         paid_at = now(),
         invoice_number = 'SC' || to_char(now(), 'YYYY') || '-' || lpad(nextval('invoice_seq')::text, 5, '0')
   where id = p_purchase;

  if p.kind = 'lead' then
    update responses set status = 'chosen', chosen_at = now()
     where id = p.response_id and status in ('awaiting_payment', 'expired', 'sent');
  else
    update painters set credits = credits + p.credits where id = p.painter_id;
    insert into credit_transactions (painter_id, amount, reason, note)
    values (p.painter_id, p.credits, 'aankoop', 'Bundel ' || p.bundle);
  end if;
  return 'ok';
end;
$$;

-- Terugbetalen na een terechte melding: de lead vervalt en er komt een creditnota met een eigen nummer.
-- Het geld zelf wordt door de site via Mollie teruggestort.
create or replace function public.refund_lead(p_response uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  r record;
  p record;
begin
  select * into r from responses where id = p_response for update;
  if not found then return 'niet_gevonden'; end if;
  if r.status <> 'chosen' then return 'niet_terug_te_betalen'; end if;
  select * into p from purchases where response_id = p_response and kind = 'lead' and status = 'paid' order by paid_at desc limit 1 for update;

  update responses set status = 'refunded' where id = p_response;
  if p.id is not null then
    update purchases set status = 'refunded', refunded_at = now() where id = p.id;
    insert into purchases (painter_id, kind, bundle, price_eur, credits, status, paid_at, method, credit_of, response_id, invoice_number)
    values (p.painter_id, 'credit', 'Creditnota', -p.price_eur, 0, 'paid', now(), p.method, p.id, p_response,
            'SC' || to_char(now(), 'YYYY') || '-' || lpad(nextval('invoice_seq')::text, 5, '0'));
  end if;
  return 'ok';
end;
$$;

revoke execute on function public.expire_unpaid_leads() from public, anon, authenticated;
revoke execute on function public.select_response(uuid, uuid, int) from public, anon, authenticated;
revoke execute on function public.confirm_purchase(uuid) from public, anon, authenticated;
revoke execute on function public.refund_lead(uuid) from public, anon, authenticated;
grant execute on function public.expire_unpaid_leads() to service_role;
grant execute on function public.select_response(uuid, uuid, int) to service_role;
grant execute on function public.confirm_purchase(uuid) to service_role;
grant execute on function public.refund_lead(uuid) to service_role;
