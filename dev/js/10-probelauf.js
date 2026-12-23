/* ---------- Probelauf: abgeschlossene Vorführung eines Kampfstils in der Übungsgrube ----------
   Läuft als Tutorial (P.tut) mit P.probe = Kampfstil; beides zusammen heißt demoOn() (01-grund).
   Feste Werte und geliehene Ausrüstung, ohne Training, Narben und Erinnerungen. Man kann nicht sterben,
   es zählt nichts mit und nichts kommt mit. Vier Etagen: Kampf, Waffenwahl, Elite, Wächter.
   Ein alter Abstieg mit P.probe ohne P.tut (vor dem Umbau begonnen) läuft normal zu Ende. */
const DEMOB=4;
const DEMO={
klinge:{hp:85,atk:10,def:2,crit:25,w:'saebel',w2:['dolch','saebel'],a:'leder',pk:['b_flow','b_step','b_cut'],
 en:{1:{hp:85,atk:13,def:0},3:{hp:200,atk:17,def:2},4:{hp:300,atk:18,def:3}}},
magier:{hp:85,atk:10,def:1,crit:5,w:'stab',w2:['stab','speer'],a:'robe',pk:['m_wall','m_glut','m_echo'],
 en:{1:{hp:90,atk:14,def:0},3:{hp:220,atk:17,def:8},4:{hp:340,atk:18,def:12}}},
blut:{hp:100,atk:10,def:2,crit:8,w:'axt',w2:['sense','axt'],a:'kette',pk:['r_pakt','r_durst','r_last'],
 en:{1:{hp:95,atk:22,def:0},3:{hp:200,atk:22,def:2},4:{hp:360,atk:20,def:3}}}
};
const DEMOE={1:{name:'Alter Goblin',base:'Goblin'},3:{name:'Grubenkobold',base:'Kobold'},4:{name:'Grubenwächter',base:'Goblinhäuptling Krag'}};
function demoEnemy(){return Object.assign({heavyEvery:3,mechs:null,xp:0,ess:0,pure:1},DEMOE[P.floor],DEMO[P.probe].en[P.floor])}
function demoGo(id){const c=DEMO[id];meta.probe=meta.probe||{};meta.probe[id]=1;try{unlock(PRBK[id])}catch(e){}saveMeta();
newRun(id);P.tut=true;P.probe=id;P.baseHp=c.hp;P.baseAtk=c.atk;P.baseDef=c.def;P.baseCrit=c.crit;P.potions=2;
P.weapon=buildItem('w',c.w,1,3,1.3);P.armor=buildItem('a',c.a,1,3,1.3);P.hp=maxHp();S.queue=[];logs=[];
log(T_("{0} bringt dich zu der Grube hinter dem Lager und drückt dir eine Waffe in die Hand. „Geliehen. Hier unten stirbt keiner, dafür bin ich da.“",PROBE[id].who));goDoors()}
function demoLeave(){clearRun();P=null;E=null;S.queue=[];S.vline=null;S.prevScreen=null;S.screen='hub'}
function demoQuit(g){btn(g,T_("Probelauf abbrechen"),demoLeave,{sub:T_("Zurück ins Lager · du kannst ihn jederzeit wiederholen"),delay:300})}
// Zwei legendäre Waffen zur Wahl. Die gewählte wird sofort angelegt.
function roomDemo(){const c=DEMO[P.probe];if(!P.demoW)P.demoW=c.w2.map(t=>Object.assign(buildItem('w',t,3,6,1.6),{crit:0,ls:0}));
room(T_("{0} schlägt ein Tuch auf. Zwei Waffen liegen darin, beide besser als die in deiner Hand. „Such dir eine aus.“",PROBE[P.probe].who),()=>P.demoW.map(it=>({l:nmEN(it.name),sub:T_("Angriff {0}",it.atk)+' · '+nmEN(WT[it.type].d),fn:()=>{P.weapon=it;P.hp=maxHp();log(T_("Du nimmst {0}. {1} verbindet dir die Schrammen, du bist wieder bei vollen LP.",nmEN(it.name),PROBE[P.probe].who),'good');next()}})),'probew')}
// Nur Fähigkeiten des Kampfstils, jede höchstens einmal
function demoPerks(title){S.screen='perks';S.ptitle=title;S.choices=DEMO[P.probe].pk.filter(id=>!P.perks.includes(id)).map(id=>({id,r:Math.max(2,PK(id).minR||0)}))}
function demoWin(){const f=P.floor;P.hp=Math.max(P.hp,Math.round(maxHp()*(P.cls==='blut'?.7:1)));
if(f===DEMOB){sys(T_("Der Probelauf ist geschafft."));S.queue.push({k:'story',id:'probez_'+P.probe});return}
S.queue.push({k:'perks',t:T_("Eine Fähigkeit deines Kampfstils")});if(f===DEMOB-1)S.queue.push({k:'weg'})}
function demoFall(){P.hp=maxHp();P.burn=0;P.poison=0;log(T_("{0} zieht dich aus der Reichweite und stellt dich wieder auf die Füße. Volle LP, der Kampf geht weiter.",PROBE[P.probe].who),'sys');if(!P.demoF){P.demoF=1;log(nmEN(PRBL[P.probe].t),'sys')}return false}
function demoHint(){const f=P.floor,c=P.cls;let h='';
if(S.screen==='doors')h=f===0?T_("Fang klein an. Der Erste ist alt und langsam."):f===1?T_("Nicht schlecht. Komm, ich hab was für dich."):f===2?T_("Der Nächste hält mehr aus. Genau richtig zum Ausprobieren."):T_("Der Letzte ist der Große. Zeig mir alles auf einmal.");
else if(S.screen==='perks')h=T_("Die gibt es nur für unseren Kampfstil. Nimm, was dir gefällt.");
else if(S.screen==='room')h=S.roomKey==='weg'?T_("Den Weg wählst du sonst erst hinter dem ersten Torwächter. Probier einen aus."):T_("Beide passen zu uns. Falsch machst du nichts.");
else if(S.screen==='combat'&&E){const e=E,warn=!e.stun&&(e.turn+1)%e.heavyEvery===0,low=P.hp<maxHp()*.35&&P.potions>0,rdy=P.cd===0;
if(c==='klinge')h=warn?T_("Er holt aus. Geh in <b>Deckung</b>. Ein Treffer, und dein Rhythmus ist weg."):low?T_("Du blutest. Trink was, dann tanz weiter."):rdy?hasG('schatten')?T_("Jetzt die <b>Wirbelklinge</b>. Ein Hieb, der sitzt, und dem nächsten Schlag weichst du aus."):T_("Jetzt die <b>Wirbelklinge</b>. Jeder Hieb macht den nächsten Krit wahrscheinlicher."):(P.rhy||0)>=2?T_("Siehst du den Rhythmus? Dranbleiben, solange er dich nicht trifft."):T_("Schlag weiter und bau den Rhythmus wieder auf. Die Wirbelklinge kommt gleich.");
else if(c==='magier')h=warn?T_("Er holt aus. <b>Deckung</b>, auch mit Schild."):low?T_("Das war knapp. Trink, bevor du weiterdenkst."):rdy&&((P.ovl||0)>=2||!(P.rsh>0))?T_("Nicht länger warten. <b>Runenfeuer</b>, jetzt."):rdy?T_("Noch hält dein Schild. Greif normal an, obwohl das Runenfeuer bereit ist, dann staut es sich und brennt stärker."):T_("Jeder normale Angriff lädt die Rune schneller. Lass ihn derweil brennen.");
else h=warn?T_("Der wird groß. Den nimmst du in <b>Deckung</b>, nicht mit dem Gesicht."):rdy&&!low&&hasG('opfer')?T_("Dein <b>Blutpakt</b> heilt nicht mehr, er schlägt nur noch zu. Also warte nicht."):P.hp<maxHp()*.5&&rdy?T_("Unter der Hälfte schlägst du härter. <b>Blutpakt</b>, und du hast dein Blut zurück."):low?T_("Trink. Aber nur den einen Schluck, den Rest holst du dir bei ihm."):P.hp<maxHp()*.5?T_("Jetzt bist du durstig. Schlag zu, jeder Treffer trifft härter und heilt dich."):rdy?T_("Noch bist du satt. Heb dir den Blutpakt auf, bis es wehtut."):T_("Schlag weiter. Ein bisschen kommt mit jedem Treffer zurück.")}
return h?`<div class="hint"><b>${PROBE[P.probe].who}:</b> ${h}</div>`:''}
const DEMOZ={klinge:['Ilka wischt ihre Klingen ab, erst die eine, dann die andere. „Du trittst noch zu fest auf. Aber du bist stehen geblieben, als er lag, und nicht vorher. Das können die wenigsten.“','„Waffe und Tricks bleiben bei mir. Den Rest bringt dir Varga bei, wenn du willst.“'],
magier:['Oswin stützt sich auf seinen Stock und betrachtet den Ruß an der Wand. „Ordentlich. Ein wenig schief, aber es hat gebrannt.“','„Die Runen nehme ich wieder mit. Eigene bekommst du bei Varga. Sie versteht nichts davon, aber sie hat meine Aufzeichnungen.“'],
blut:['Sabeth reicht dir ein Tuch. „Das meiste ist nicht deins. So soll es sein.“','„Die Waffe gibst du mir zurück. Wenn du öfter satt werden willst, rede mit Varga.“']};
// Nach der letzten Seite: lernen, wiederholen oder gehen. Die Kerbe gibt es einmal, wie früher am Ende des Probe-Abstiegs.
function demoDone(id){if(meta.probeOpen===id)meta.probeOpen=null;meta.kerb=meta.kerb||{};if(!meta.kerb.probe)meta.kerb.probe=1;saveMeta();demoLeave()}
for(const id in DEMOZ)STORIES['probez_'+id]={p:()=>DEMOZ[id],end:()=>{const c=CLS[id],own=meta.classes.includes(id),miss=c.cost-meta.essence,o=[];
if(!own&&miss<=0)o.push({l:T_("Kampfstil lernen: {0}",nmEN(c.name)),sub:`<span class="c-ess">${c.cost} ✧</span>`,fn:()=>{demoDone(id);meta.essence-=c.cost;meta.classes.push(id);saveMeta();sys(T_("Neuer Kampfstil: {0}. {1} nickt dir zu.",nmEN(c.name),PROBE[id].who))}});
o.push({l:T_("Noch einmal"),sub:T_("Probelauf von vorn, vielleicht mit dem anderen Weg"),fn:()=>{demoDone(id);demoGo(id)}},{l:T_("Zurück ins Lager"),sub:own?'':miss>0?T_("Der Kampfstil kostet {0} ✧, dir fehlen noch {1}. Du findest ihn im Bereich Rüsten unter Kampfstile.",c.cost,miss):T_("Lernen kannst du ihn auch später, im Bereich Rüsten unter Kampfstile"),fn:()=>demoDone(id)});return o}};
