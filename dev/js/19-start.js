txApply();try{txWatch()}catch(e){}
/* ---------- Start ---------- */
(function(){try{if(meta.gbInit==null){meta.gbPend=(meta.gwin||[]).filter(f=>GB[f]);meta.gbInit=1;saveMeta()}}catch(e){}})();
(function(){try{if(!meta.gbY){meta.gbY=1;if((meta.gwin||[]).includes(70)&&!(meta.gbPend||[]).includes(70))meta.gbPend=(meta.gbPend||[]).concat(70);saveMeta()}}catch(e){}})();
(function(){try{if(!meta.memGot){meta.memGot=(meta.gwin||[]).slice();saveMeta()}}catch(e){}})();
(function(){try{const fx=it=>{if(it&&it.name&&it.name.includes('Hrimfangs Schuppe'))it.name=it.name.replace('Hrimfangs Schuppe','Hrimfangs Eismantel');if(it&&it.memento&&(it.r||0)<3){it.r=3;for(const k of ['atk','def','hp'])if(it[k])it[k]=Math.round(it[k]*1.3)}};(meta.armory||[]).forEach(fx);if(P){(P.bag||[]).forEach(fx);Object.values(SK).forEach(k=>fx(P[k]))}}catch(e){}
try{meta.mastX=meta.mastX||{};const mv=it=>{if(!it||!it.memento)return it;const f=memF(it);if(f&&it.mx)meta.mastX[f]=Math.max(meta.mastX[f]||0,it.mx);const M=GLORE[f]&&GLORE[f].m;if(!M||(it.slot===M.slot&&(!M.type||it.type===M.type)))return it;const n=memento(f);for(let i=0;i<Math.min(10,it.mg||0);i++)for(const k of ['atk','def','hp','crit'])if(n[k])n[k]=Math.round(n[k]*1.03+(k==='crit'?0:1));for(const k of ['mg','mx','aid','lock','src'])if(it[k]!=null)n[k]=it[k];return n};
 meta.armory=(meta.armory||[]).map(mv);if(P){P.bag=(P.bag||[]).map(mv);for(const k of Object.values(SK)){const o=P[k];if(!o||!o.memento)continue;const n=mv(o);if(n===o)continue;P[k]=null;const nk=SK[n.slot];if(!P[nk])P[nk]=n;else P.bag.push(n)}}saveMeta()}catch(e){}try{if(!meta.runHist&&meta.lastRun){const sm=rlSum(meta.lastRun);if(sm){sm.t=sm.t||1;meta.runHist=[sm];saveMeta()}}}catch(e){}if(meta.intro){['riss','stein','orden','varga','expedition'].forEach(id=>{if(!meta.lore.includes(id))meta.lore.push(id)});if(meta.tut&&!meta.lore.includes('splitter'))meta.lore.push('splitter');saveMeta()}
/* Lässt sich der gespeicherte Raum nicht mehr aufbauen (z. B. nach einem Update), geht es an der Karte weiter. Erst wenn auch das scheitert, ist der Lauf weg; eine Kopie bleibt unter _bad. */
const boot=t=>setTimeout(()=>{try{warnB(t)}catch(e){}},50);
const runRescue=(run,e)=>{try{rlErr('Laden: '+e)}catch(x){}try{localStorage.setItem(RUNSAVE+'_bad',localStorage.getItem(RUNSAVE)||'')}catch(x){}
 try{P=run.P;E=null;S={screen:'hub',queue:[]};P.bag=P.bag||[];P.inFight=0;P.qz=null;goDoors();SCR.doors();$('#actions').innerHTML='';boot(T_("Der letzte Raum ließ sich nicht wiederherstellen. Du stehst wieder an der Weggabelung."))}
 catch(x){P=null;E=null;S={screen:'hub',queue:[]};clearRun();boot(T_("Der letzte Abstieg ließ sich nicht wiederherstellen."))}};
let run=null;try{run=JSON.parse(localStorage.getItem(RUNSAVE)||'null')}catch(e){}
if(run&&run.P){try{P=run.P;P.bag=P.bag||[];P.perks=(P.perks||[]).filter(PK);for(const k of ['kindling','keys']){if(P[k]===null||(typeof P[k]==='number'&&isNaN(P[k])))P[k]=1;else if(typeof P[k]!=='number')P[k]=0}if(P.startBest==null)P.startBest=meta.best;for(const k of ['bells','burn','frozen'])if(typeof P[k]!=='number'||isNaN(P[k]))P[k]=0;if(!P.mod)P.mod='ruhig';try{if(typeof P.hp==='number'&&P.hp>maxHp())P.hp=maxHp()}catch(e){}logs=run.logs||[];
 if(run.v===2){E=run.E;Object.assign(S,run.S);S.queue=S.queue||[];
  if(S.screen==='combat'&&!E)S.screen='doors';
  if(S.screen==='loot'&&S.lootOn&&S.item&&P[SK[S.item.slot]])S.item=P[SK[S.item.slot]];
  if(S.screen==='room'){S.rdRe=1;const k=S.roomKey||'',m=k.match(/^ev(\d+)$/);
   if(k==='rast')roomRast();else if(k==='probew')roomDemo();else if(k==='drei')roomDrei();else if(k==='still')roomStill();else if(k==='ort')roomOrt();else if(k==='tresorTuer')roomTresorTuer();else if(k==='haendler'){S.room={tab:S.shopTab||'g'};if(S.sellI!=null)S.sellO=P.bag[S.sellI];roomHaendler()}else if(k==='schemen')roomSchemen();else if(k==='bleiche')roomBleiche();else if(k==='schrein')roomSchrein();else if(k==='koenig')roomKoenig();else if(k==='sorvald')roomSorvald();else if(k==='tresorDone')roomTresor(1);else if(k==='hinterhalt')roomHinterhalt();else if(k==='beutel'&&meta.purse)roomPurse();else if(k==='vquest'&&meta.vq&&VQ[meta.vq-1]&&!P.vqFound){const V=VQ[meta.vq-1];room(V.find,()=>[{l:`${V.item} mitnehmen`,fn:()=>{P.vqFound=true;log(T_("{0} ist seelengebunden wie die Splitter. Es kommt mit zurück, auch wenn du stirbst.",V.item),'sys');next()}}],'vquest')}else if(k==='gast')guestRe();else if(k==='x')shadeRoom();else if(k==='grab')roomGrab(1);else if(k==='pruefung')pruefungRe();else if(k==='wende')showWende();else if(k==='weg')showWeg();else if(k==='trialpost')trialPost();else if(k==='wurmnest')roomNest();else if(k==='anker')roomAnker();else if(k==='wurm')room(T_("Der Wurmhort ist geplündert. Du gehst weiter."),()=>[{l:T_("Weiter"),fn:()=>next()}],'wurm');else if(k==='versteck')room(T_("Das Kreuz auf der Karte war richtig. Hier hat jemand etwas versteckt und nie wieder abgeholt."),()=>[{l:T_("Einpacken"),fn:next}],'versteck');else if(k==='kammern')roomKammern();else if(k==='pfad')roomPfad();else if(k==='schacht')roomSchacht();else if(k==='bquest')roomBquest();else if(k==='schatz')room(T_("Eine verlassene Schatzkammer. Die meisten Truhen sind offen und voller Spinnweben, aber ein paar sind noch zu."),()=>[{l:T_("Weitergehen"),fn:next}],'schatz');else if(m&&EVENTS[+m[1]]){EVENTS[+m[1]]();S.roomKey=k}
   else room(T_("Der Raum ist leer. Du gehst weiter."),()=>[{l:T_("Weitergehen"),fn:next}]);S.rdRe=0}
  if(S.screen==='perks'){S.choices=(S.choices||[]).filter(c=>c&&PK(c.id));if(!S.choices.length)showPerks(S.ptitle)}
  if(S.screen==='doors'&&!S.doors)goDoors();
  if(S.sg&&SAGA[S.sg]){const sg=S.sg;S.sg=null;setTimeout(()=>{if(P)saga(sg)},700)}
 }else{S.doors=run.doors;S.screen='doors';S.queue=[]}
 sys(T_("Run fortgesetzt."))}catch(e){runRescue(run,e)}}
else{let c=null;try{c=JSON.parse(localStorage.getItem(CAMPK)||'null')}catch(e){}
if(!meta.intro){storyPages('prolog');if(c&&c.st&&c.st.id==='prolog'&&c.st.i<STORIES.prolog.p().length)S.story.i=c.st.i}
else{try{const u=JSON.parse(localStorage.getItem('riss_ui')||'null');if(u&&CAMPSC.includes(u.s)&&SCR[u.s]){S.screen=u.s;if(u.t)S.hubTab=u.t;if(u.sb&&typeof u.sb==='object')S.sub=u.sb;if(u.s==='armory')S.armMulti=u.t==='schmiede';if(u.pg&&u.pg.k)S.cpg=u.pg;if(u.ba!=null)S.bsA=u.ba;if(u.fs)S.fSlot=u.fs;if(u.ft)S.fType=u.ft;const y=+(sessionStorage.getItem('riss_y')||0);if(y>0)setTimeout(()=>{try{window.scrollTo(0,y)}catch(e){}},120)}}catch(e){}
if(c)try{S.trial=!!c.tr;S.jump=c.ju||false;S.chal=c.ch==='duel'&&!meta.duel?null:c.ch||null;
 if(c.end){S.end=c.end;S.screen='end'}else if(c.st&&STORIES[c.st.id]&&c.st.i<STORIES[c.st.id].p().length){S.screen='story';S.story=c.st}
 else if(c.sg&&SAGA[c.sg]){S.sagaDone=true;S.sagaId=c.sg;S.screen='hub';setTimeout(()=>{if(S.screen==='hub')saga(c.sg)},700)}}catch(e){S.screen='hub'}}}
if(METAR)boot(METAR===2?T_("Dein Fortschritt war beschädigt. Die letzte Sicherungskopie wurde geladen."):T_("Dein Fortschritt war beschädigt und ließ sich nicht retten."));
try{addEventListener('pagehide',()=>{try{sessionStorage.setItem('riss_y',String(Math.round(window.scrollY||0)))}catch(e){}})}catch(e){}
const st=$('#stats');if(st&&st.addEventListener)st.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-i]');if(!c)return;S.info=S.info===c.dataset.i?null:c.dataset.i;render()});
linkIn();netInit();
try{if(meta.intro)tabMig()}catch(e){}try{render()}catch(e){if(P)runRescue(run,e);else S.screen='hub';render()}try{sndLabel()}catch(e){}try{titleShow()}catch(e){}})();
// Englisch: nach jedem Zeichnen sofort übersetzen, was ohne T_ auf die Seite kam (siehe txDom in 00-sprache.js).
if(EN){const r0=render;render=function(){const v=r0.apply(this,arguments);try{txDom(document.body)}catch(e){}try{campFit();artKeep();pcTrim()}catch(e){}return v}}
