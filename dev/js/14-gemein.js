/* ---------- Kreidebotschaften und gemeinsamer Stein ----------
   Nur mit Einwilligung (CFG.gem===1). Datenbank: tools/sql/gemein.sql. Ohne Netz, auf itch ohne Zugriff oder bei Ablehnung läuft alles örtlich weiter:
   Der Stein zählt dann nur die eigenen Tode, in der Kammer stehen feste Sätze.
   Gespeichert werden nur Stellen in KRA, KRW und KRE. Deshalb neue Einträge immer hinten anhängen, nie umsortieren. */
const KRA=[[0,"Vorsicht, {0}."],[0,"Hier wartet {0}."],[1,"Ich habe hier {0} verloren."],[1,"Ohne {0} wäre ich umgekehrt."],[0,"Mir fehlte nur {0}."],[1,"Vergesst {0} nicht."],[0,"Was bleibt, ist {0}."],[1,"Ich hätte {0} mitnehmen sollen."],[1,"Wer {0} findet, darf es keinem sagen."],[1,"Für {0} hat es gereicht."]];
const KRW=[["Geduld"],["Mut"],["Gold"],["ein Heiltrank","einen Heiltrank"],["ein Schlüssel","einen Schlüssel"],["eine Lüge"],["die Dunkelheit"],["ein Freund","einen Freund"],["Hoffnung"],["Gier"],["Heimweh"],["ein Umweg","einen Umweg"],["mein linker Stiefel","meinen linken Stiefel"],["warme Suppe"],["ein Plan","einen Plan"],["meine Würde"],["mein eigener Schatten","meinen eigenen Schatten"]];
const KRE=["","Haken.","Kein Strich.","Lacht ruhig.","Weiter.","Kehrt um.","Fragt nicht.","Grüßt Varga.","Es war die Mühe wert.","Beim nächsten Mal dann."];
const KRFEST=[[0,14,4],[2,12,3],[1,16,6],[6,10,0]];
function krW(a,b){const w=KRW[b];return T_(KRA[a][0]&&w[1]||w[0])}
function krTxt(m){const [a,b,c]=m;if(!KRA[a]||!KRW[b]||KRE[c]==null)return'';return T_(KRA[a][1],krW(a,b))+(KRE[c]?' '+T_(KRE[c]):'')}
/* Schwellen: at für alle zusammen, own für den, der allein zählt */
const GSTM=[{at:25,own:10,e:25},{at:100,own:25,e:0},{at:300,own:50,e:60},{at:1000,own:100,e:100},{at:3000,own:200,e:150}];
const GSTT=[
 ()=>T_("Der Stein ist heute wärmer als sonst. Varga legt die Hand darauf und nimmt sie gleich wieder weg. „So viele hat er jetzt geholt. Das merkt er sich.“ An seinem Fuß liegen Splitter, die gestern noch nicht da waren."),
 ()=>T_("In der Nacht hat es geknackt. Am Morgen ist unten im Stein eine Öffnung, hoch genug für einen, der sich bückt. Brenn leuchtet hinein. „Eine Kammer. Die Wände sind voll mit Kreide.“ Er lässt die Lampe sinken. „Das sind Sätze von unten. Hier oben hat die keiner hingeschrieben.“"),
 ()=>T_("In der Kammer brennt seit heute ein Licht. Angezündet hat es niemand. Darunter liegen Splitter, sauber auf einen Haufen geschoben."),
 ()=>T_("An der Rückwand der Kammer ist der Abdruck einer Hand erschienen. Jeder im Lager hat seine schon daran gehalten. Sie passt jedem."),
 ()=>T_("Brenn klebt keine neuen Seiten mehr in sein Buch. „Es geht nicht mehr zu“, sagt er. Der Stein ist in dieser Nacht eine Handbreit gewachsen.")];
const GEMK='tally_gem',GEMQ='tally_gq',GEMU='https://wciqrfwtjvqbrpdfqkxu.supabase.co/rest/v1/rpc/';
const GEM=(()=>{let g={};try{g=JSON.parse(localStorage.getItem(GEMK)||'{}')||{}}catch(e){}return{n:g.n>0?+g.n:0,m:Array.isArray(g.m)?g.m:[],t:0,busy:0}})();
const uuid4=()=>{try{return crypto.randomUUID()}catch(e){return'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^(Math.random()*16>>c/4)).toString(16))}};
const gemOn=()=>CFG.gem===1&&!!CFG.gemId;
async function gemCall(fn,arg){const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(GEMU+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:RPT.key},body:JSON.stringify(arg),signal:c.signal});if(!r.ok)throw Error('HTTP '+r.status);const x=await r.text();return x?JSON.parse(x):null}finally{clearTimeout(t)}}
function gemQ(){try{const q=JSON.parse(localStorage.getItem(GEMQ)||'[]');return Array.isArray(q)?q:[]}catch(e){return[]}}
function gemKeep(){lsPut(GEMK,()=>JSON.stringify({n:GEM.n,m:GEM.m}))}
/* Tode nachreichen (überstehen Funklöcher), offene Löschung nachholen, dann den Stand holen */
async function gemSync(force){if(GEM.busy)return;if(!CFG.gemDel&&(!gemOn()||(!force&&!gemQ().length&&Date.now()-GEM.t<6e5)))return;GEM.busy=1;const n0=GEM.n;
 try{if(CFG.gemDel){await gemCall('gemein_weg',{p_wer:CFG.gemDel});delete CFG.gemDel;cfgSave()}
  for(let q;gemOn()&&(q=gemQ()).length;){const id=q[0];await gemCall('stein_fall',{p_wer:CFG.gemId,p_id:id});if(!lsPut(GEMQ,()=>JSON.stringify(gemQ().filter(x=>x!==id))))break}
  if(gemOn()){const x=await gemCall('gemein_lesen',{p_bis:Math.max(meta.best||0,P?P.floor:0)+10});
   if(gemOn()&&x&&x.n>=0){GEM.n=Math.floor(+x.n)||0;GEM.m=(Array.isArray(x.m)?x.m:[]).filter(m=>Array.isArray(m)&&m[0]>0&&krTxt(m.slice(1)));GEM.t=Date.now();gemKeep()}}
 }catch(e){GEM.t=Date.now()-54e4}finally{GEM.busy=0}
 if(n0!==GEM.n&&campOn()&&S.screen==='hub'&&campCur()==='stein')render()}
function gemSet(on){CFG.gemAt=new Date().toISOString();if(on){CFG.gem=1;CFG.gemId=CFG.gemId||uuid4();GEM.t=0}else{if(CFG.gemId)CFG.gemDel=CFG.gemId;delete CFG.gemId;delete CFG.gemN;CFG.gem=0;GEM.n=0;GEM.m=[];try{localStorage.removeItem(GEMK);localStorage.removeItem(GEMQ)}catch(e){}}cfgSave();gemSync(1)}
/* Ein Tod für den Stein. Aufruf in endRun, nicht im Tutorial und nicht im Probeabstieg */
function gemFall(){if(!gemOn())return;CFG.gemN=(CFG.gemN||0)+1;cfgSave();const id=uuid4();lsPut(GEMQ,()=>JSON.stringify(gemQ().concat(id).slice(-20)));gemSync(1)}
const stOwn=()=>Math.max(0,(meta.deaths||0)-(meta.gemD0||0));
const stN=()=>gemOn()?GEM.n:stOwn();
const stAt=m=>gemOn()?m.at:m.own;
function stLvl(){const n=stN();return GSTM.filter(m=>n>=stAt(m)).length}
function stDue(){return(meta.runs||0)>=3&&stLvl()>(meta.stM||0)}
/* Botschaft auf dieser Etage: einmal je Etage gewürfelt (Math.random, damit Startwerte gleich bleiben) und in P gemerkt */
function krHere(){if(!P||P.tut||!(P.floor>0)||!gemOn())return'';if(!P.krM||P.krM.f!==P.floor){const c=GEM.m.filter(m=>m[0]===P.floor);P.krM={f:P.floor,m:c.length&&Math.random()<.5?pick0(c).slice(1):null}}
 const t=P.krM.m&&krTxt(P.krM.m);return t?`<p class="small kreide">„${t}“</p>`:''}
const pick0=a=>a[Math.floor(Math.random()*a.length)];
function krWrite(m){const f=P.floor;P.msgLeft=(P.msgLeft==null?2:P.msgLeft)-1;P.krM={f,m};log(T_("Du schreibst mit Kreide an die Wand: „{0}“",krTxt(m)),'sys');
 gemCall('kreide_neu',{p_wer:CFG.gemId,p_f:f,p_a:m[0],p_b:m[1],p_c:m[2]}).then(ok=>{if(!ok)throw 0}).catch(()=>{log(T_("Die Kreide hält nicht. Andere werden das nicht lesen."),'dim')})}
function krBtn(){if(!gemOn()||P.tut||!(P.floor>0)||(P.msgLeft!=null&&P.msgLeft<=0))return;
 btn(group(''),T_("✎ Botschaft an die Wand"),()=>{S.msgOpen=!S.msgOpen;S.fireOpen=false},{delay:80,dock:{i:'wall',t:T_("Botschaft"),on:S.msgOpen}});if(!S.msgOpen)return;
 const m=S.krS=S.krS||[0,0,0],g=group(T_("Was schreibst du an die Wand?"));g.parentElement.classList.add('pop');
 const sel=(i,l,o)=>`<select class="krs" data-i="${i}" aria-label="${l}">${o.map((t,k)=>`<option value="${k}"${k===m[i]?' selected':''}>${t}</option>`).join('')}</select>`;
 g.insertAdjacentHTML('beforebegin',`<p class="kreide krv">„${krTxt(m)}“</p>${sel(0,T_("Satzanfang"),KRA.map(x=>T_(x[1],'…')))}${sel(1,T_("Wort"),KRW.map(w=>T_(w[0])))}${sel(2,T_("Schluss"),KRE.map(t=>t?T_(t):'–'))}`);
 g.parentElement.querySelectorAll('.krs').forEach(s=>s.onchange=()=>{m[+s.dataset.i]=+s.value;g.parentElement.querySelector('.krv').textContent=`„${krTxt(m)}“`});
 btn(g,T_("Anschreiben"),()=>{S.msgOpen=false;krWrite(m.slice())},{delay:200,sub:T_("Andere lesen das auf dieser Etage, ohne deinen Namen")});btn(g,T_("Doch nicht"),()=>S.msgOpen=false)}
/* Lager, Tätigkeit „Stein“ */
function steinUI(){gemSync();const on=gemOn(),n=stN(),nx=GSTM.find(m=>n<stAt(m)),g=group(T_("Der Stein"));let h=`<div class="stz"><b>${n.toLocaleString(EN?'en-US':'de-DE')}</b><span>${on?T_("Mal hat der Stein jemanden zurückgeholt. Euch alle zusammengezählt, {0} Mal davon dich.",CFG.gemN||0):T_("Mal hat der Stein dich zurückgeholt, seit er zählt.")}</span></div>${nx?`<p class="dim small">${T_("Beim {0}. Mal tut sich wieder etwas.",stAt(nx).toLocaleString(EN?'en-US':'de-DE'))}</p>`:''}`;
 if((meta.stM||0)>=2){const L=GEM.m.filter(m=>m[0]<=(meta.best||0)).slice(0,4).map(m=>m.slice(1));h+=`<div class="gt">${T_("Die Kammer im Stein")}</div>${(on&&L.length?L:KRFEST).map(m=>`<p class="small kreide">„${krTxt(m)}“</p>`).join('')}`}
 g.insertAdjacentHTML('beforeend',`<div class="stw">${h}</div>`);
 if(!on)btn(g,T_("Mit den anderen zählen"),()=>{S.screen='gem'},{sub:T_("Gemeinsamer Stein und Kreidebotschaften")})}
/* Frage nach der Einwilligung, einmal nach dem ersten Tod und jederzeit über Lager › Stein oder die Einstellungen */
const SCR_GEM=()=>{const back=()=>{S.screen=S.gemRet||'hub';S.gemRet=null};
 scene(T_("<p class=\"gt\">Die anderen</p><p>Du bist nicht der Einzige, den der Stein zurückholt. Wenn du willst, zählt er deine Tode mit denen aller anderen Spieler zusammen. Bei runden Zahlen passiert im Lager etwas, für alle. Und ihr könnt einander unten mit Kreide Sätze an die Wand schreiben.</p><p class=\"dim small\">Dafür speichert das Spiel in einer Datenbank in Frankfurt: dass jemand gestorben ist, ohne Wer, Wo und Womit. Deine Kreidesätze mit Etage, 90 Tage lang. Dazu eine zufällige Kennung und gegen Missbrauch deine IP-Adresse, beide nur als Prüfwert, die IP höchstens zwei Tage. Kein Name, keine E-Mail-Adresse, keine Verbindung zu den Laufberichten. Abschalten kannst du es jederzeit in den Einstellungen, dann werden deine Kreidesätze gelöscht.</p>"));
 const g=group('');btn(g,T_("Einverstanden"),()=>{gemSet(1);back()},{sub:T_("Ich bin einverstanden, dass diese Daten dafür gespeichert werden")});btn(g,T_("Lieber allein"),()=>{gemSet(0);back()},{sub:T_("Der Stein zählt dann nur dich. Auch dabei passiert etwas.")})};
const gemAsk=()=>CFG.gem==null&&(meta.share===0||meta.share===1)&&(meta.deaths||0)>0&&meta.tut&&!localStorage.getItem(RUNSAVE);
/* Runde Zahl erreicht: eine Szene, Gabe erst beim Weitergehen, damit Neuladen nichts verschluckt */
const SCR_STEINM=()=>{const a=meta.stM||0,b=Math.max(a+1,stLvl()),e=GSTM.slice(a,b).reduce((s,m)=>s+m.e,0);
 scene(`<p class="gt">${T_("Der Stein · {0}",stAt(GSTM[b-1]).toLocaleString(EN?'en-US':'de-DE'))}</p><p>${GSTT[b-1]()}</p>${b>2&&a<2?`<p class="small">${T_("Unten im Stein ist seitdem eine Kammer. An ihren Wänden stehen Sätze von unten.")}</p>`:''}`);
 btn(group(''),T_("Weiter"),()=>{if((meta.stM||0)>=b)return;meta.stM=b;meta.essence+=e;scMark();if(e)sys(T_("Splitter am Stein: +{0} ✧",e));S.screen='hub'},{sub:e?`+${e} ✧`:''})};
