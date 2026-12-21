/* ---------- Start ---------- */
(function(){try{if(meta.gbInit==null){meta.gbPend=(meta.gwin||[]).filter(f=>GB[f]);meta.gbInit=1;saveMeta()}}catch(e){}})();
(function(){try{if(!meta.memGot){meta.memGot=(meta.gwin||[]).slice();saveMeta()}}catch(e){}})();
(function(){try{const fx=it=>{if(it&&it.name&&it.name.includes('Hrimfangs Schuppe'))it.name=it.name.replace('Hrimfangs Schuppe','Hrimfangs Eismantel');if(it&&it.memento&&(it.r||0)<3){it.r=3;for(const k of ['atk','def','hp'])if(it[k])it[k]=Math.round(it[k]*1.3)}};(meta.armory||[]).forEach(fx);if(P){(P.bag||[]).forEach(fx);Object.values(SK).forEach(k=>fx(P[k]))}}catch(e){}
try{meta.mastX=meta.mastX||{};const mv=it=>{if(!it||!it.memento)return it;const f=memF(it);if(f&&it.mx)meta.mastX[f]=Math.max(meta.mastX[f]||0,it.mx);const M=GLORE[f]&&GLORE[f].m;if(!M||(it.slot===M.slot&&(!M.type||it.type===M.type)))return it;const n=memento(f);for(let i=0;i<Math.min(10,it.mg||0);i++)for(const k of ['atk','def','hp','crit'])if(n[k])n[k]=Math.round(n[k]*1.06+(k==='crit'?0:1));for(const k of ['mg','mx','aid','lock','src'])if(it[k]!=null)n[k]=it[k];return n};
 meta.armory=(meta.armory||[]).map(mv);if(P){P.bag=(P.bag||[]).map(mv);for(const k of Object.values(SK)){const o=P[k];if(!o||!o.memento)continue;const n=mv(o);if(n===o)continue;P[k]=null;const nk=SK[n.slot];if(!P[nk])P[nk]=n;else P.bag.push(n)}}saveMeta()}catch(e){}try{if(!meta.runHist&&meta.lastRun){const sm=rlSum(meta.lastRun);if(sm){sm.t=sm.t||1;meta.runHist=[sm];saveMeta()}}}catch(e){}if(meta.intro){['riss','stein','orden','varga','expedition'].forEach(id=>{if(!meta.lore.includes(id))meta.lore.push(id)});if(meta.tut&&!meta.lore.includes('splitter'))meta.lore.push('splitter');saveMeta()}
let run=null;try{run=JSON.parse(localStorage.getItem(RUNSAVE)||'null')}catch(e){}
if(run&&run.P){try{P=run.P;P.bag=P.bag||[];for(const k of ['kindling','keys']){if(P[k]===null||(typeof P[k]==='number'&&isNaN(P[k])))P[k]=1;else if(typeof P[k]!=='number')P[k]=0}if(P.startBest==null)P.startBest=meta.best;for(const k of ['bells','burn','frozen'])if(typeof P[k]!=='number'||isNaN(P[k]))P[k]=0;if(!P.mod)P.mod='ruhig';try{if(typeof P.hp==='number'&&P.hp>maxHp())P.hp=maxHp()}catch(e){}logs=run.logs||[];
 if(run.v===2){E=run.E;Object.assign(S,run.S);S.queue=S.queue||[];
  if(S.screen==='combat'&&!E)S.screen='doors';
  if(S.screen==='room'){const k=S.roomKey||'',m=k.match(/^ev(\d+)$/);
   if(k==='rast')roomRast();else if(k==='tresorTuer')roomTresorTuer();else if(k==='haendler')roomHaendler();else if(k==='schemen')roomSchemen();else if(k==='bleiche')roomBleiche();else if(k==='schrein')roomSchrein();else if(k==='koenig')roomKoenig();else if(k==='kammern')roomKammern();else if(k==='pfad')roomPfad();else if(k==='schacht')roomSchacht();else if(k==='bquest')roomBquest();else if(k==='schatz')room('Eine verlassene Schatzkammer. Die meisten Truhen sind offen und voller Spinnweben, aber ein paar sind noch zu.',()=>[{l:'Weitergehen',fn:next}],'schatz');else if(m&&EVENTS[+m[1]]){EVENTS[+m[1]]();S.roomKey=k}
   else room('Der Raum ist leer. Du gehst weiter.',()=>[{l:'Weitergehen',fn:next}])}
  if(S.screen==='doors'&&!S.doors)goDoors();
 }else{S.doors=run.doors;S.screen='doors';S.queue=[]}
 sys('Run fortgesetzt.')}catch(e){P=null;E=null;S={screen:'hub',queue:[]};clearRun()}}
else if(!meta.intro)storyPages('prolog');
else{try{const u=JSON.parse(localStorage.getItem('riss_ui')||'null');if(u&&CAMPSC.includes(u.s)&&SCR[u.s]){S.screen=u.s;if(u.t)S.hubTab=u.t;if(u.fs)S.fSlot=u.fs;if(u.ft)S.fType=u.ft;const y=+(sessionStorage.getItem('riss_y')||0);if(y>0)setTimeout(()=>{try{window.scrollTo(0,y)}catch(e){}},120)}}catch(e){}}
try{addEventListener('pagehide',()=>{try{sessionStorage.setItem('riss_y',String(Math.round(window.scrollY||0)))}catch(e){}})}catch(e){}
const st=$('#stats');if(st&&st.addEventListener)st.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-i]');if(!c)return;S.info=S.info===c.dataset.i?null:c.dataset.i;render()});
netInit();
try{if(meta.intro)tabMig()}catch(e){}render();try{sndLabel()}catch(e){}try{titleShow()}catch(e){}})();
