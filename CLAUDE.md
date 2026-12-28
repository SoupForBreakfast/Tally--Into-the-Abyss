# TALLY – Into the Abyss: Aufbau des Quelltexts

Das Spiel ist Vanilla JS ohne Framework. Quelle ist `dev/`, nicht `index.html` (die baut die Action).

- `dev/riss.html`: nur das HTML-Gerüst plus die Liste der Teildateien. Reihenfolge der `<script>`-Zeilen = Ladereihenfolge.
- `dev/css/spiel.css`: alle Stile.
- `dev/js/NN-name.js`: das Spiel, in der alten Reihenfolge zerlegt. Alle Dateien teilen sich einen globalen Namensraum.
  - 00-sprache (LANG, txApply), 00-texte-de (deutsche Erzähl- und Prüfungstexte), 00-texte-en (englische Fassung, Schlüssel = Pfad in der deutschen Tabelle; fehlt einer, bleibt Deutsch)
  - 00-texte-ui-en (TX_UI: Texte im Code, Schlüssel = deutscher Text aus `T_("…{0}…", wert)`), 00-texte-nm-en (TX_NM: Namen und Datentexte wie Gegner, Gegenstände, Fähigkeiten; Spieldaten bleiben intern deutsch, übersetzt wird erst bei der Anzeige mit `nmEN`/`nmAll`)
  - 01-grund: Hilfen, Meta-Fortschritt (Speicherstand `meta`), Klassen (CLS)
  - 02-welt: Gebiete (AREAS), QSTORY, Bosse, Laufberichte/Supabase
  - 03-geschichte: Erzähltexte (LORE, BOUNTIES, INTRO, FUNDE, SAGA, STORIES …)
  - 04-spieler: Zustand `S`, Spieler `P`, Fähigkeiten
  - 04-verschmelzung: Verschmelzungen aus zwei Fähigkeiten (FUS, hängen in PERKS; Wirkung über hasF(id) in 06-kampf)
  - 04-wende: Wendepunkte, eine Regel je Abstieg hinter dem ersten Wächter ab Etage 10 (P.wende, Wirkung über hasW(id))
  - 04-wege: zwei Wege je Klasse, Wahl hinter dem ersten Wächter (P.weg, Wirkung über hasG(id), Beschreibung der Fähigkeit über skDesc())
  - 05-gegenstaende-gegner (auch EVB), 06-kampf, 07-ablauf (Etagen, Karte mapGen)
  - 08-pruefung: Prüfungsfragen (QPOOL), Ereignisse (EVENTS), KAM
  - 09-ereignisse: Gebietsereignisse, Mott, Sammlerin, Rätsel (RIDDLES)
  - 09-tiefe: ruhige Ereignisse ab Etage 41, der Mann ohne Namen (meta.npc.mann), Figuren reagieren auf den Rang (RKT, RKC)
  - 09-begegnungen: Begegnungen für Krypta, Glutschlund und Frostgruft und weitere Türrätsel (neue immer hinten anhängen, Spielstände merken sich die Nummer). Zusatzantwort für einen Kampfstil: `...kl('klinge',{l,fn})` (09-ereignisse)
  - 09-raetsel-leute: die Tür mit drei Zeichen (Rätsel über vier Etagen, P.map.z3) und die Leute im Lager (meta.bew, Bitten über bewHit)
  - 09-raunaechte: Raunächte vom 22. Dezember bis 6. Januar (rnOn, meta.rn): Schnee im Lager, Gäste am Feuer, zwölf Lichter
  - 09-stille: die Stille in der Frostgruft (P.still, Lärm statt Kampf; E.schlaf = was aufwacht)
  - 09-orte: ab Etage 51 je Gebiet ein Ort mit eigener Regel (P.ort), die Waage statt des Händlers (P.wg Schulden, P.wgS) und riesig() für das, was viel zu stark ist
  - 10-probelauf: Probelauf je Kampfstil in der Übungsgrube (demoOn() = P.tut und P.probe): feste Werte, kein Tod, kein Fortschritt
  - 10-reiter-ziele (auch PROLOG), 11-einstellungen-offline, 12-klang, 13-bilder (IMG)
  - 14-koop-netz und 18-koop: Koop-Modus
  - 14-gemein: gemeinsamer Stein, zählt die Tode aller Spieler (Einwilligung CFG.gem, Stufen meta.stM, Datenbank in tools/sql/gemein.sql)
  - 14-feedback: Feedbackfenster (Endbildschirm und Einstellungen), Warteschlange tally_fbq, Datenbank in tools/sql/feedback.sql
  - 15-anzeige-bausteine, 15-leiste (Abstieg: Leiste oben, ausgeklappte Werte, Symbolzeile unten, Kartenmaße; passt Bilder so an, dass Kampf, Räume und Storyseiten ohne Scrollen passen: artFit, roomFit, storyFit), 15-pc (PC-Ansicht ab 900 px Breite im Querformat, body.pc: links Bild, Karte und Verlauf in #pcl, rechts die Handy-Spalte; Schriftgröße pcFs; Tastenkürzel pcMapKeys, eigene Taste je Knopf über btn-Option key, '-' = bewusst keine), 15-lager (Lager: Bereiche CAREA, Tätigkeiten campSubs, Wechsel über campGo); 15-seiten (Lager und Menüs ohne Scrollen: campFit kürzt das Bild, setzt enger und verteilt den Rest auf Seiten zum Blättern; Gruppen `group('','pin')` stehen auf jeder Seite; gilt auch für Händler und Rucksack im Abstieg: runPg, Reiter über runTabs), 16-bildschirme (SCR, alle Bildschirme), 16-eintrag (Brenns Eintrag nach dem Abstieg: S.end.eint aus Textbausteinen und Zahlen des Abstiegs, auch im Teilen-Text; heißt nicht Saga, das ist die Chronik), 17-render
  - 19-start: Start beim Laden
- Neue Story- oder Prüfungstexte: deutsch in 00-texte-de.js, englisch in 00-texte-en.js nachtragen. Listen nicht umsortieren, die englische Fassung zählt die Stellen mit.
- Neue Texte im Code: `T_("Deutscher Text {0}", wert)` schreiben und die englische Fassung in 00-texte-ui-en.js eintragen. Neue Namen oder Beschreibungen in Datentabellen (n:, d:, name:) bleiben deutsche Literale (sie dienen als Schlüssel) und kommen englisch nach 00-texte-nm-en.js. Laufbericht, sim.py und balance.py bleiben deutsch.
- Wo etwas steht: `grep -n "NAME" dev/js/*.js`, dann nur diese Datei lesen.

## Regeln
- Vor neuen Funktionen `docs/ziele.md` (Ziele, Nicht-Ziele), vor neuen Texten `docs/ton.md` (Ton, Grenzen, Beispielzeilen) lesen.
- Zufall für Krit, Ausweichen, Betäubung und seltene Beute läuft über `prd(art, prozent)` (01-grund): gleiche Quote im Schnitt, keine langen Pechsträhnen, Zähler in `P.prd`. Neue Würfe dieser Art ebenfalls darüber.
- Eine Funktion, die beim Laden (oben in einer Datei, nicht in einer Funktion) aufgerufen wird, muss in derselben oder einer früheren Datei stehen. Aufrufe innerhalb von Funktionen dürfen überallhin zeigen.
- Neue Datei: in `dev/js/` anlegen und in `dev/riss.html` eintragen, sonst bricht `dev/build.py` ab.
- Syntax prüfen: `for f in dev/js/*.js; do node --check "$f" || break; done`
- Bauen: `python3 dev/build.py` (Pages, nach `_site`) oder `--itch`. Setzt CSS und JS wieder zu einer `index.html` zusammen.
- Testen: `TALLY_GAME=dev/riss.html python3 tools/sim.py 3 mid` (lokal `pip install playwright`, `CHROMIUM_PATH=/opt/pw-browsers/chromium`).
- Lokal im Browser: im Repo-Ordner `python3 -m http.server` und `http://localhost:8000/dev/riss.html` öffnen (Pfade beginnen mit `/dev/`).
- Speichern nur über `saveMeta()` und `lsPut()` (01-grund), nie direkt mit `localStorage.setItem` für Lauf oder Fortschritt: Sie prüfen die Tab-Sperre (nur der zuletzt geöffnete Tab schreibt) und melden vollen Speicher.
- Neuladen darf nichts ändern: Was ein Raum auswürfelt oder verbraucht, gehört nach `P` (Lauf), offene Lagerszenen und Auswahl nach `campSave()` (17-render). `S` allein geht beim Neuladen verloren.
