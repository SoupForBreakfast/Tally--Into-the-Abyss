/* ---------- Gemeinsamer Stein ----------
   Zählt die Tode aller Spieler, nur mit Einwilligung (CFG.gem===1). Datenbank: tools/sql/gemein.sql. Ohne Netz oder bei Ablehnung läuft alles örtlich weiter:
   Der Stein zählt dann nur die eigenen Tode und löst dieselben Szenen aus. */
/* Feste Sätze an den Wänden der Kammer */
const KAMW=()=>[T_("Mir fehlte nur ein Plan. Weiter."),T_("Ich habe hier meinen linken Stiefel verloren. Lacht ruhig."),T_("Hier wartet mein eigener Schatten. Fragt nicht."),T_("Was bleibt, ist Heimweh.")];
/* Schwellen: at für alle zusammen, own für den, der allein zählt */
const GSTM=[{at:25,own:10,e:25},{at:100,own:25,e:0},{at:300,own:50,e:60},{at:1000,own:100,e:100},{at:3000,own:200,e:150}];
const GSTT=[
 ()=>T_("Der Stein ist heute wärmer als sonst. Varga legt die Hand darauf und nimmt sie gleich wieder weg. „So viele hat er jetzt geholt. Das merkt er sich.“ An seinem Fuß liegen Splitter, die gestern noch nicht da waren."),
 ()=>T_("In der Nacht hat es geknackt. Am Morgen ist unten im Stein eine Öffnung, hoch genug für einen, der sich bückt. Brenn leuchtet hinein. „Eine Kammer. Die Wände sind voll mit Kreide.“ Er lässt die Lampe sinken. „Das sind Sätze von unten. Hier oben hat die keiner hingeschrieben.“"),
 ()=>T_("In der Kammer brennt seit heute ein Licht. Angezündet hat es niemand. Darunter liegen Splitter, sauber auf einen Haufen geschoben."),
 ()=>T_("An der Rückwand der Kammer ist der Abdruck einer Hand erschienen. Jeder im Lager hat seine schon daran gehalten. Sie passt jedem."),
 ()=>T_("Brenn klebt keine neuen Seiten mehr in sein Buch. „Es geht nicht mehr zu“, sagt er. Der Stein ist in dieser Nacht eine Handbreit gewachsen.")];
const GEMK='tally_gem',GEMQ='tally_gq',GEMU='https://wciqrfwtjvqbrpdfqkxu.supabase.co/rest/v1/rpc/';
const GEM=(()=>{let g={};try{g=JSON.parse(localStorage.getItem(GEMK)||'{}')||{}}catch(e){}return{n:g.n>0?+g.n:0,t:0,busy:0}})();
const uuid4=()=>{try{return crypto.randomUUID()}catch(e){return'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^(Math.random()*16>>c/4)).toString(16))}};
const gemOn=()=>CFG.gem===1;
async function gemCall(fn,arg){const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(GEMU+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:RPT.key},body:JSON.stringify(arg),signal:c.signal});if(!r.ok)throw Error('HTTP '+r.status);const x=await r.text();return x?JSON.parse(x):null}finally{clearTimeout(t)}}
function gemQ(){try{const q=JSON.parse(localStorage.getItem(GEMQ)||'[]');return Array.isArray(q)?q:[]}catch(e){return[]}}
function gemKeep(){lsPut(GEMK,()=>JSON.stringify({n:GEM.n}))}
/* Tode nachreichen (überstehen Funklöcher), dann den Stand holen */
async function gemSync(force){if(GEM.busy)return;if(!gemOn()||(!force&&!gemQ().length&&Date.now()-GEM.t<6e5))return;GEM.busy=1;const n0=GEM.n;
 try{for(let q;gemOn()&&(q=gemQ()).length;){const id=q[0];await gemCall('stein_fall',{p_id:id});if(!lsPut(GEMQ,()=>JSON.stringify(gemQ().filter(x=>x!==id))))break}
  if(gemOn()){const x=await gemCall('stein_lesen',{});if(gemOn()&&x>=0&&x!==null){GEM.n=Math.floor(+x)||0;GEM.t=Date.now();gemKeep()}}
 }catch(e){GEM.t=Date.now()-54e4}finally{GEM.busy=0}
 if(n0!==GEM.n&&campOn()&&S.screen==='hub'&&campCur()==='stein')render()}
function gemSet(on){CFG.gemAt=new Date().toISOString();CFG.gem=on?1:0;if(!on){delete CFG.gemN;GEM.n=0;try{localStorage.removeItem(GEMK);localStorage.removeItem(GEMQ)}catch(e){}}cfgSave();GEM.t=0;gemSync(1)}
/* Ein Tod für den Stein. Aufruf in endRun, nicht im Tutorial und nicht im Probeabstieg */
function gemFall(){if(!gemOn())return;CFG.gemN=(CFG.gemN||0)+1;cfgSave();const id=uuid4();lsPut(GEMQ,()=>JSON.stringify(gemQ().concat(id).slice(-20)));gemSync(1)}
const stOwn=()=>Math.max(0,(meta.deaths||0)-(meta.gemD0||0));
const stN=()=>gemOn()?GEM.n:stOwn();
const stAt=m=>gemOn()?m.at:m.own;
function stLvl(){const n=stN();return GSTM.filter(m=>n>=stAt(m)).length}
function stDue(){return(meta.runs||0)>=3&&stLvl()>(meta.stM||0)}
/* Lager, Tätigkeit „Stein“ */
function steinUI(){gemSync();const on=gemOn(),n=stN(),nx=GSTM.find(m=>n<stAt(m)),g=group(T_("Der Stein"));let h=`<div class="stz"><b>${n.toLocaleString(EN?'en-US':'de-DE')}</b><span>${on?T_("Mal hat der Stein jemanden zurückgeholt. Euch alle zusammengezählt, {0} Mal davon dich.",CFG.gemN||0):T_("Mal hat der Stein dich zurückgeholt, seit er zählt.")}</span></div>${nx?`<p class="dim small">${T_("Beim {0}. Mal tut sich wieder etwas.",stAt(nx).toLocaleString(EN?'en-US':'de-DE'))}</p>`:''}`;
 if((meta.stM||0)>=2)h+=`<div class="gt">${T_("Die Kammer im Stein")}</div>${KAMW().map(t=>`<p class="small kreide">„${t}“</p>`).join('')}`;
 g.insertAdjacentHTML('beforeend',`<div class="stw">${h}</div>`);
 if(!on)btn(g,T_("Mit den anderen zählen"),()=>{S.screen='gem'},{sub:T_("Zeigt erst, was dafür gespeichert wird")})}
/* Frage nach der Einwilligung, einmal nach dem ersten Tod und jederzeit über Lager › Stein oder die Einstellungen */
const SCR_GEM=()=>{const back=()=>{S.screen=S.gemRet||'hub';S.gemRet=null};
 scene(T_("<p class=\"gt\">Die anderen</p><p>Du bist nicht der Einzige, den der Stein zurückholt. Wenn du willst, zählt er deine Tode mit denen aller anderen Spieler zusammen. Bei runden Zahlen passiert im Lager etwas, für alle.</p><p class=\"dim small\">Dafür speichert das Spiel in einer Datenbank in Frankfurt eine Gesamtzahl und zu jedem Tod acht Tage lang eine Zufallsnummer mit Zeitpunkt, damit keiner doppelt zählt. Nicht, wer du bist, wo oder woran du gestorben bist. Gegen Missbrauch wird aus deiner IP-Adresse ein Prüfwert gebildet und nach höchstens zwei Tagen gelöscht. Keine Verbindung zu den Laufberichten. Abschalten kannst du es jederzeit in den Einstellungen.</p>"));
 const g=group('');btn(g,T_("Einverstanden"),()=>{gemSet(1);back()},{sub:T_("Ich bin einverstanden, dass diese Daten dafür gespeichert werden")});btn(g,T_("Lieber allein"),()=>{gemSet(0);back()},{sub:T_("Der Stein zählt dann nur dich. Auch dabei passiert etwas.")})};
const gemAsk=()=>CFG.gem==null&&(meta.share===0||meta.share===1)&&(meta.deaths||0)>0&&(meta.runs||0)>=4&&meta.tut&&!localStorage.getItem(RUNSAVE);
/* Runde Zahl erreicht: eine Szene, Gabe erst beim Weitergehen, damit Neuladen nichts verschluckt */
const SCR_STEINM=()=>{const a=meta.stM||0,b=Math.max(a+1,stLvl()),e=GSTM.slice(a,b).reduce((s,m)=>s+m.e,0);
 scene(`<p class="gt">${T_("Der Stein · {0}",stAt(GSTM[b-1]).toLocaleString(EN?'en-US':'de-DE'))}</p><p>${GSTT[b-1]()}</p>${b>2&&a<2?`<p class="small">${T_("Unten im Stein ist seitdem eine Kammer. An ihren Wänden stehen Sätze von unten.")}</p>`:''}`);
 btn(group(''),T_("Weiter"),()=>{if((meta.stM||0)>=b)return;meta.stM=b;meta.essence+=e;scMark();if(e)sys(T_("Splitter am Stein: +{0} ✧",e));S.screen='hub'},{sub:e?`+${e} ✧`:''})};
