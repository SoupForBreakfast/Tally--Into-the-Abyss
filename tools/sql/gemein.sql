-- Gemeinsamer Stein: zählt die Tode aller Spieler (Spielseite: dev/js/14-gemein.js).
-- Die Tabellen liegen im Schema tally, das die Schnittstelle nicht ausliefert. Das Spiel erreicht nur die zwei Funktionen unten.
create schema if not exists tally;
revoke all on schema tally from public, anon, authenticated;

create table tally.stein (id int primary key default 1 check (id = 1), n bigint not null default 0);
insert into tally.stein default values;
-- Bereits gezählte Tode, damit eine Wiederholung nach Funkloch nicht doppelt zählt (gelöscht nach 7 bis 8 Tagen)
create table tally.fall (id uuid primary key, at timestamptz not null default now());
-- Zähler gegen Fluten: Prüfwert der IP-Adresse, höchstens 48 Stunden
create table tally.zug (netz text not null, at timestamptz not null default now());
create index on tally.zug (netz, at);
create table tally.salz (tag date primary key, s text not null default gen_random_uuid()::text || gen_random_uuid()::text);

alter table tally.stein enable row level security;
alter table tally.fall enable row level security;
alter table tally.zug enable row level security;
alter table tally.salz enable row level security;

create function tally.putzen() returns void language sql set search_path = '' as $$
  delete from tally.zug where at < now() - interval '24 hours';
  delete from tally.salz where tag < (now() at time zone 'utc')::date;
  delete from tally.fall where at < now() - interval '7 days';
$$;

-- Zählt einen Tod. Je 24 Stunden höchstens 60 pro Anschluss und 2000 insgesamt; darüber bleibt die Zahl einfach stehen.
create function public.stein_fall(p_id uuid) returns bigint
language plpgsql security definer set search_path = '' as $$
declare h json := nullif(current_setting('request.headers', true), '')::json; ip text; v_netz text; salz text; r bigint;
begin
  if p_id is null then raise exception 'ungueltig'; end if;
  perform pg_advisory_xact_lock(7411);
  if not exists (select 1 from tally.fall where id = p_id) then
    ip := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '');
    insert into tally.salz (tag) values ((now() at time zone 'utc')::date) on conflict do nothing;
    select s into salz from tally.salz order by tag desc limit 1;
    v_netz := encode(sha256(convert_to(salz || ip, 'UTF8')), 'hex');
    if (select count(*) from tally.zug where netz = v_netz and at > now() - interval '24 hours') < 60
       and (select count(*) from tally.zug where at > now() - interval '24 hours') < 2000 then
      insert into tally.zug (netz) values (v_netz);
      insert into tally.fall (id) values (p_id);
      update tally.stein set n = n + 1 where id = 1;
    end if;
  end if;
  select n into r from tally.stein;
  return r;
end $$;

create function public.stein_lesen() returns bigint
language sql stable security definer set search_path = '' as $$ select n from tally.stein $$;

revoke all on all functions in schema tally from public, anon, authenticated;
revoke all on function public.stein_fall(uuid), public.stein_lesen() from public, authenticated;
grant execute on function public.stein_fall(uuid), public.stein_lesen() to anon;
