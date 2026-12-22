-- Täglich aufräumen, damit die zugesagten Löschfristen auch ohne neue Einträge gelten
create extension if not exists pg_cron;
select cron.schedule('tally-putzen', '17 3 * * *', 'select tally.putzen()');
