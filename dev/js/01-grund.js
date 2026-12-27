(function(){function fz(){try{var d=document.documentElement;d.style.zoom='';var sw=screen.width,iw=innerWidth;if(matchMedia('(pointer:coarse)').matches&&sw>0&&iw>sw*1.15){d.style.zoom=(iw/sw).toFixed(3)}}catch(e){}}fz();addEventListener('resize',fz);addEventListener('orientationchange',function(){setTimeout(fz,300)})})();
const $=s=>document.querySelector(s);
let _rng=Math.random;const R=()=>_rng(), ri=(a,b)=>Math.floor(R()*(b-a+1))+a, pick=a=>a[Math.floor(R()*a.length)];
const BAL={xpB:16,xpE:1.4,lh:3,laEvery:1,ia:.55,id:.25,ih:1.6,eh:1.042,ea:1.031,ed:.4,bb:3.6,bs:2.8};
const HC=(()=>{try{return localStorage.getItem('tally_slot')==='hc'}catch(e){return false}})(),SAVE=HC?'riss_meta_hc':'riss_meta_v1',RUNSAVE=HC?'riss_run_hc':'riss_run_v1',HCL=3;
/* Nur ein Tab spielt: Der zuletzt geöffnete trägt seine Nummer in TABK ein, alle anderen schreiben nichts mehr und zeigen einen Hinweis.
   TABX: 0 = dieser Tab spielt, 1 = gesperrt, 2 = Seite wird vom Browser nur vorgeladen. */
/* Gedämpfter Zufall (Pseudozufall, wie bei Dota): gleiche Trefferquote im Schnitt, aber kurze Pechsträhnen. Zähler je Art in P.prd (Neuladen-fest). */
const PRDC={};function prdC(p){if(PRDC[p])return PRDC[p];let lo=0,hi=p;for(let i=0;i<40;i++){const c=(lo+hi)/2;let s=0,q=1;for(let n=1;n<=400&&q>1e-9;n++){const pn=Math.min(1,c*n);s+=n*q*pn;q*=1-pn;if(pn>=1)break}if(1/s>p)hi=c;else lo=c}return PRDC[p]=(lo+hi)/2}
function prd(k,pct){const p=pct/100;if(!(p>0))return false;if(p>=1)return true;if(typeof P==='undefined'||!P||P.tut)return R()<p;const d=P.prd=P.prd||{},n=(d[k]||0)+1;if(R()<Math.min(1,prdC(Math.round(p*1000)/1000)*n)){d[k]=0;return true}d[k]=n;return false}
const TABK='tally_tab',TABID=Math.random().toString(36).slice(2,10);let TABX=0;
try{if(document.prerendering){TABX=2;document.addEventListener('prerenderingchange',()=>location.reload())}else{localStorage.removeItem(TABK);localStorage.setItem(TABK,TABID)}}catch(e){}
function tabOk(){if(TABX)return false;let v=null;try{v=localStorage.getItem(TABK)}catch(e){}if(!v||v===TABID)return true;tabLock();return false}
function tabLock(){if(TABX)return;TABX=1;try{clearInterval(window.QTI)}catch(e){}try{if(AU.ctx)AU.ctx.suspend()}catch(e){}try{if(K.on)koopClose(true)}catch(e){}
 const d=document.createElement('div');d.id='tablk';d.innerHTML=`<div><p class="gt">${T_("Das Spiel ist in einem anderen Tab offen")}</p><p>${T_("Damit sich die Spielstände nicht überschreiben, spielt immer nur ein Tab.")}</p><button class="btn big">${T_("Hier weiterspielen")}</button></div>`;d.querySelector('button').onclick=()=>location.reload();document.body.appendChild(d)}
addEventListener('storage',e=>{if(e.key===TABK)tabOk()});addEventListener('pageshow',tabOk);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tabOk()});
/* Speichern: mk liefert den Text. Ist der Gerätespeicher voll, fliegen erst alte Laufberichte raus, dann die Sicherungskopie. Hilft das nicht, steht oben ein Hinweis. */
const LSFREE=[()=>localStorage.removeItem('tally_rq'),()=>{meta.lastRun=null;if(P&&P.rl&&P.rl.length>320)P.rl.splice(20,P.rl.length-320)},()=>localStorage.removeItem(BAKK)];
function lsPut(k,mk){if(!tabOk())return false;for(let i=0;i<=LSFREE.length;i++){try{localStorage.setItem(k,mk());lsWarn(0);return true}catch(e){try{if(LSFREE[i])LSFREE[i]()}catch(x){}}}lsWarn(1);return false}
function lsWarn(on){let d=document.getElementById('svw');if(!on){if(d)d.remove();return}if(d||!document.body)return;d=document.createElement('div');d.id='svw';d.textContent=T_("⚠ Der Speicher ist voll. Dein Spielstand wird gerade nicht gesichert. Kopiere den Spielstand-Code in den Einstellungen, dann schaffe Platz auf dem Gerät.");document.body.appendChild(d)}
function slotSet(hc){try{if(hc)localStorage.setItem('tally_slot','hc');else localStorage.removeItem('tally_slot')}catch(e){}location.reload()}

/* ---------- Meta-Fortschritt ---------- */
function defMeta(){return {essence:0,up:{},classes:['krieger'],best:0,runs:0,kills:0,bosses:0,intro:false,tut:false,lore:[],elites:0,vaults:0,maxLvl:0,legend:0,bounty:[],quests:[],gold:0,pack:{},cbest:{},uniq:[],vq:0,vqPend:null,weekDone:null,mats:{},troph:{},armory:[],take:[],uqLvl:{},beast:{},deaths:0,scars:[],scarOffer:null,_ts:0}}
function metaMig(m){try{const b=m.beast||{};if(b['Joren, der Seilmann']!=null){b['Orm, der Knüpfer']=(b['Orm, der Knüpfer']||0)+b['Joren, der Seilmann'];delete b['Joren, der Seilmann']}}catch(e){}try{const q=m.npc&&m.npc.mott;if(q&&q.ask==='badge'){q.ask=[];q.badgeQ=1}}catch(e){}return m}
/* Sicherungskopie des Fortschritts: beim Laden und nach jedem Abstieg. Ist der Fortschritt nicht lesbar, wird sie geladen, die kaputte Fassung bleibt unter _bad liegen. */
const BAKK=SAVE+'_bak';let METAR=0;
function metaBak(){if(TABX||!meta.intro)return;try{localStorage.setItem(BAKK,JSON.stringify(Object.assign({},meta,{lastRun:null})))}catch(e){}}
function loadMeta(){let s=null;try{s=localStorage.getItem(SAVE);if(s)return metaMig(Object.assign(defMeta(),JSON.parse(s)))}catch(e){}
 if(s){METAR=1;try{localStorage.setItem(SAVE+'_bad',s)}catch(e){}try{const b=localStorage.getItem(BAKK);if(b){const m=metaMig(Object.assign(defMeta(),JSON.parse(b)));METAR=2;return m}}catch(e){}}return defMeta()}
function saveMeta(){meta._ts=Date.now();if(!lsPut(SAVE,()=>JSON.stringify(meta))&&TABX)return;cloudSave()}
let meta=loadMeta();if(!METAR)metaBak();
// Probelauf eines Kampfstils (10-probelauf): eigene, feste Werte ohne Training, Narben und Erinnerungen
const demoOn=()=>!!(P&&P.tut&&P.probe);
const ul=id=>demoOn()?0:meta.up[id]||0;

const UPG=[
{id:'vit',name:'Vitalität',desc:'+6 max. LP und +3 % max. LP · alle 5 Stufen zusätzlich +5 % · die Prozente wachsen mit allen späteren LP mit',cost:l=>Math.round(23*Math.pow(1.22,l)),max:20},
{id:'str',name:'Stärke',desc:'+1 Angriff und +2 % Angriff · alle 5 Stufen zusätzlich +3 % · die Prozente wachsen mit Waffe und Stufen mit',cost:l=>Math.round(27*Math.pow(1.24,l)),max:20},
{id:'def',name:'Zähigkeit',desc:'+1 Verteidigung und −1,5 % erlittener Schaden',cost:l=>Math.round(30*Math.pow(1.27,l)),max:15},
{id:'crit',name:'Präzision',desc:'+2 % Krit-Chance (über 75 %: mehr Krit-Schaden)',cost:l=>Math.round(53*Math.pow(1.35,l)),max:10},
{id:'trank',name:'Alchemie',desc:'+1 Heiltrank zum Start',cost:l=>Math.round(60*Math.pow(2.2,l)),max:3},
{id:'gier',name:'Gier',desc:'+15 % Gold',cost:l=>Math.round(23*Math.pow(1.25,l)),max:10},
{id:'seele',name:'Seelenband',desc:'+10 % Seelensplitter',cost:l=>Math.round(53*Math.pow(1.3,l)),max:10},
{id:'glueck',name:'Glück',desc:l=>T_("Beute {0} % · Selten+ {1} %",22+(l+1)*2,Math.round(20+(l+1)*1.8)),cost:l=>Math.round(38*Math.pow(1.28,l)),max:10},
{id:'wahl',name:'Weitblick',desc:'+1 Auswahl beim Aufstieg',cost:l=>375,max:1},
];
const CLS={
krieger:{name:'Krieger',hp:70,atk:5,def:3,crit:3,cost:0,desc:'Robust und standhaft',fav:['hammer','schwert'],pass:{n:'Bollwerk',d:'Abwehren blockt 70 %, der nächste Angriff danach macht +40 % · Eiserne Wucht: jeder Punkt Verteidigung gibt +1 % Schaden (bis +60 %)'},skill:{name:'Schildschlag',cd:3,desc:'125 % Schaden, betäubt 1 Runde (Bosse: 70 %)'}},
klinge:{name:'Klingentänzer',hp:52,atk:7,def:0,crit:25,cost:60,desc:'Schnell, tödliche Krits',fav:['dolch','saebel'],pass:{n:'Rhythmus',d:'Jeder Treffer in Folge +6 % Krit (bis 5×), ein Treffer gegen dich bricht die Serie · 10 % Ausweichen'},skill:{name:'Wirbelklinge',cd:4,desc:'3 Hiebe à 80 %, jeder mit +15 % Krit-Chance'}},
magier:{name:'Runenmagier',hp:50,atk:5,def:0,crit:5,cost:150,desc:'Zerbrechlich, aber verheerend',fav:['stab','speer'],pass:{n:'Runenschild',d:'Jeder Kampf beginnt mit einem Schild aus 25 % deiner LP · normale Angriffe laden die Fähigkeit schneller · Überladung: greifst du an, obwohl Runenfeuer bereit ist, wird es um 20 % stärker (bis 3×)'},skill:{name:'Runenfeuer',cd:3,desc:'210 %, ignoriert Rüstung, verbrennt'}},
blut:{name:'Blutritter',hp:60,atk:6,def:1,crit:8,cost:300,desc:'Lebt vom Blut seiner Feinde',fav:['sense','axt'],pass:{n:'Blutdurst',d:'5 % Lebensraub · unter 50 % LP +25 % Schaden · Heiltränke wirken nur zu 70 % · Blutreserve: Heilung über die volle LP hinaus wird gespeichert (bis 25 % LP) und beim nächsten Treffer als Zusatzschaden entladen'},skill:{name:'Blutpakt',cd:4,desc:'200 % Schaden, heilt um 50 % davon'}},
};
const RANKS=[[45,'Grundläufer'],[30,'Ankermeister'],[20,'Tiefengänger'],[12,'Pfadgänger'],[5,'Geselle'],[0,'Novize']];
const RANG=[
{n:'Novize',s:'◇',c:'#9a968c'},
{n:'Geselle',s:'◈',c:'#c98f5c',f:5,un:'Ordensaufträge: Varga gibt dir vor jedem Abstieg einen Auftrag. Erfüllst du ihn, gibt es Seelensplitter.',
 t:'Oben am Stein wartet Varga schon. Sie packt deine Hand und presst sie auf den Stein. Es zischt. Als sie loslässt, ist ein Zeichen in deine Narbe gebrannt.',v:'„Geselle. Ab jetzt arbeitest du für mich. Vor jedem Abstieg sag ich dir, was ich von unten brauche.“',o:'Was ich unten finde, bringe ich dem Orden.',l:'Die ersten Gesellen waren Bergleute aus Aschwald. Nach dem Abgrund gesucht hat keiner. Er ging eines Morgens einfach unter ihrem Bergwerk auf.'},
{n:'Pfadgänger',s:'◆',c:'#d4dde6',f:10,un:'Hilds Meisterarbeit: Hild schmiedet dir jetzt auch legendäre Ausrüstung.',
 t:'Hild kommt aus der Schmiede, die Hände noch schwarz. Sie legt dir einen Eisenring ums Handgelenk, noch warm vom Amboss.',v:'„Bring mir Wächterkerne“, sagt sie. „Dann schmiede ich dir was, von dem sie unten noch lange reden.“',o:'Ich markiere den Weg für die, die nach mir kommen.',l:'Pfadgänger haben früher Seile gespannt und Zeichen in den Fels geritzt. Viele sind noch da. Manche zeigen mit Absicht in die falsche Richtung.'},
{n:'Tiefengänger',s:'✦',c:'#6fb3ff',f:20,un:'Ordensschreine: Ab Etage 12 stößt du manchmal auf einen alten Schrein, der dich für den Rest des Abstiegs segnet.',
 t:'Diesmal wartet Varga allein am Stein. Sie hängt dir einen Anhänger aus Grabsilber um.',v:'„Weiter unten stehen Schreine, für die von der zweiten Expedition, die nicht wiederkamen. Sie kennen das Zeichen auf deiner Hand.“',o:'Ich gehe tiefer als die anderen und bleibe nicht unten.',l:'Die Schreine stammen aus der zweiten Expedition. Jeder gehört einem Gefallenen. Wer dort betet, hört manchmal einen Namen.'},
{n:'Ankermeister',s:'✶',c:'#b98bff',f:30,un:'Ankersprung: Du kannst direkt auf Etage 11 einsteigen, mit Stufe 7 und Ausrüstung aus der Tiefe.',
 t:'Als du zurückkommst, steht das halbe Lager um den Stein. Varga zieht ihr Messer und ritzt deinen Namen in den Stein, direkt unter die der ersten Expedition.',v:'„Ankermeister. Du darfst springen, an den Seilen vorbei bis in die Krypta. Viele überleben den ersten Sprung nicht.“',o:'Wer neben mir fällt, den hole ich wieder hoch.',l:'Früher durften nur Ankermeister Verschollene zurückholen. Es heißt, der Stein hört auf sie.'},
{n:'Grundläufer',s:'✷',c:'#ff9d4d',f:50,un:'Vargas Klinge: Varga gibt dir ihr eigenes Schwert. Es liegt in der Waffenkammer.',
 t:'Varga sitzt am Feuer, auf den Knien etwas Langes in altem Leder.',v:'„Das Schwert hab ich seit der zwölften Etage nicht mehr angefasst.“ Sie hält es dir hin. „Jetzt gehört es dir.“',o:'Ich habe den Grund gesehen und den Rückweg gefunden.',l:'Vor dir hat keiner diesen Rang getragen. Wer es bis zum Grund schaffte, kam nicht zurück. Varga sagt, der Stein hat sie behalten.'}];
const TRIALB=['Brakk, der Grubenoger','Goblinhäuptling Krag','Der Knochenkönig','Ignaroth, Herr der Glut','Das Namenlose'];
const rankOf=b=>{let n=RANG[0].n;for(const x of RANG)if(x.f&&b>=x.f)n=x.n;return n};
const myRank=()=>RANG[meta.rank||0];
const rankBadge=(i=meta.rank||0)=>`<b class="rbadge" style="color:${RANG[i].c}">${RANG[i].s} ${RANG[i].n}</b>`;
function rankInit(){if(meta.rank==null){const o=[[45,5],[30,4],[20,3],[12,2],[5,1],[0,0]].find(x=>(meta.best||0)>=x[0]);meta.rank=o[1];saveMeta()}}
const WHISP=['Wenn du die Hand auf den Stein legst, flüstert er. Heute ist es ein Name, den du nicht kennst.','Der Stein flüstert in der Nacht. Brenn hat sich Wachs in die Ohren gestopft.','Die Adern im Stein pulsieren langsamer als früher. Als würde er nachdenken.','Am Feuer erzählt jemand, der Stein habe deinen Namen gesagt. Zweimal.'];
const VRANK=['','„Na, Geselle. Hast du deinen Auftrag gelesen?“','„Hild redet nur noch von dir. Bring ihr endlich Kerne, sonst hört sie nicht auf.“','„Wenn du einen Schrein findest, sag einen Namen. Egal welchen.“','„Die Neuen gucken dich an, als wärst du schon tot. Nimm es als Kompliment.“','„Grundläufer. Ich hätte nicht gedacht, dass ich das noch mal zu jemandem sage.“'];
const CON={
tief:{t:n=>T_("Erreiche Etage {0}",n),n:()=>Math.max(4,Math.round(meta.best*.75)),r:n=>10+n*2,ok:c=>P.floor>=c.n},
kills:{t:n=>T_("Besiege {0} Gegner",n),n:()=>10+Math.round(meta.best/2),r:n=>8+n,ok:c=>P.kills>=c.n},
elite:{t:n=>T_("Besiege {0} Elites",n),n:()=>2+Math.floor(meta.best/15),r:n=>14*n,ok:c=>(P.eliteK||0)>=c.n},
still:{t:n=>T_("Erreiche Etage {0}, ohne am Feuer zu rasten",n),n:()=>Math.max(4,Math.round(meta.best*.5)),r:n=>12+n*2,ok:c=>P.floor>=c.n&&!P.rests},
gold:{t:n=>T_("Trag {0} Gold auf einmal bei dir",n),n:()=>60+meta.best*6,r:n=>15+Math.round(n/12),ok:c=>P.gold>=c.n},
durst:{w:1,t:n=>T_("Erreiche Etage {0}, ohne einen Heiltrank zu trinken",n),n:()=>Math.max(4,Math.round(meta.best*.4)),r:n=>24+n*4,ok:c=>P.floor>=c.n&&!P.potU},
fremd:{w:1,t:n=>T_("Erreiche Etage {0} mit einem anderen Kampfstil als beim letzten Mal",n),n:()=>Math.max(4,Math.round(meta.best*.5)),r:n=>24+n*4,ok:c=>P.floor>=c.n&&!!c.lc&&P.cls!==c.lc}};
const CONFL=['tief','still','durst','fremd'];
function conNew(w){const ks=Object.keys(CON).filter(k=>w?CON[k].w&&(k!=='fremd'||(meta.conCls&&(meta.classes||[]).length>=2)):!CON[k].w),id=pick(ks),n=CON[id].n();return {id,n,r:CON[id].r(n),w:w?1:0}}
function contractTick(){const c=P&&P.contract;if(!c||c.done||P.tut)return;if(CON[c.id].ok(c)){c.done=true;meta.essence+=c.r;saveMeta();const f=P.inFight;P.inFight=0;sys(`${c.w?T_("Vargas Wette gewonnen"):T_("Ordensauftrag erfüllt")}: ${CON[c.id].t(c.n)}. +${c.r} ✧`);P.inFight=f;try{P.winB=(P.winB||[]).concat([[`✦ ${c.w?T_("Vargas Wette gewonnen"):T_("Ordensauftrag erfüllt")}. +${c.r} ✧`,'good',1]]).slice(-4)}catch(e){}}}
function roomBquest(){room(T_("Eine Wand, von oben bis unten voller Striche, immer vier und einer quer, neben jeder Reihe ein Name. Ein paar davon hast du in Brenns Buch gelesen."),()=>[{l:T_("Die Namen abschreiben"),fn:()=>{P.bqFound=true;log(T_("Ganz unten steht deiner. Daneben noch kein Strich."),'sys');next()}}],'bquest')}
function roomAltar(){P.altN=(P.altN||0)+1;const noG=!['weapon','armor','helm','gloves','jewel'].some(k=>P[k]&&!P[k].uq&&(P[k].r||0)<3);if((meta.rank||0)>=3&&!P.shrine&&R()<.35){P.shrine=1;return roomSchrein()}const i=noG?0:pick(ALTEV);EVENTS[i]();if(S.screen==='room')S.roomKey='ev'+i}
function roomSchrein(){try{smp('hum',.4)}catch(e){}room(T_("Ein Schrein aus schwarzem Stein, halb unter Geröll begraben. Auf dem Sockel das Zeichen des Ordens. Als du näher kommst, glimmt das Zeichen auf deiner Hand."),()=>[
{l:T_("Segen der Klinge"),sub:T_("+{0} Angriff für diesen Abstieg",trainV()*3),fn:()=>{P.bonus.atk+=trainV()*3;log(T_("Der Stein wird warm unter deiner Hand. Deine Waffe fühlt sich plötzlich leichter an."),'good');next()}},
{l:T_("Segen des Ankers"),sub:T_("Volle LP und +2 Heiltränke"),fn:()=>{heal(maxHp());gainPot(2);log(T_("Du atmest durch. Zum ersten Mal seit Stunden tut nichts mehr weh."),'good');next()}},
{l:T_("Segen der Gefallenen"),sub:T_("+1 Schlüssel und ein Beutel Gold"),fn:()=>{P.keys++;const g=goldAmt(4);P.gold+=g;log(T_("Unter dem Sockel liegt ein Beutel, den jemand hier versteckt hat. +{0} Gold, +1 Schlüssel",g),'goldt');next()}}],'schrein')}

