/* ---------- Koop: gemeinsam hinab (getrennte Wege) ---------- */
const KCH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',KFAC=1.6,KCOV=.25,KREV=.35,KCOST=.2;
const K={on:false,st:'off',code:'',role:'',me:Math.random().toString(36).slice(2,10),name:'',p:null,pp:null,node:null,maps:{},eObj:null,lastF:1,joint:false,down:false,downNode:null,myGate:0,pGate:0,gate:0,ws:null,bc:null,hb:null,ref:1,lastSt:0,stTimer:null};
(function(){try{const st=document.createElement('style');st.textContent=`.kchip{border:1px solid var(--line);border-radius:10px;padding:7px 10px;margin:0 0 10px;font-size:.82rem;line-height:1.4}.kchip b{color:var(--gold)}.kchip .kd{color:var(--red)}.kchip .ko{color:var(--dim)}.ktok{position:absolute;top:-6px;right:calc(50% - 44px);width:22px;height:22px;border-radius:50%;background:var(--gold);color:#0c0c0e;font:700 12px/22px sans-serif;text-align:center;border:2px solid var(--bg);z-index:3;font-style:normal}.ktok.me{right:auto;left:calc(50% - 44px);background:var(--accent)}.kcode{font-size:2.4rem;letter-spacing:.4em;text-align:center;color:var(--gold);margin:10px 0}.kin{width:100%;box-sizing:border-box;background:#141416;border:1px solid var(--line);color:var(--fg);border-radius:8px;padding:10px;font:inherit;font-size:1.05rem;margin:4px 0 8px}`;document.head.appendChild(st)}catch(e){}})();
function koopLive(){return!!(K.on&&P&&P.koop&&!P.tut&&!P.daily&&!P.probe&&!HC)}
function koopAlone(){return!K.p||!K.p.run||Date.now()-(K.p.t||0)>30000}
function koopPN(){return K.p&&K.p.nm?esc(K.p.nm):'Dein Partner'}
function koopSend(m){m.from=K.me;try{if(K.bc){K.bc.postMessage(m);return}if(K.ws&&K.ws.readyState===1)K.ws.send(JSON.stringify({topic:'realtime:tally-koop-'+K.code,event:'broadcast',payload:{type:'broadcast',event:'k',payload:m},ref:String(K.ref++),join_ref:K.jr}))}catch(e){}}
function koopConnect(code,role){koopClose(true);K.on=true;K.code=code;K.role=role;K.st='wait';K.p=null;K.maps={};try{localStorage.setItem('tally_koop',JSON.stringify({c:code,r:role,n:K.name}))}catch(e){}
 const u=RPT.url.replace('https://','wss://').replace('/rest/v1/runs','/realtime/v1/websocket')+'?apikey='+encodeURIComponent(RPT.key)+'&vsn=1.0.0';
 const open=()=>{if(!K.on)return;let w;try{w=new WebSocket(u)}catch(e){return setTimeout(open,4000)}K.ws=w;K.joined=false;const jr=String(K.ref++);K.jr=jr;
  w.onopen=()=>{w.send(JSON.stringify({topic:'realtime:tally-koop-'+K.code,event:'phx_join',payload:{config:{broadcast:{ack:false,self:false},presence:{enabled:false},private:false}},ref:jr,join_ref:jr}));clearInterval(K.hb);K.hb=setInterval(()=>{try{w.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(K.ref++)}))}catch(e){}},20000)};
  w.onmessage=ev=>{try{const m=JSON.parse(ev.data);if(m.event==='broadcast'&&m.payload&&m.payload.payload)koopRecv(m.payload.payload);else if(m.event==='phx_reply'&&m.ref===jr){if(m.payload&&m.payload.status==='ok'){K.joined=true;K.err='';koopHello();koopSoft()}else{K.err='Server lehnt ab: '+String(((m.payload||{}).response||{}).reason||'unbekannt');koopSoft()}}else if((m.event==='phx_close'||m.event==='phx_error')&&m.topic!=='phoenix'){try{w.close()}catch(e){}}}catch(e){}};
  w.onclose=()=>{clearInterval(K.hb);K.joined=false;if(K.on&&K.ws===w)setTimeout(open,2000)};w.onerror=()=>{}};
 K.reopen=()=>{if(K.on&&(!K.ws||K.ws.readyState>1))open()};
 open()}
function koopClose(keep){K.on=false;K.st='off';try{if(K.ws)K.ws.close()}catch(e){}try{if(K.bc)K.bc.close()}catch(e){}K.ws=null;K.bc=null;clearInterval(K.hb);if(!keep)try{localStorage.removeItem('tally_koop')}catch(e){}}
function koopHello(){koopSend({t:'hi',nm:K.name,role:K.role});koopStatus(true)}
function koopStatus(force){if(!K.on)return;const now=Date.now();if(!force&&now-K.lastSt<900){clearTimeout(K.stTimer);K.stTimer=setTimeout(()=>koopStatus(true),950);return}K.lastSt=now;
 const run=!!(P&&P.koop&&!P.tut);koopSend({t:'st',nm:K.name,run,cls:run&&CLS[P.cls]?CLS[P.cls].name:'',hp:run?Math.max(0,P.hp):0,max:run?maxHp():0,f:run?P.floor:0,scr:S.screen,node:run?K.node:null,down:K.down,en:run&&E&&S.screen==='combat'?E.name:'',bf:run?Math.max(0,BAG-(P.bag||[]).length):0,eh:run&&E&&S.screen==='combat'?E.hp/E.maxHp:null})}
function koopRecv(m){if(!m||m.from===K.me||!K.on)return;const was=K.st;
 if(m.t==='hi'){K.p=Object.assign(K.p||{},{nm:m.nm,t:Date.now()});K.st='ok';koopStatus(true);if(was!=='ok')koopSend({t:'hi',nm:K.name,role:K.role})}
 else{K.p=K.p||{};K.p.t=Date.now();if(K.st!=='ok'){K.st='ok'}}
 if(m.t==='st'){const pd=K.p.down;Object.assign(K.p,m,{t:Date.now()});if(!m.run){K.p.down=false;K.pGate=0}if(was!=='ok'||pd!==m.down||['doors','kgate','kdown','koop','hub'].includes(S.screen))koopSoft()}
 else if(m.t==='map'){K.maps[m.s]=m.m;if(koopLive()&&P.map&&P.map.s===m.s&&P.map.tmp&&!P.map.pos){P.map=koopClone(m.m);if(S.screen==='doors')koopSoft()}}
 else if(m.t==='mapq'){if(K.role==='h'&&koopLive()){if(!K.maps[m.s])koopMakeMap(m.s);else koopSend({t:'map',s:m.s,m:K.maps[m.s]})}}
 else if(m.t==='pos'){K.pp={s:m.s,r:m.r,i:m.i};if(S.screen==='doors')koopSoft()}
 else if(m.t==='dmg'){if(koopLive()&&E&&K.eObj===E&&K.node===m.nk&&S.screen==='combat'){koopFlush(true);const h0=E.hp;E.hp=Math.max(0,Math.min(E.maxHp,Math.round(E.hp-m.d*E.maxHp)));K.lastF=E.hp/E.maxHp;if(h0>E.hp)log(`${koopPN()} trifft: ${h0-E.hp} Schaden.`,'good');koopSoft()}}
 else if(m.t==='down'){K.p.down=true;K.p.dn=m.nk;if(K.down){K.down=false;koopSend({t:'wipe'});log('Ihr liegt beide am Boden. Der Stein holt euch zurück.','bad');endRun(false);return render()}log(`${koopPN()} ist gefallen.`,'bad');koopSoft()}
 else if(m.t==='rev'){if(K.down)koopRevived(m.by)}
 else if(m.t==='wipe'){if(K.down){K.down=false;log('Auch dein Partner ist gefallen. Der Stein holt euch beide zurück.','bad');endRun(false);render()}}
 else if(m.t==='gate'){K.pGate=m.f;if(S.screen==='kgate'&&K.myGate===m.f)koopGateGo();else koopSoft()}
 else if(m.t==='foeq'){if(koopLive()&&E&&K.eObj===E&&K.node===m.nk&&E.hp>0)koopSend({t:'foe',nk:K.node,e:JSON.parse(JSON.stringify(E))})}
 else if(m.t==='foe'){if(koopLive()&&E&&K.node===m.nk&&S.screen==='combat'&&K.wantFoe){K.wantFoe=false;const e=m.e;e._kw=0;E=e;K.eObj=E;K.joint=true;K.lastF=E.hp/E.maxHp;log(`Ihr steht demselben Gegner gegenüber: ${E.name}.`,'sys');koopSoft()}}
 else if(m.t==='cover'){if(koopLive()&&E&&K.node===m.nk){P.kcov=(P.kcov||0)+m.a;log(`${koopPN()} stellt sich vor dich und fängt die nächsten ${m.a} Schaden ab.`,'good');koopSoft()}}
 else if(m.t==='gift'){if(koopLive()){if(m.it){P.bag=P.bag||[];P.bag.push(m.it);log(`${koopPN()} gibt dir: ${iName(m.it)}.`,'goldt')}if(m.g){P.gold=(P.gold||0)+m.g;log(`${koopPN()} gibt dir ${m.g} Gold.`,'goldt')}koopStatus(true);koopSoft()}}
 else if(m.t==='bye'){K.p=null;K.st='wait';koopSoft()}}
function koopSoft(){if(lock)return setTimeout(koopSoft,250);try{render()}catch(e){}}
function koopClone(m){const c=JSON.parse(JSON.stringify(m));c.pos=null;c.path=[];c.tmp=0;return c}
function koopMakeMap(s){const m=mapGen(s);K.maps[s]=JSON.parse(JSON.stringify(Object.assign({},m,{pos:null,path:[]})));koopSend({t:'map',s,m:K.maps[s]});return m}
/* Karte: Gastgeber verteilt sie, beide sehen dieselbe */
const _kMapGet=mapGet;mapGet=function(nf){if(!koopLive())return _kMapGet(nf);const s=mapSec(nf);if(P.map&&P.map.s===s&&!(P.map.tmp&&K.maps[s]&&!P.map.pos))return P.map;
 if(K.maps[s]){P.map=koopClone(K.maps[s]);return P.map}
 if(K.role==='h'||koopAlone()){P.map=koopClone(koopMakeMap(s));return P.map}
 koopSend({t:'mapq',s});P.map=mapGen(s);P.map.tmp=1;return P.map};
const _kMapPick=mapPick;mapPick=function(r,i){if(koopLive()&&P.map){K.node=`${P.map.s}:${r}:${i}`;K.joint=false;koopSend({t:'pos',s:P.map.s,r,i});koopStatus(true)}return _kMapPick(r,i)};
function koopSeed(){return koopLive()&&K.node?K.code+'#'+P.floor+'#'+K.node:null}
/* Tor: am Wächter trefft ihr euch */
const _kAdv=advance;advance=function(){if(koopLive()){const nf=P.floor+1;if(nf%5===0){if(K.gate!==nf&&!koopAlone()&&!(K.p&&K.p.down)){K.myGate=nf;koopSend({t:'gate',f:nf});if(K.pGate!==nf){S.screen='kgate';koopStatus(true);return}}K.gate=nf;K.node='b'+nf;K.joint=false}else K.node=null}return _kAdv()};
function koopGateGo(){const nf=K.myGate;K.gate=nf;K.node='b'+nf;K.joint=false;koopSend({t:'gate',f:nf});_kAdv();koopStatus(true);render()}
/* Gemeinsamer Kampf: Gegner-LP als Anteil abgleichen */
function koopFlush(silent){if(!E||K.eObj!==E)return;const f=E.hp/E.maxHp,d=K.lastF-f;if(Math.abs(d)>1e-6){K.lastF=f;if(K.joint)koopSend({t:'dmg',nk:K.node,d})}}
function koopTick(){if(!koopLive())return;const same=K.p&&!koopAlone()&&K.p.node&&K.p.node===K.node;
 if(S.screen==='combat'&&E){if(K.eObj!==E){K.eObj=E;P.kcov=0;K.wantFoe=false;K.joint=!!K.node&&(same||String(K.node)[0]==='b'&&K.pGate===P.floor);if(K.joint){const late=same&&K.p.scr==='combat'&&K.p.eh!=null&&K.p.eh<1;if(late||K.role==='g'){K.wantFoe=true;koopSend({t:'foeq',nk:K.node})}E.maxHp=Math.round(E.maxHp*KFAC);E.hp=Math.round(E.hp*KFAC);if(same&&K.p.eh!=null&&K.p.eh<1)E.hp=Math.max(1,Math.round(E.maxHp*K.p.eh));log(`Ihr kämpft zu zweit. ${E.name} hält mehr aus.`,'sys');koopSoft()}K.lastF=E.hp/E.maxHp}
  else{if(!K.joint&&same&&E.hp>0){K.joint=true;if(K.p.scr==='combat'&&K.p.eh!=null&&K.p.eh<1){K.wantFoe=true;koopSend({t:'foeq',nk:K.node})}E.maxHp=Math.round(E.maxHp*KFAC);E.hp=Math.round(E.hp*KFAC);if(K.p.eh!=null&&K.p.eh<1)E.hp=Math.max(1,Math.round(E.maxHp*Math.min(K.p.eh,E.hp/E.maxHp)));K.lastF=E.hp/E.maxHp;log(`${koopPN()} kommt dazu.`,'sys');koopSoft()}koopFlush()}
  if(K.wantFoe){if(!K.fq0)K.fq0=Date.now();if(Date.now()-K.fq0>8000){K.wantFoe=false;K.fq0=0}else if(Date.now()-(K.fqT||0)>900){K.fqT=Date.now();koopSend({t:'foeq',nk:K.node})}}else K.fq0=0;
  if(K.joint&&E.hp<=0&&!lock&&!K.down&&!E._kw&&S.screen==='combat'){E._kw=1;try{win()}catch(e){}render()}}
 if(Date.now()-K.lastSt>5000)koopStatus(true)}
setInterval(()=>{try{koopTick()}catch(e){}},250);
setInterval(()=>{try{if(K.on&&!koopLive()&&Date.now()-K.lastSt>5000)koopStatus(true)}catch(e){}},1000);
setInterval(()=>{try{if(K.on&&K.st==='wait'&&(K.joined||K.bc))koopHello()}catch(e){}},3000);
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&K.on){if(K.reopen)K.reopen();koopHello()}}catch(e){}});
/* Fallen und Aufheben */
function koopFall(){if(!koopLive())return false;if(koopAlone()||(K.p&&K.p.down)){koopSend({t:'wipe'});return false}
 K.down=true;K.downNode=K.node;P.hp=0;koopSend({t:'down',nk:K.node});log('Alles wird schwarz. Du liegst am Boden, aber der Stein holt dich noch nicht.','bad');S.screen='kdown';koopStatus(true);setTimeout(()=>{if(!lock)render()},0);return true}
function koopRevived(by){K.down=false;P.hp=Math.max(1,Math.round(maxHp()*KREV));log(`${koopPN()} zieht dich hoch. Du stehst wieder.`,'good');
 if(E&&K.eObj===E&&K.node===K.downNode&&K.p&&K.p.node===K.node){if(E.hp>0){S.screen='combat';koopStatus(true);return render()}E._kw=1;try{win()}catch(e){}koopStatus(true);return render()}
 E=null;P.inFight=false;const bf=Math.ceil((P.floor+1)/5)*5;P.floor=Math.max(P.floor,bf-1);P.map=null;K.node=null;goDoors();koopStatus(true);render()}
function koopRevBtn(g,inFight){btn(g,`✚ ${koopPN()} aufheben`,()=>{if(inFight){K.gaveRev=E;koopSend({t:'rev'});log(`Du ziehst ${koopPN()} hoch.`,'good');K.p.down=false;act('none')}else{const c=Math.round(maxHp()*KCOST);P.hp=Math.max(1,P.hp-c);koopSend({t:'rev'});K.p.down=false;log(`Du ziehst ${koopPN()} hoch. −${c} LP`,'good')}},{cls:'big rar2',delay:400,sub:inFight?`Kostet deinen Zug · einmal pro Kampf · steht mit ${Math.round(KREV*100)} % LP auf`:`Kostet ${Math.round(KCOST*100)} % deiner LP · steht mit ${Math.round(KREV*100)} % LP auf`})}
SCR.kdown=function(){scene(`<p>Du liegst am Boden. Durch den Staub hörst du Schritte, weit weg.</p><p class="dim small">${koopAlone()?'Dein Partner ist nicht erreichbar.':`${koopPN()} kann dich aufheben: im selben Kampf einmal, sonst am Tor zum Wächter. Fällt ${koopPN()} auch, holt der Stein euch beide.`}</p>`);
 const g=group('');btn(g,'Aufgeben',()=>{if(!S.kGive){S.kGive=1;return}S.kGive=0;K.down=false;koopSend({t:'wipe'});koopSend({t:'st',run:false});endRun(false)},{cls:S.kGive?'danger':'',sub:S.kGive?'Nochmal tippen: Der Stein holt dich zurück':'Zurück zum Stein, dein Partner geht allein weiter'})};
SCR.kgate=function(){const p=K.p||{};scene(`<p>Du wartest vor dem Tor. Dahinter atmet etwas.</p><p class="dim small">${koopAlone()?'Dein Partner ist nicht erreichbar.':p.down?`${koopPN()} liegt am Boden.`:`${koopPN()} ist noch unterwegs · Etage ${p.f||'?'}${p.en?' · kämpft: '+esc(p.en):''}.`}</p>`);
 const g=group('');if(p.down&&!koopAlone())koopRevBtn(g,false);if(K.pGate===K.myGate&&!p.down)btn(g,'♛ Zusammen zum Torwächter',koopGateGo,{cls:'big danger',delay:500});
 btn(g,'Nicht warten, allein hinein',()=>{K.gate=K.myGate;K.node='b'+K.myGate;K.joint=false;_kAdv()},{delay:500,sub:'Der Wächter ist dann nur für dich'})};
SCR.koop=function(){const cn=K.st==='ok';
 scene(`<h2 style="font-weight:normal">Gemeinsam hinab</h2><p class="dim small">Zwei Ankerträger, ein Abstieg. Jeder geht seinen eigenen Weg über die Karte. Wählt ihr denselben Punkt, kämpft ihr zusammen. Am Torwächter trefft ihr euch. Wer fällt, kann aufgehoben werden. Splitter, Beute und Freischaltungen bleiben bei jedem selbst.</p><p class="dim small">Die Verbindung läuft über einen Server in Frankfurt. Gesendet werden nur Name, Klasse, LP, Etage und Kartenwahl, gespeichert wird nichts.</p>${K.on&&K.st==='wait'&&K.role==='h'?`<p class="dim small">Dein Code</p><div class="kcode">${K.code}</div><p class="dim small" style="text-align:center">Gib ihn weiter. Warte auf die zweite Person …</p>`:''}${K.on&&K.st==='wait'&&K.role==='g'?`<p>Code <b>${K.code}</b> · ${K.joined?'Server erreicht, warte auf die Gruppe …':'Verbinde mit dem Server …'}</p><p class="dim small">Die Person mit der Gruppe muss das Spiel dafür offen haben.</p>`:''}${K.on&&K.st==='wait'&&K.role==='h'?`<p class="dim small" style="text-align:center">${K.joined?'Server erreicht.':'Verbinde mit dem Server …'}</p>`:''}${cn?`<p>Verbunden mit <b>${koopPN()}</b>. Wählt eure Klassen und steigt hinab.</p>`:''}${K.err?`<p class="bad small">${esc(K.err)}</p>`:''}`);
 const g=group('');
 if(!K.on){scene($('#scene').innerHTML+`<input id="kname" class="kin" maxlength="14" placeholder="Dein Name" value="${esc(K.name||meta.kname||'')}"><input id="kcode" class="kin" maxlength="4" placeholder="Code" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.3em">`);
  const nm=()=>{const v=(($('#kname')||{}).value||'').trim().slice(0,14)||'Ankerträger';K.name=v;meta.kname=v;saveMeta()};
  btn(g,'Gruppe eröffnen',()=>{nm();let c='';for(let i=0;i<4;i++)c+=KCH[Math.floor(Math.random()*KCH.length)];koopConnect(c,'h')},{cls:'big',delay:300});
  btn(g,'Mit Code beitreten',()=>{const c=(($('#kcode')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==4){K.err='Der Code hat vier Zeichen.';return}K.err='';nm();koopConnect(c,'g')},{delay:300})}
 else{if(cn)btn(g,'Zur Klassenwahl',()=>{S.screen='hub';S.hubTab='abstieg'},{cls:'big',delay:300});btn(g,'Verbindung trennen',()=>{koopSend({t:'bye'});koopClose()},{delay:300})}
 btn(group(''),'Zurück',()=>{S.screen='hub'},{delay:150})};
function koopHubBtn(g){btn(g,K.on?(K.st==='ok'?`👥 Gemeinsam hinab · mit ${koopPN()}`:'👥 Gemeinsam hinab · wartet …'):'👥 Gemeinsam hinab',()=>{S.screen='koop'},{sub:K.on&&K.st==='ok'?'Verbunden · deine nächste Klassenwahl startet den gemeinsamen Abstieg':'Zu zweit absteigen, jeder auf seinem Gerät',cls:K.st==='ok'?'rar2':''})}
CAMPSC.push('koop');
/* Lauf-Start und -Ende */
const _kStart=startRun;startRun=function(id){const r=_kStart(id);try{if(K.on&&P&&!P.tut&&!HC){P.koop=K.code;K.node=null;K.down=false;K.gate=0;K.myGate=0;K.pGate=0;K.maps={};K.pp=null;if(P.rl)P.rl.push('Koop: ja');koopStatus(true)}}catch(e){}return r};
const _kEnd=endRun;endRun=function(retreat){try{if(K.on){K.down=false;K.node=null;setTimeout(()=>koopStatus(true),50)}}catch(e){}return _kEnd(retreat)};
/* Anzeige: Partnerleiste, Marker auf der Karte, Aufheben-Knöpfe */
const _kRender=render;render=function(){_kRender();try{koopAfter()}catch(e){}};
function koopAfter(){if(!K.on)return;koopStatus();if(!koopLive())return;const sc=$('#scene');if(!sc)return;const p=K.p;
 let h;if(!p||K.st!=='ok')h='<span class="ko">Partner nicht verbunden</span>';else if(koopAlone())h=`<b>${koopPN()}</b> <span class="ko">· ${p.run?'Verbindung weg':'im Lager'}</span>`;else h=`<b>${koopPN()}</b> · ${esc(p.cls||'')} · Etage ${p.f} · ${p.down?'<span class="kd">gefallen</span>':`${p.hp}/${p.max} LP`}${p.en?` · kämpft: ${esc(p.en)}${p.eh!=null?` (${Math.round(p.eh*100)} %)`:''}`:''}`;
 sc.insertAdjacentHTML('afterbegin',`<div class="kchip">👥 ${h}</div>`);
 if(S.screen==='doors'&&P.map){const M=P.map;const mark=(pos,cl,t)=>{const n=sc.querySelector(`.gmn[data-r="${pos.r}"][data-i="${pos.i}"]`);if(n)n.insertAdjacentHTML('beforeend',`<i class="ktok ${cl}">${t}</i>`)};
  if(K.pp&&K.pp.s===M.s&&!koopAlone())mark(K.pp,'',esc((p.nm||'?')[0]))}
 if(S.screen==='doors'){const boss=(P.floor+1)%5===0;if(p&&p.down&&!koopAlone()&&(boss||p.dn===K.node))koopRevBtn(group(''),false)}
 if(S.screen==='combat'&&p&&p.down&&!koopAlone()&&p.dn===K.node&&K.joint&&E&&E.hp>0&&K.gaveRev!==E)koopRevBtn(group(''),true);
 if(S.screen==='combat'&&p&&!p.down&&!koopAlone()&&K.joint&&E&&E.hp>0&&p.node===K.node){const a=Math.round(maxHp()*KCOV);btn(group(''),`🛡 ${koopPN()} decken`,()=>{koopSend({t:'cover',nk:K.node,a});log(`Du stellst dich vor ${koopPN()}.`,'good');act('def')},{delay:300,sub:`Du wehrst ab, und ${koopPN()} bekommt einen Schild für ${a} Schaden`})}
 if(S.screen==='room'&&S.roomKey==='haendler'&&p&&!koopAlone()){const g=group(S.kGive?`An ${koopPN()} geben · dort ${p.bf||0} Platz frei`:'');if(!S.kGive)btn(g,`🎁 ${koopPN()} etwas geben`,()=>{S.kGive=1},{delay:120,cls:'info',sub:'Gegenstände aus dem Rucksack oder Gold'});else{(P.bag||[]).forEach((it,ix)=>btn(g,iName(it),()=>{const x=P.bag.splice(ix,1)[0];koopSend({t:'gift',it:x});log(`Du gibst ${koopPN()}: ${iName(x)}.`,'dim')},{delay:250,dis:!(p.bf>0),sub:p.bf>0?'':'Rucksack ist voll'}));const gg=Math.min(50,P.gold||0);if(gg>0)btn(g,`${gg} Gold`,()=>{P.gold-=gg;koopSend({t:'gift',g:gg});log(`Du gibst ${koopPN()} ${gg} Gold.`,'dim')},{delay:250});btn(g,'Fertig',()=>{S.kGive=0},{delay:120})}}}
/* nach Neuladen wieder verbinden */
(function(){try{const s=JSON.parse(localStorage.getItem('tally_koop')||'null');if(s&&s.c&&localStorage.getItem(RUNSAVE)){K.name=s.n||meta.kname||'';koopConnect(s.c,s.r)}}catch(e){}})();
