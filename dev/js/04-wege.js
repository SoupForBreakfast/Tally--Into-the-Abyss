/* Zwei Wege je Klasse: Hinter dem ersten Torwächter jedes Abstiegs (ab Etage 5) wählt man eine Richtung (P.weg).
   Sie verändert die Fähigkeit der Klasse und kostet dafür etwas anderes. Beim Alten bleiben geht immer. Wirkung: hasG(id). */
const WEGE={
mauer:{cls:'krieger',n:'Mauer',sk:'125 % Schaden, danach stehst du in Deckung',pro:'Wehrst du einen Schlag ab, schlägst du zurück: 60 % deines Angriffs plus deine Verteidigung. Nach dem Schildschlag stehst du in Deckung',con:'Schildschlag betäubt nicht mehr. Wer nur abwehrt, schlägt bald nicht mehr zurück'},
brecher:{cls:'krieger',n:'Brecher',sk:'125 % Schaden, betäubt 1 Runde (Bosse: 70 %), danach +50 %',pro:'Nach jeder Betäubung durch den Schildschlag trifft dein nächster Hieb 50 % härter',con:'Abwehren blockt nur noch 60 %'},
sturm:{cls:'klinge',n:'Klingensturm',sk:'5 Hiebe à 60 %, jeder mit +15 % Krit-Chance',pro:'Wirbelklinge schlägt fünfmal zu, je 60 % Schaden',con:'−10 % Ausweichen'},
schatten:{cls:'klinge',n:'Schatten',sk:'Ein Hieb mit 135 %, immer kritisch, danach weichst du einmal aus',pro:'Wirbelklinge wird ein einziger Hieb, immer kritisch, und dem nächsten Angriff weichst du aus, auch Feuer und anderen Spezialangriffen',con:'Nur noch 135 % Schaden statt dreimal 80 %'},
brand:{cls:'magier',n:'Flächenbrand',sk:'140 %, ignoriert Rüstung, brennt doppelt so stark',pro:'Was du mit Runenfeuer anzündest, brennt doppelt so stark und eine Runde länger',con:'Runenfeuer selbst trifft nur noch mit 140 %'},
wall:{cls:'magier',n:'Runenwall',sk:'190 %, ignoriert Rüstung, erneuert deinen Schild',pro:'Runenfeuer gibt dir einen Runenschild in Höhe von 9 % deiner LP, höchstens 30 %',con:'Runenfeuer trifft nur noch mit 190 % und brennt nur halb so stark'},
opfer:{cls:'blut',n:'Opfer',sk:'450 % Schaden, kostet 2 % deiner LP',pro:'Blutpakt trifft mit 450 %',con:'Er heilt nicht mehr, sondern kostet dich 2 % deiner LP'},
sauger:{cls:'blut',n:'Aderlasser',sk:'150 % Schaden, heilt um 80 % davon',pro:'Blutpakt heilt dich um 80 % des Schadens, dazu +4 % Lebensraub',con:'Blutpakt trifft nur noch mit 150 %'}
};
const hasG=id=>!!P&&P.weg===id;
const skDesc=()=>{const g=P&&WEGE[P.weg];return g?nmEN(g.sk):nmEN(CLS[P.cls].skill.desc)};
const wegOk=()=>!P.tut&&!P.weg&&!P.koop&&!P.rush&&P.floor>=5;
function showWeg(){const L=Object.keys(WEGE).filter(k=>WEGE[k].cls===P.cls);room(T_("Du gehst den Kampf im Kopf noch einmal durch. Zwei Dinge haben funktioniert. Auf eins davon kannst du bauen, bis du wieder oben bist."),()=>[...L.map(id=>{const w=WEGE[id];return{l:nmEN(w.n),sub:`<span class="good">${nmEN(w.pro)}</span> · <span class="bad">${nmEN(w.con)}</span>`,fn:()=>{P.weg=id;sys(T_("Dein Weg: {0}. {1}.",nmEN(w.n),nmEN(w.pro)));next()}}}),{l:T_("Weiter wie bisher"),sub:T_("Deine Fähigkeit bleibt, wie sie ist"),fn:()=>{P.weg='-';next()}}],'weg')}
