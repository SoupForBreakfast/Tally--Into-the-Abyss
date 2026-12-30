/* ---------- Begegnungen für Krypta, Glutschlund und Frostgruft (Etage 11 bis 40), dazu weitere Türrätsel ----------
   Neue Begegnungen immer hinten anhängen: Gespeicherte Läufe merken sich ihre Nummer. */
/* Vergessene Krypta */
addEv(inA(1),()=>room(T_("Ein offenes Grab, frisch ausgehoben. Der Spaten steckt noch in der Erde. Auf dem Stein ist Platz für einen Namen."),()=>[
 {l:T_("Hineinlegen und ausruhen"),sub:T_("Riskant"),fn:()=>{if(R()<.7)tHp(T_("Es passt. Das ist das Unangenehme daran."),.35);else{evHurt(.12,T_("Erde fällt dir aufs Gesicht. Du bist schneller draußen, als du drin warst."));next()}}},
 {l:T_("Den Spaten mitnehmen"),fn:()=>{P.kindling++;log(T_("Der Stiel ist trocken und bricht sauber. +1 Zunder"),'goldt');next()}},
 {l:T_("Weitergehen"),fn:next}]),'bg1');
addEv(inA(1),()=>{const c=P.brett&&P.brett.f===P.floor?P.brett.c:goldAmt(1);P.brett={f:P.floor,c};room(T_("Zwei Skelette sitzen vor einem Brettspiel. Eine Figur fehlt. Der dritte Stuhl ist frei."),()=>[
 {l:T_("Eine Münze als Figur hinlegen"),sub:T_("{0} Gold",c),dis:P.gold<c,fn:()=>{P.gold-=c;tKey(T_("Beide nicken. Einer schiebt dir einen Schlüssel hin. +1 Schlüssel"))}},
 {l:T_("Mitspielen"),sub:T_("Riskant"),fn:()=>{if(R()<.6)tEss(T_("Du gewinnst. Keiner der beiden scheint überrascht."),6);else{log(T_("Du verlierst. Einer steht auf, um den Einsatz zu holen."),'bad');startCombat('elite',{name:"Der Mitspieler",base:"Skelettkrieger",gm:3,ess:5})}}},
 {l:T_("Weitergehen"),fn:next}])},'bg2');
addEv(inA(1),()=>room(T_("Eine Wand voller Nischen, in jeder eine Kerze. Eine brennt noch. Darunter steht: „Bin gleich zurück.“"),()=>[
 {l:T_("Ausblasen"),sub:T_("Riskant"),fn:()=>{if(R()<.65)tEss(T_("Irgendwo hinter der Wand atmet jemand auf."),7);else{log(T_("Schritte. Er ist gleich zurück."),'bad');startCombat('elite',{name:"Der Zurückgekehrte",base:"Grabwächter",gm:3.5,ess:6})}}},
 {l:T_("Zunder daran anzünden"),fn:()=>{P.kindling++;log(T_("Er glimmt, geht aber nicht aus. Praktisch. +1 Zunder"),'goldt');next()}},
 {l:T_("Weitergehen"),fn:next}]),'bg3');
/* Glutschlund */
addEv(inA(2),()=>room(T_("Ein Aschefeld, glatt wie frischer Schnee. Eine Fußspur führt hinein. Keine führt heraus."),()=>[
 {l:T_("In die Spur treten"),sub:T_("Riskant"),fn:()=>{if(R()<.65){const g=goldAmt(2.5);P.gold+=g;log(T_("Am Ende der Spur liegt ein Rucksack. Nur der Rucksack. +{0} Gold",g),'goldt')}else{P.burn=3;log(T_("Unter der Asche ist es nicht kalt. Du brennst."),'bad')}next()}},
 {l:T_("Einen Stein hineinwerfen"),fn:()=>{if(R()<.4)tKey(T_("Der Stein kommt zurück. Ein Schlüssel hinterher. +1 Schlüssel"));else tDim(T_("Er versinkt. Sonst passiert nichts."))()}},
 {l:T_("Weitergehen"),fn:next}]),'bg4');
addEv(inA(2),()=>room(T_("Eine leere Rüstung steht aufrecht in der Asche und streckt dir die Hand hin."),()=>[
 {l:T_("Die Hand schütteln"),sub:T_("Riskant"),fn:()=>{if(R()<.65){P.bonus.def+=3;log(T_("Ein fester Griff. Der Handschuh bleibt an deiner Hand. +3 Verteidigung"),'good');next()}else{log(T_("Sie lässt nicht mehr los."),'bad');startCombat('elite',{name:"Leere Rüstung",base:"Lavagolem",gm:3.5,ess:5})}}},
 {l:T_("Hineingreifen"),fn:()=>{const g=goldAmt(1);P.gold+=g;log(T_("Im Brustpanzer klimpert es. +{0} Gold",g),'goldt');next()}},
 {l:T_("Weitergehen"),fn:next}]),'bg5');
addEv(inA(2),()=>room(T_("Neben einer heißen Spalte liegt Fleisch auf einem Stein. Es ist fast gar. Niemand ist zu sehen."),()=>[
 {l:T_("Essen"),fn:()=>{if(R()<.7)tHp(T_("Zäh, aber warm."),.35);else{P.poison=3;log(T_("Es war doch nicht gar. Du bist vergiftet."),'bad');next()}}},
 {l:T_("Warten, wem es gehört"),sub:T_("Lockt etwas an"),fn:()=>{log(T_("Es gehört einem Hund. Einem großen."),'bad');startCombat('elite',{name:"Der Koch",base:"Höllenhund",gm:3.5,ess:5})}},
 {l:T_("Weitergehen"),fn:next}]),'bg6');
/* Frostgruft */
addEv(inA(3),()=>room(T_("Ein Eisfischer sitzt vor seinem Loch. Er ist seit Jahren tot. Die Angel zuckt."),()=>[
 {l:T_("Einholen"),sub:T_("Riskant"),fn:()=>{if(R()<.6){const it=genItem(2);it.src='einem Eisloch';S.queue.unshift({k:'loot',it});log(T_("Am Haken hängt kein Fisch."),'good');next()}else{log(T_("Das Loch wird größer."),'bad');startCombat('elite',{name:"Der Fang",base:"Gletscherwyrm",gm:3.5,ess:6})}}},
 {l:T_("Seinen Köder mitnehmen"),fn:()=>{const g=goldAmt(1.2);P.gold+=g;log(T_("Der Köder ist ein Goldring. +{0} Gold",g),'goldt');next()}},
 {l:T_("Weitergehen"),fn:next}]),'bg7');
addEv(inA(3),()=>room(T_("Fünf Mäntel hängen an der Wand, steif gefroren. Der sechste Haken ist leer."),()=>[
 {l:T_("Einen Mantel nehmen"),sub:T_("Riskant"),fn:()=>{if(R()<.7){P.bonus.def+=3;log(T_("Er passt, wenn man nicht nachfragt. +3 Verteidigung"),'good')}else evHurt(.12,T_("In dem Mantel steckt noch jemand."));next()}},
 {l:T_("Die Taschen durchsuchen"),fn:()=>{if(R()<.5){log(T_("Eine Flasche, halb gefroren. Ein Heiltrank."),'good');gainPot();next()}else tDim(T_("Vier Paar Handschuhe. Kein fünftes."))()}},
 {l:T_("Weitergehen"),fn:next}]),'bg8');
addEv(inA(3),()=>room(T_("Dein Atem gefriert und fällt als kleiner Klumpen zu Boden. Dort liegen schon hundert andere."),()=>[
 {l:T_("Einen aufheben"),fn:()=>tEss(T_("Er taut in deiner Hand. Jemand sagt leise einen halben Satz."),4)},
 {l:T_("Alle einsammeln"),sub:T_("−15 % LP"),fn:()=>{evHurt(.15,T_("Deine Finger werden weiß."));tEss(T_("Hundert halbe Sätze. Keiner passt zum anderen."),11)}},
 {l:T_("Weitergehen"),fn:next}]),'bg9');
/* Weitere Gebietsrätsel. b:1 = kein eigenes Türbild, es erscheint das Gebietsbild. Die Zeichen stehen nie in Lösungsreihenfolge. */
RIDDLES.push(
{a:0,b:1,s:['Fackel','Pilz','Tropfen'],t:'Zuerst, was fällt und nie wieder aufsteht. Dann, was davon wächst. Zuletzt, was dir beides zeigt.',o:[2,1,0]},
{a:0,b:1,s:['Ratte','Knochen','Goblin'],t:'Zuerst, was übrig bleibt. Dann, wer daran nagt. Zuletzt, wer dir beides verkaufen will.',o:[1,0,2]},
{a:1,b:1,s:['Wurm','Name','Stein'],t:'Zuerst, was auf dem Grab steht. Dann, was darauf geschrieben ist. Zuletzt, wer nicht lesen kann und trotzdem kommt.',o:[2,1,0]},
{a:1,b:1,s:['Krone','Staub','Schädel'],t:'Zuerst, was am Ende übrig ist. Dann, was kurz davor noch da war. Zuletzt, was einmal obendrauf saß.',o:[1,2,0]},
{a:2,b:1,s:['Hammer','Amboss','Eisen'],t:'Zuerst, wer geschlagen wird und bleibt, wie er ist. Dann, wer geschlagen wird und nachgibt. Zuletzt, wer schlägt.',o:[1,2,0]},
{a:2,b:1,s:['Rauch','Kohle','Glut'],t:'Zuletzt, was schwarz hineingeht. Davor, was rot daraus wird. Zuerst, was als Einziges nach oben kommt.',o:[0,2,1]},
{a:3,b:1,s:['Atem','Zapfen','Spur'],t:'Zuerst, was du nur siehst, wenn es kalt ist. Dann, was du hinter dir lässt. Zuletzt, was nach unten wächst.',o:[0,2,1]},
{a:3,b:1,s:['Fell','Feuer','Wolf'],t:'Zuerst, wer hier nicht friert. Dann, warum. Zuletzt, was er trotzdem fürchtet.',o:[2,0,1]},
{a:4,b:1,s:['Loch','Rand','Boden'],t:'Zuerst, was hier fehlt. Dann, wo es aufhört. Zuletzt, was an seiner Stelle ist.',o:[2,1,0]},
{a:4,b:1,s:['Auge','Dunkel','Licht'],t:'Zuerst, was hier schon immer war. Dann, was du mitgebracht hast. Zuletzt, was deshalb zu dir herübersieht.',o:[1,2,0]});
