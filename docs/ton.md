# TALLY – Ton und Text (eine Seite)

Entwurf vom 27.12.2026. Die Beispiele sind echte Zeilen aus dem Spiel (dev/js/00-texte-de.js, 04-spieler.js). Grenzen und Verbotsliste sind Vorschläge von Claude und noch nicht von Heiko bestätigt.

**Stimme:** trocken, knapp, sachlich warm, nie „cringe“. Figuren reden kurz und reden um das Gefühl herum.

## Grenzen (Vorschlag)
- Erzählabsatz: höchstens 3 Sätze. Figurenzeile: höchstens 2 Sätze.
- Gegenstandsbeschreibung: höchstens 15 Wörter.
- Kampfhinweis: ein Satz, nennt die Gefahr, nie die Lösung.
- Lieber ein konkretes Ding (Seil, Kreide, Strich, Stein) als ein großes Wort.

## Verboten
- Pathos und Ausrufe: „epische Schlacht“, „Schicksal“, „uraltes Böses“, „Dunkelheit verschlingt alles“.
- Erklären, was der Spieler selbst sieht; Witze über den Spieler; Spiel-Jargon im Erzähltext („XP“, „Buff“).
- Namen, Orte oder Etagenziele, die der Spieler noch nicht kennt.
- Neues erfinden, das dem Kanon im Story-Buch widerspricht (Strich = Tod am Stein, Haken = lebend hoch, Abgrund statt Riss).
- Neue Texte im Code: `T_("…")` mit englischer Fassung; in Datentabellen deutsche Literale, Englisch in 00-texte-nm-en.js (siehe CLAUDE.md).

## Zeilen, die stimmen
- Varga: „Das da ist der Abgrund. Wie tief er geht, weiß keiner. Wer nicht auf seine Füße achtet, bleibt unten.“
- Varga: „Unten liegt Zeug, für das Händler gut bezahlen. Darum kommt Gesindel von überall her.“
- Brenn: „Haken, kein Strich.“
- Brenn: „Zweimal gezählt. Stimmt.“
- Brenn: „Gold rein, Ware raus. Der Rest ist deine Sache.“
- Brenn: „Steht im Buch. Bring es wieder mit hoch.“
- Brenn: „Ich schreib es auf deinen Namen. Sorg dafür, dass der Name oben bleibt.“
- Prolog: „Früher kam kaum einer zurück. Vor dreißig Jahren stieg eine Expedition hinab, sieben Leute aus Aschwald.“
- Kampf: „Du weichst aus!“

## Test vor jedem neuen Text
Würde Brenn das so sagen? Passt es ins Handy ohne Scrollen? Verrät es mehr, als der Spieler wissen soll?
