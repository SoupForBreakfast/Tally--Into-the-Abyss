/* Verschmelzungen: Wer beide Teile hat, bekommt beim nächsten Stufenaufstieg zusätzlich die Verschmelzung angeboten.
   Die Teile wirken weiter (und lassen sich weiter verstärken), angezeigt wird nur noch die Verschmelzung.
   Sie kostet keinen Würfel, damit Tages- und Wochenriss für alle dieselben Fähigkeiten zeigen. Wirkung: hasF(id) in 06-kampf. */
const hasF=id=>!!P&&(P.perks||[]).includes(id);
const FUS=[
{id:'f_dorn',fus:['thorns','ls'],n:'Blutdornen',d:'Auch was deine Dornen zurückwerfen, heilt dich',w:()=>T_("40 % des zurückgeworfenen Schadens als LP")},
{id:'f_sud',fus:['s_ader','s_funke'],n:'Siedendes Blut',d:'Brennt ein blutender Gegner, reißt jeder deiner Züge seine Wunden auf',w:()=>T_("Einmal je Zug 40 % deines Angriffs als Schaden, an der Rüstung vorbei")},
{id:'f_doppel',fus:['s_konter','twin'],n:'Zwei Schatten',d:'Ist dein nächster Hieb ein sicherer Krit, sitzt auch der zweite',w:()=>T_("Beide Schläge kritisch")},
{id:'f_kauf',fus:['gold','exec'],n:'Kopfgeld in bar',d:'Angeschlagene Gegner kannst du mit Gold freikaufen. Der Kampf endet sofort, aber ohne Beute',w:()=>T_("Unter 30 % LP · kostet {0} % deines Goldes, jedes Mal 10 mehr · nicht bei Wächtern und Gesuchten",fusPct())},
{id:'f_kruste',fus:['regen','def'],n:'Harte Kruste',d:'Du beginnst jeden Kampf mit Schorf, auch wenn du verletzt bist',w:()=>T_("Mindestens {0} Schaden abgefangen",fusSchorf())},
{id:'f_mut',fus:['hp','berserk'],n:'Dickes Blut',d:'Berserkerblut wirkt viel früher',w:()=>T_("Schon unter 75 % LP statt unter 50 %")},
{id:'f_bruch',fus:['s_schwer','s_brecher'],n:'Zertrümmern',d:'Betäubte Gegner haben keine Verteidigung',w:()=>T_("Deine Treffer gehen an ihrer Rüstung vorbei")},
{id:'f_lauf',fus:['s_funke','s_glut'],n:'Lauffeuer',d:'Stirbt ein Gegner brennend, brennt der nächste schon, wenn du ankommst',w:()=>T_("Brand für 3 Runden zu Kampfbeginn")},
{id:'f_rausch',fus:['rage','potion'],n:'Rauschtrunk',d:'Jeder Heiltrank im Kampf gibt so viel Blutrausch wie zwei Siege',w:()=>T_("+{0} Angriff pro Trank, bis zum Ende des Runs",2*(P.bonus.rage||0))},
{id:'f_urteil',fus:['crit','exec'],n:'Todesurteil',d:'Gegen angeschlagene Gegner ist jeder Treffer kritisch',w:()=>T_("Sicherer Krit unter 30 % LP")},
{id:'f_leere',fus:['reflex','thorns'],n:'Ins Leere',d:'Auch wenn du ausweichst, laufen Gegner in deine Dornen',w:()=>T_("Rückwurf {0} % beim Ausweichen",P.bonus.thorns||0)},
{id:'f_beben',cls:'krieger',fus:['k_guard','k_erd'],n:'Nachbeben',d:'Abwehren lädt deinen Schildschlag schneller',w:()=>T_("Beim Abwehren 1 Runde weniger")},
{id:'f_tanz',cls:'klinge',fus:['b_flow','b_step'],n:'Tanz ohne Ende',d:'Ein Treffer bringt dich nicht mehr ganz aus dem Rhythmus',w:()=>T_("Rhythmus fällt höchstens auf 2 statt auf 0")},
{id:'f_wall',cls:'magier',fus:['m_wall','m_glut'],n:'Glutwall',d:'Wer auf deinen Runenschild schlägt, fängt Feuer',w:()=>T_("Brand für 3 Runden")},
{id:'f_schuld',cls:'blut',fus:['r_pakt','r_durst'],n:'Blutschuld',d:'Bist du schwer verletzt, heilt dein Blutpakt doppelt',w:()=>T_("Doppelte Heilung unter 50 % LP")}
];
/* Freikaufen kostet einen Anteil des Beutels, sonst wäre es bei viel Gold umsonst: 25 %, mit jedem Mal 10 Punkte mehr */
const fusPct=()=>Math.min(95,25+10*(P&&P.fusB||0)),fusPay=()=>Math.max(15+(P?P.floor:1)*5,Math.ceil((P?P.gold:0)*fusPct()/100)),fusSchorf=()=>Math.round(maxHp()*.08),bersT=()=>hasF('f_mut')?.75:.5;
for(const x of FUS)PERKS.push(Object.assign(x,{max:1,f:()=>{},pv:()=>x.w(),cur:()=>x.w()+'<br>'+x.fus.map(i=>PK(i)).filter(p=>hasF(p.id)).map(p=>`${nmEN(p.n)}: ${p.cur()}`).join('<br>')}));
const fusBuy=e=>!!e&&hasF('f_kauf')&&!P.koop&&e.type!=='boss'&&!e.kam&&!e.bounty&&!e.sig&&!e.schlaf&&!e.ort&&!e.schemen&&e.hp>0&&e.hp/e.maxHp<.3&&P.gold>=fusPay();
const fusOk=p=>(!p.cls||p.cls===P.cls)&&!hasF(p.id)&&p.fus.every(hasF);
/* höchstens eine je Aufstieg; wer mehrere offen hat, sieht sie der Reihe nach */
function fusOffer(){const L=FUS.filter(fusOk);if(!L.length)return null;P.fusO=(P.fusO||0)+1;return L[(P.fusO-1)%L.length]}
/* Teile, die in einer Verschmelzung aufgegangen sind, stehen nicht mehr einzeln da */
const perkIds=()=>{const a=[...new Set(P.perks)],in_=new Set(FUS.filter(x=>hasF(x.id)).flatMap(x=>x.fus));return a.filter(id=>!in_.has(id))};
function fusHint(p){if(p.fus)return T_("<br><span class=\"dim small\">Aus {0} und {1}. Beide wirken weiter.</span>",nmEN(PK(p.fus[0]).n),nmEN(PK(p.fus[1]).n));
 if(hasF(p.id))return'';const L=FUS.filter(x=>(!x.cls||x.cls===P.cls)&&x.fus.includes(p.id)&&!hasF(x.id)&&hasF(x.fus.find(i=>i!==p.id)));
 return L.length?`<br><span class="goldt small">✦ ${L.map(x=>{const o=nmEN(PK(x.fus.find(i=>i!==p.id)).n);return(meta.fusK||[]).includes(x.id)?T_("Verschmilzt mit {0} zu {1}",o,nmEN(x.n)):T_("Verschmilzt mit {0}",o)}).join(' · ')}</span>`:''}
function fusLearn(p){if(!p.fus||P.tut)return;const k=meta.fusK||(meta.fusK=[]);if(!k.includes(p.id)){k.push(p.id);saveMeta()}}
