-- Kreidebotschaften und gemeinsamer Stein (Spielseite: dev/js/14-gemein.js).
-- Die Tabellen liegen im Schema tally, das die Schnittstelle nicht ausliefert. Das Spiel erreicht nur die vier Funktionen unten.
create schema if not exists tally;
revoke all on schema tally from public, anon, authenticated;

create table tally.stein (id int primary key default 1 check (id = 1), n bigint not null default 0);
insert into tally.stein default values;
-- Bereits gezählte Tode, damit eine Wiederholung nach Funkloch nicht doppelt zählt (8 Tage)
create table tally.fall (id uuid primary key, at timestamptz not null default now());
create table tally.kreide (
  id bigint generated always as identity primary key,
  wer text not null,
  f smallint not null check (f between 1 and 95),
  a smallint not null check (a between 0 and 63),
  b smallint not null check (b between 0 and 63),
  c smallint not null check (c between 0 and 63),
  at timestamptz not null default now(),
  unique (wer, f, a, b, c));
create index on tally.kreide (f, id desc);
-- Zähler gegen Fluten: Prüfwerte von Kennung und IP, höchstens 48 Stunden
create table tally.zug (k text not null, art text not null, at timestamptz not null default now());
create index on tally.zug (art, k, at);
create table tally.salz (tag date primary key, s text not null default gen_random_uuid()::text || gen_random_uuid()::text);

alter table tally.stein enable row level security;
alter table tally.fall enable row level security;
alter table tally.kreide enable row level security;
alter table tally.zug enable row level security;
alter table tally.salz enable row level security;

create function tally.pw(t text) returns text language sql immutable set search_path = '' as
$$ select encode(sha256(convert_to(t, 'UTF8')), 'hex') $$;

create function tally.putzen() returns void language sql set search_path = '' as $$
  delete from tally.zug where at < now() - interval '24 hours';
  delete from tally.salz where tag < (now() at time zone 'utc')::date;
  delete from tally.fall where at < now() - interval '8 days';
  delete from tally.kreide where at < now() - interval '90 days';
$$;

-- Prüft und verbucht einen Zug: je Kennung, je Anschluss und insgesamt pro 24 Stunden begrenzt
create function tally.darf(p_wer text, p_art text, p_ich int, p_netz int, p_alle int) returns boolean
language plpgsql set search_path = '' as $$
declare h json := nullif(current_setting('request.headers', true), '')::json; ip text; netz text; salz text;
begin
  perform pg_advisory_xact_lock(7411);
  ip := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '');
  insert into tally.salz (tag) values ((now() at time zone 'utc')::date) on conflict do nothing;
  select s into salz from tally.salz order by tag desc limit 1;
  netz := 'n' || tally.pw(salz || ip);
  if (select count(*) from tally.zug where art = p_art and k = p_wer and at > now() - interval '24 hours') >= p_ich
  or (select count(*) from tally.zug where art = p_art and k = netz and at > now() - interval '24 hours') >= p_netz
  or (select count(*) from tally.zug where art = p_art and k = 'alle' and at > now() - interval '24 hours') >= p_alle
  then return false; end if;
  insert into tally.zug (k, art) values (p_wer, p_art), (netz, p_art), ('alle', p_art);
  return true;
end $$;

create function public.stein_fall(p_wer uuid, p_id uuid) returns bigint
language plpgsql security definer set search_path = '' as $$
declare r bigint;
begin
  if p_wer is null or p_id is null then raise exception 'ungueltig'; end if;
  if not exists (select 1 from tally.fall where id = p_id)
     and tally.darf('w' || tally.pw(p_wer::text), 'fall', 40, 60, 2000) then
    insert into tally.fall (id) values (p_id);
    update tally.stein set n = n + 1;
  end if;
  select n into r from tally.stein;
  return r;
end $$;

create function public.kreide_neu(p_wer uuid, p_f int, p_a int, p_b int, p_c int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare w text := 'w' || tally.pw(p_wer::text);
begin
  if p_wer is null or p_f is null or p_a is null or p_b is null or p_c is null
     or p_f not between 1 and 95 or p_a not between 0 and 63 or p_b not between 0 and 63 or p_c not between 0 and 63
  then raise exception 'ungueltig'; end if;
  if not tally.darf(w, 'kreide', 12, 24, 600) then return false; end if;
  insert into tally.kreide (wer, f, a, b, c) values (w, p_f, p_a, p_b, p_c) on conflict do nothing;
  delete from tally.kreide where f = p_f and id not in (select id from tally.kreide where f = p_f order by id desc limit 60);
  return true;
end $$;

-- Stand des Steins und bis zu drei Botschaften je Etage, ohne Hinweis auf die Verfasser
create function public.gemein_lesen(p_bis int) returns json
language sql security definer set search_path = '' as $$
  select json_build_object('n', (select n from tally.stein), 'm', coalesce((
    select json_agg(json_build_array(f, a, b, c)) from (
      select f, a, b, c, row_number() over (partition by f order by random()) z
      from tally.kreide where f <= least(greatest(coalesce(p_bis, 1), 1), 95)) x where z <= 3), '[]'::json));
$$;

create function public.gemein_weg(p_wer uuid) returns void
language sql security definer set search_path = '' as $$
  delete from tally.kreide where wer = 'w' || tally.pw(p_wer::text);
$$;

revoke all on all functions in schema tally from public, anon, authenticated;
revoke all on function public.stein_fall(uuid, uuid), public.kreide_neu(uuid, int, int, int, int), public.gemein_lesen(int), public.gemein_weg(uuid) from public, authenticated;
grant execute on function public.stein_fall(uuid, uuid), public.kreide_neu(uuid, int, int, int, int), public.gemein_lesen(int), public.gemein_weg(uuid) to anon;
