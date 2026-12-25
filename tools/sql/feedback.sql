-- Feedback der Spieler (Spielseite: dev/js/14-feedback.js). Braucht tools/sql/gemein.sql (Schema tally, Tabellen zug und salz, tägliches Putzen).
-- Die Tabelle liegt im Schema tally, das die Schnittstelle nicht ausliefert. Das Spiel erreicht nur die Funktion unten und kann nichts lesen.
create table tally.feedback (
  id uuid primary key,
  at timestamptz not null default now(),
  art text not null check (art in ('lauf', 'allgemein')),
  wahl text not null check (wahl in ('leicht', 'passend', 'schwer', 'idee', 'fehler', 'sonstiges')),
  txt text not null default '' check (char_length(txt) <= 500),
  klasse text check (char_length(klasse) <= 40),
  etage int check (etage between 0 and 9999),
  ende text check (char_length(ende) <= 80),
  ver text check (char_length(ver) <= 16),
  spr text check (spr in ('de', 'en')),
  geraet text check (geraet in ('handy', 'pc')),
  check ((art = 'lauf') = (wahl in ('leicht', 'passend', 'schwer'))),
  check (art = 'lauf' or btrim(txt) <> '')
);
alter table tally.feedback enable row level security;
revoke all on tally.feedback from public, anon, authenticated;

-- Nimmt eine Rückmeldung an. Je Tag höchstens 10 pro Anschluss und 300 insgesamt; darüber kommt false zurück, und das Spiel versucht es später noch einmal.
-- Der Prüfwert der IP-Adresse steht mit vorangestelltem "f:" in tally.zug und wird dort nach höchstens 48 Stunden gelöscht (tally.putzen).
create function public.feedback_neu(p_id uuid, p_art text, p_wahl text, p_txt text, p_klasse text, p_etage int, p_ende text, p_ver text, p_spr text, p_geraet text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare h json := nullif(current_setting('request.headers', true), '')::json; ip text; v_netz text; salz text;
begin
  if p_id is null then raise exception 'ungueltig'; end if;
  perform pg_advisory_xact_lock(7412);
  if exists (select 1 from tally.feedback where id = p_id) then return true; end if;
  ip := coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '');
  insert into tally.salz (tag) values ((now() at time zone 'utc')::date) on conflict do nothing;
  select s into salz from tally.salz order by tag desc limit 1;
  v_netz := 'f:' || encode(sha256(convert_to(salz || ip, 'UTF8')), 'hex');
  if (select count(*) from tally.zug where netz = v_netz and at > now() - interval '24 hours') >= 10
     or (select count(*) from tally.feedback where at > now() - interval '24 hours') >= 300 then
    return false;
  end if;
  insert into tally.feedback (id, art, wahl, txt, klasse, etage, ende, ver, spr, geraet)
    values (p_id, p_art, p_wahl, coalesce(p_txt, ''), p_klasse, p_etage, p_ende, p_ver, p_spr, p_geraet);
  insert into tally.zug (netz) values (v_netz);
  return true;
end $$;
revoke all on function public.feedback_neu(uuid, text, text, text, text, int, text, text, text, text) from public, authenticated;
grant execute on function public.feedback_neu(uuid, text, text, text, text, int, text, text, text, text) to anon;
