/* ---------- Koop: gemeinsam hinab (getrennte Wege) ---------- */
const KCH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',KFAC=2,KATK=1.3,KCOV=.25,KREV=.35,KCOST=.2;
const K={on:false,st:'off',code:'',role:'',me:Math.random().toString(36).slice(2,10),name:'',p:null,pp:null,node:null,maps:{},eObj:null,lastF:1,joint:false,down:false,downNode:null,myGate:0,pGate:0,gate:0,ws:null,bc:null,hb:null,ref:1,lastSt:0,stTimer:null,vote:null,pv:null,vT:0,rd:0,myPick:null,pPick:null,ex:'',shopNk:null,soldN:0,kc:null,kcP:null};
const KQM=['👍 Gut gemacht','✋ Warte kurz','🧪 Brauche Heilung','➜ Weiter'];
(function(){try{const st=document.createElement('style');st.textContent=T_(".kchip{border:1px solid var(--line);border-radius:10px;padding:7px 10px;margin:0 0 10px;font-size:.82rem;line-height:1.4}.kchip b{color:var(--gold)}.kchip .kd{color:var(--red)}.kchip .ko{color:var(--dim)}.ktok{position:absolute;top:-6px;right:calc(50% - 44px);width:22px;height:22px;border-radius:50%;background:var(--gold);color:#0c0c0e;font:700 12px/22px sans-serif;text-align:center;border:2px solid var(--bg);z-index:3;font-style:normal}.ktok.me{right:auto;left:calc(50% - 44px);background:var(--accent)}.kcode{font-size:2.4rem;letter-spacing:.4em;text-align:center;color:var(--gold);margin:10px 0}.kq{display:inline-block;border:1px solid var(--line);border-radius:12px;padding:1px 8px;margin:4px 4px 0 0;cursor:pointer;font-size:.8rem}.kvl{margin-top:6px;color:var(--dim)}.kin{width:100%;box-sizing:border-box;background:#141416;border:1px solid var(--line);color:var(--fg);border-radius:8px;padding:10px;font:inherit;font-size:1.05rem;margin:4px 0 8px}");document.head.appendChild(st)}catch(e){}})();
function koopLive(){return!!(K.on&&P&&P.koop&&!P.tut&&!P.daily&&!P.duel&&!P.probe&&!HC)}
function koopAlone(){return!K.p||!K.p.run||Date.now()-(K.p.t||0)>30000}
function koopH(x){let h=2166136261;for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
function koopConn(){return!!(K.p&&Date.now()-(K.p.t||0)<30000)}
function koopWith(){return koopLive()&&!koopAlone()&&!K.p.down&&!K.down}
function koopTog(){return koopWith()&&!!K.node&&K.p.node===K.node}
function koopGroup(){return koopLive()&&koopConn()&&!K.p.down&&!K.down&&(K.p.run||P.floor===0)&&P.floor-Math.max(K.p.f||0,K.pv&&K.pv.f||0)>=0&&P.floor-Math.max(K.p.f||0,K.pv&&K.pv.f||0)<=1&&K.solo!==P.floor}
function koopPN(){return K.p&&K.p.nm?esc(K.p.nm):T_("Dein Partner")}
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
 const run=!!(P&&P.koop&&!P.tut);koopSend({t:'st',nm:K.name,run,cls:run&&CLS[P.cls]?CLS[P.cls].name:'',hp:run?Math.max(0,P.hp):0,max:run?maxHp():0,f:run?P.floor:0,scr:S.screen,node:run?K.node:null,down:K.down,en:run&&E&&S.screen==='combat'?E.name:'',bf:run?Math.max(0,BAG-(P.bag||[]).length):0,eh:run&&E&&S.screen==='combat'?E.hp/E.maxHp:null,rd:K.rd,jn:!!K.joint,rk:S.screen==='room'?S.roomKey||'':''})}
function koopRecv(m){if(!m||m.from===K.me||!K.on)return;const was=K.st;
 if(m.t==='hi'){K.p=Object.assign(K.p||{},{nm:m.nm,t:Date.now()});K.st='ok';koopStatus(true);if(was!=='ok')koopSend({t:'hi',nm:K.name,role:K.role})}
 else{K.p=K.p||{};K.p.t=Date.now();if(K.st!=='ok'){K.st='ok'}}
 if(m.t==='st'){const pd=K.p.down;Object.assign(K.p,m,{t:Date.now()});if(!m.run){K.p.down=false;K.pGate=0}if(was!=='ok'||pd!==m.down||['doors','kgate','kdown','koop','hub'].includes(S.screen))koopSoft()}
 else if(m.t==='map')koopMapIn(m)
 else if(m.t==='mapq'){if(K.role==='h'&&koopLive()){if(!K.maps[m.s]&&P.map&&P.map.s===m.s&&!P.map.tmp)K.maps[m.s]=koopClone(P.map);if(!K.maps[m.s])koopMakeMap(m.s);else koopSend({t:'map',s:m.s,m:K.maps[m.s]})}}
 else if(m.t==='pos'){K.pp={s:m.s,r:m.r,i:m.i};if(S.screen==='doors')koopSoft()}
 else if(m.t==='dmg'){if(koopLive()&&E&&K.eObj===E&&K.node===m.nk&&S.screen==='combat'){koopFlush(true);const h0=E.hp;E.hp=Math.max(0,Math.min(E.maxHp,Math.round(E.hp-m.d*E.maxHp)));K.lastF=E.hp/E.maxHp;if(h0>E.hp)log(T_("{0} trifft: {1} Schaden.",koopPN(),h0-E.hp),'good');koopSoft()}}
 else if(m.t==='down'){K.p.down=true;K.p.dn=m.nk;if(K.down){K.down=false;koopSend({t:'wipe'});log(T_("Ihr liegt beide am Boden. Der Stein holt euch zurück."),'bad');endRun(false);return render()}log(T_("{0} ist gefallen.",koopPN()),'bad');koopSoft()}
 else if(m.t==='rev'){if(K.down)koopRevived(m.by)}
 else if(m.t==='wipe'){if(K.down){K.down=false;log(T_("Auch dein Partner ist gefallen. Der Stein holt euch beide zurück."),'bad');endRun(false);render()}}
 else if(m.t==='gate'){K.pGate=m.f;if(S.screen==='kgate'&&K.myGate===m.f)koopGateGo();else koopSoft()}
 else if(m.t==='foeq'){if(koopLive()&&E&&K.eObj===E&&K.node===m.nk&&E.hp>0)koopSend({t:'foe',nk:K.node,e:JSON.parse(JSON.stringify(E))})}
 else if(m.t==='foe'){if(koopLive()&&E&&K.node===m.nk&&S.screen==='combat'&&K.wantFoe){K.wantFoe=false;const e=m.e;e._kw=0;E=e;K.eObj=E;K.joint=true;K.lastF=E.hp/E.maxHp;log(T_("Ihr steht demselben Gegner gegenüber: {0}.",E.name),'sys');koopSoft()}}
 else if(m.t==='cover'){if(koopLive()&&E&&K.node===m.nk){P.kcov=(P.kcov||0)+m.a;log(T_("{0} stellt sich vor dich und fängt die nächsten {1} Schaden ab.",koopPN(),m.a),'good');koopSoft()}}
 else if(m.t==='gift'){if(koopLive()){if(m.it){P.bag=P.bag||[];P.bag.push(m.it);log(T_("{0} gibt dir: {1}.",koopPN(),iName(m.it)),'goldt')}if(m.g){P.gold=(P.gold||0)+m.g;log(T_("{0} gibt dir {1} Gold.",koopPN(),m.g),'goldt')}koopStatus(true);koopSoft()}}
 else if(m.t==='vote'){K.pv=m;koopVoteCheck();koopSoft()}
 else if(m.t==='unvote'){K.pv=null;K.vT=0;koopSoft()}
 else if(m.t==='go'){if(koopLive()&&S.screen==='doors'&&P.map&&P.map.s===m.s&&P.floor===m.f){log(T_("Das Los entscheidet."),'dim');koopGo(m)}}
 else if(m.t==='solo'){K.pv=null;log(T_("{0} geht allein weiter.",koopPN()),'dim');koopSoft()}
 else if(m.t==='q'){const x=KQM[m.x];if(x){log(`${koopPN()}: ${quo(x)}`,'sys');try{warnB(`${koopPN()}: ${x}`,'good')}catch(e){}}}
 else if(m.t==='pick'){if(koopLive()&&K.node===m.nk&&!(m.re&&(m.rd<K.rd||K.pPick))){K.pPick=m;if(K.myPick)koopRes();else koopSoft()}}
 else if(m.t==='unpick'){if(K.pPick&&K.pPick.nk===m.nk)K.pPick=null;koopSoft()}
 else if(m.t==='shopq'){if(K.role==='h'&&koopLive()&&K.node===m.nk&&P.shop&&P.shop.f===P.floor)koopSend({t:'shop',nk:K.node,sh:P.shop})}
 else if(m.t==='shop'){if(koopLive()&&K.role==='g'&&K.node===m.nk&&K.shopNk!==K.node&&m.sh&&m.sh.f===P.floor){K.shopNk=K.node;P.shop=JSON.parse(JSON.stringify(m.sh));K.soldN=P.shop.sh.soldI.length;koopShopRe()}}
 else if(m.t==='sold'){if(koopLive()&&P.shop&&P.shop.f===m.f&&K.node===m.nk){const sl=P.shop.sh.soldI;for(const i of m.i||[])if(!sl.includes(i)){sl.push(i);const it=P.shop.its[i];if(it)log(T_("{0} kauft {1}.",koopPN(),esc(it.name)),'dim')}K.soldN=sl.length;koopShopRe()}}
 else if(m.t==='kette'){if(m.re&&K.kcL&&K.kcL.nk===m.nk&&!(K.kc&&K.kc.nk===m.nk&&!K.kc.done))return koopSend({t:'kette',nk:m.nk,c:K.kcL.c});K.kcP={nk:m.nk,c:m.c};koopKRes();koopSoft()}
 else if(m.t==='bye'){K.p=null;K.st='wait';koopSoft()}}
/* Karte vom Partner: Wer im Abschnitt schon losgelaufen ist, dessen Karte gilt. Sonst gilt die des Gastgebers.
   (Startet der Gast zuerst, hat er sich seine Karte selbst gemacht. Ohne Abgleich liefe jeder auf einer anderen.) */
function koopMapIn(m){const my=koopLive()&&P.map&&P.map.s===m.s?P.map:null;
 if(my&&my.pos&&!my.tmp){if(!m.force&&JSON.stringify(my.rows)!==JSON.stringify(m.m.rows)){K.maps[m.s]=koopClone(my);koopSend({t:'map',s:m.s,m:K.maps[m.s],force:1})}return}
 if(my&&!my.tmp&&K.role==='h'&&!m.force){K.maps[m.s]=koopClone(my);koopSend({t:'map',s:m.s,m:K.maps[m.s],force:1});return}
 K.maps[m.s]=m.m;if(my){P.map=koopClone(m.m);K.vote=null;K.pv=null;K.vT=0;if(S.screen==='doors')koopSoft()}}
/* Bleiben Gegner oder LP-Anteil gut 2 Sekunden verschieden (Verbindungslücke, einer kam später dazu),
   übernimmt der Gast den Gegner des Gastgebers. Bei gleichem Gegner gilt der kleinere LP-Anteil. */
function koopEven(){const m=K.p;if(!m||!E||K.eObj!==E||!K.joint||!m.jn||S.screen!=='combat'||m.scr!=='combat'||m.eh==null||m.node!==K.node||E.hp<=0||m.eh<=0||lock||K.wantFoe){K.eqS='';return}
 const f=E.hp/E.maxHp,df=m.en!==E.name;if(!df&&Math.abs(f-m.eh)<.02){K.eqS='';return}const sg=m.en+m.eh+'|'+E.hp;if(K.eqS!==sg){K.eqS=sg;K.eqT=Date.now();return}
 if(Date.now()-K.eqT<2000)return;K.eqS='';if(df){if(K.role==='g'){K.wantFoe=true;K.fq0=0;koopSend({t:'foeq',nk:K.node})}}
 else if(m.eh<f){E.hp=Math.max(1,Math.round(m.eh*E.maxHp));K.lastF=E.hp/E.maxHp;koopSoft()}}
/* Verlorene Nachrichten nachholen: Karte anfragen, Kampfzug und Torankunft wiederholen, dem Partner nachgehen */
function koopAgain(){if(!K.p||koopAlone())return void(P.map&&P.map.tmp&&(P.map.tmp=0));const n=Date.now();
 if(S.screen==='doors'&&P.map&&K.vote&&!koopGroup()&&!lock){const v=K.vote;if(K.p.node===`${v.s}:${v.r}:${v.i}`&&P.map.s===v.s&&P.floor===v.f)koopGo(v);else{K.vote=null;K.vT=0;koopSoft()}}
 if(n-(K.agT||0)<1500)return;K.agT=n;
 if(P.map&&P.map.tmp)koopSend({t:'mapq',s:P.map.s});
 if(K.kc&&K.kc.me&&!K.kc.done&&S.screen==='room')koopSend({t:'kette',nk:K.kc.nk,c:K.kc.me,re:1});
 if(S.screen==='doors'&&K.vote)koopSend({t:'vote',s:K.vote.s,r:K.vote.r,i:K.vote.i,f:K.vote.f});
 if(S.screen==='kgate')koopSend({t:'gate',f:K.myGate});
 if(K.myPick)koopSend({t:'pick',nk:K.node,rd:K.myPick.rd,kind:K.myPick.kind,ex:K.myPick.ex,re:1})}
function koopSoft(){if(lock)return setTimeout(koopSoft,250);try{render()}catch(e){}}
function koopClone(m){const c=JSON.parse(JSON.stringify(m));c.pos=null;c.path=[];c.tmp=0;return c}
function koopMakeMap(s){const m=mapGen(s);K.maps[s]=JSON.parse(JSON.stringify(Object.assign({},m,{pos:null,path:[]})));koopSend({t:'map',s,m:K.maps[s]});return m}
/* Karte: Gastgeber verteilt sie, beide sehen dieselbe */
const _kMapGet=mapGet;mapGet=function(nf){if(!koopLive())return _kMapGet(nf);const s=mapSec(nf);if(P.map&&P.map.s===s&&!(P.map.tmp&&K.maps[s]&&!P.map.pos))return P.map;
 if(K.maps[s]){P.map=koopClone(K.maps[s]);return P.map}
 if(K.role==='h'||koopAlone()){P.map=koopClone(koopMakeMap(s));return P.map}
 koopSend({t:'mapq',s});P.map=mapGen(s);P.map.tmp=1;return P.map};
const _kMapPick=mapPick;mapPick=function(r,i){if(koopLive()&&P.map&&P.map.tmp&&!koopAlone())return;/* Karte des Gastgebers ist noch unterwegs */if(koopLive()&&P.map&&!K.goNow&&koopGroup()){K.vote={s:P.map.s,r,i,f:P.floor};koopSend({t:'vote',s:P.map.s,r,i,f:P.floor});koopVoteCheck();return}
 if(koopLive()&&P.map){if(K.vote&&!K.goNow)koopSend({t:'unvote'});K.vote=null;K.pv=null;K.vT=0;K.node=`${P.map.s}:${r}:${i}`;K.joint=false;koopSend({t:'pos',s:P.map.s,r,i})}const res=_kMapPick(r,i);if(koopLive())koopStatus(true);return res};
function koopPV(){const v=K.pv;return v&&P&&P.map&&!P.map.tmp&&v.s===P.map.s&&v.f===P.floor&&(P.map.rows[v.r]||[])[v.i]?v:null}
function koopVoteCheck(){const a=K.vote,b=koopPV();if(!a||!b||S.screen!=='doors'||!koopLive())return;if(a.r===b.r&&a.i===b.i)return koopGo(a);
 if(a.r===2&&b.r===2){log(T_("Ihr trennt euch an der Gabelung. Eine Etage weiter trefft ihr euch wieder."),'sys');return koopGo(a,1)}if(!K.vT)K.vT=Date.now()}
function koopGo(v,split){if(lock)return setTimeout(()=>koopGo(v,split),200);K.vote=null;K.pv=null;K.vT=0;if(split)K.fork=P.map.s;K.grp=split?null:`${P.map.s}:${v.r}:${v.i}`;K.goNow=1;try{mapPick(v.r,v.i)}catch(e){console.error(e)}K.goNow=0;render()}
const _kReach=mapReach;mapReach=function(M,r){if(koopLive()&&K.fork===M.s&&r===3)return M.rows[3].map((_,i)=>i);return _kReach(M,r)};
function koopSeed(){return koopLive()&&K.node?K.code+'#'+P.floor+'#'+K.node:null}
/* Tor: am Wächter trefft ihr euch */
const _kAdv=advance;advance=function(){if(koopLive()){const nf=P.floor+1;if(nf%5===0){if(K.gate!==nf&&!koopAlone()&&!(K.p&&K.p.down)){K.myGate=nf;koopSend({t:'gate',f:nf});if(K.pGate!==nf){S.screen='kgate';koopStatus(true);return}}K.gate=nf;K.node='b'+nf;K.joint=false}else K.node=null}return _kAdv()};
function koopGateGo(){const nf=K.myGate;K.gate=nf;K.node='b'+nf;K.joint=false;koopSend({t:'gate',f:nf});_kAdv();koopStatus(true);render()}
/* Gemeinsamer Kampf: Gegner-LP als Anteil abgleichen */
function koopFlush(silent){if(!E||K.eObj!==E)return;const f=E.hp/E.maxHp,d=K.lastF-f;if(Math.abs(d)>1e-6){K.lastF=f;if(K.joint)koopSend({t:'dmg',nk:K.node,d})}}
function koopTick(){if(!koopLive())return;koopAgain();koopEven();const same=K.p&&!koopAlone()&&K.p.node&&K.p.node===K.node;
 if(S.screen==='combat'&&E){if(K.eObj!==E){K.eObj=E;P.kcov=0;K.wantFoe=false;K.myPick=null;K.rd=0;if(K.pPick&&K.pPick.nk!==K.node)K.pPick=null;K.joint=!!K.node&&(same||String(K.node)[0]==='b'&&K.pGate===P.floor);if(K.joint){const late=same&&K.p.scr==='combat'&&K.p.eh!=null&&K.p.eh<1;if(late||K.role==='g'){K.wantFoe=true;koopSend({t:'foeq',nk:K.node})}E.maxHp=Math.round(E.maxHp*KFAC);E.hp=Math.round(E.hp*KFAC);E.atk=Math.round(E.atk*KATK);if(same&&K.p.scr==='combat')K.rd=K.p.rd||0;if(same&&K.p.eh!=null&&K.p.eh<1)E.hp=Math.max(1,Math.round(E.maxHp*K.p.eh));log(T_("Ihr kämpft zu zweit. {0} hält mehr aus.",E.name),'sys');koopSoft()}K.lastF=E.hp/E.maxHp}
  else{if(!K.joint&&same&&E.hp>0){K.joint=true;if(K.p.scr==='combat'&&K.p.eh!=null&&K.p.eh<1){K.wantFoe=true;koopSend({t:'foeq',nk:K.node})}E.maxHp=Math.round(E.maxHp*KFAC);E.hp=Math.round(E.hp*KFAC);E.atk=Math.round(E.atk*KATK);if(K.p.scr==='combat')K.rd=Math.max(K.rd,K.p.rd||0);if(K.p.eh!=null&&K.p.eh<1)E.hp=Math.max(1,Math.round(E.maxHp*Math.min(K.p.eh,E.hp/E.maxHp)));K.lastF=E.hp/E.maxHp;log(T_("{0} kommt dazu.",koopPN()),'sys');koopSoft()}koopFlush()}
  if(K.wantFoe){if(!K.fq0)K.fq0=Date.now();if(Date.now()-K.fq0>8000){K.wantFoe=false;K.fq0=0}else if(Date.now()-(K.fqT||0)>900){K.fqT=Date.now();koopSend({t:'foeq',nk:K.node})}}else K.fq0=0;
  if(K.joint&&E.hp<=0&&!lock&&!K.down&&!E._kw&&S.screen==='combat'){E._kw=1;try{win()}catch(e){}render()}}
 if(S.screen!=='combat'&&K.myPick)K.myPick=null;
 if(K.myPick&&!lock&&!koopRound())koopRes();
 if(K.role==='h'&&S.screen==='doors'&&K.vote&&koopPV()&&K.vT&&Date.now()-K.vT>15000&&!lock){const b=koopPV(),v=Math.random()<.5?K.vote:b;koopSend({t:'go',s:v.s,r:v.r,i:v.i,f:v.f});log(T_("Das Los entscheidet."),'dim');koopGo(v)}
 if(Date.now()-K.lastSt>5000)koopStatus(true)}
/* Gemeinsame Runden: beide wählen, dann wird zusammen ausgeführt */
function koopRound(){return koopLive()&&S.screen==='combat'&&E&&K.joint&&E.hp>0&&K.eObj===E&&koopWith()&&K.p.node===K.node&&K.p.scr==='combat'}
function koopTgt(rd){return(koopH(K.code+'|'+K.node+'|'+rd)&1)?'h':'g'}
function koopKN(k){return k==='atk'?T_("Angriff"):k==='def'?T_("Abwehren"):k==='potion'?cap1(T_("Heiltrank")):k==='skill'?CLS[P.cls].skill.name:k==='none'?T_("Aufheben"):T_("Gelegenheit")}
const _kAct=act;act=function(kind){if(K.resolving||kind==='flee'||!koopRound())return _kAct(kind);
 K.myPick={rd:K.rd,kind,ex:K.ex||''};K.ex='';koopSend({t:'pick',nk:K.node,rd:K.myPick.rd,kind,ex:K.myPick.ex});koopRes();if(K.myPick)render()};
function koopRes(force){const m=K.myPick;if(!m)return;if(lock)return setTimeout(()=>koopRes(force),200);const both=koopRound()&&K.pPick;if(!both&&!force&&koopRound())return;
 const p=both?K.pPick:null,rd=Math.max(m.rd,p?p.rd:0),me=K.role,he=me==='h'?'g':'h';let t=koopTgt(rd);const cm=!!m.ex,ch=!!(p&&p.ex);if(cm&&!ch)t=me;else if(ch&&!cm)t=he;if(!p)t=me;
 K.myPick=null;K.pPick=null;K.rd=rd+1;K.noHit=t!==me;if(p&&p.ex==='cov'&&t===he)log(T_("{0} stellt sich vor dich.",koopPN()),'good');if(m.ex&&t===me)log(m.ex==='cov'?T_("Du stellst dich vor {0}.",koopPN()):T_("Du ziehst den Blick auf dich."),'good');
 K.resolving=1;try{_kAct(m.kind)}catch(e){console.error(e)}finally{K.resolving=0;K.noHit=false}koopStatus(true);render()}
setInterval(()=>{try{koopTick()}catch(e){}},250);
setInterval(()=>{try{if(K.on&&!koopLive()&&Date.now()-K.lastSt>5000)koopStatus(true)}catch(e){}},1000);
setInterval(()=>{try{if(K.on&&K.st==='wait'&&(K.joined||K.bc))koopHello()}catch(e){}},3000);
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&K.on){if(K.reopen)K.reopen();koopHello()}}catch(e){}});
/* Fallen und Aufheben */
function koopFall(){if(!koopLive())return false;if(koopAlone()||(K.p&&K.p.down)){koopSend({t:'wipe'});return false}
 K.down=true;K.downNode=K.node;P.hp=0;koopSend({t:'down',nk:K.node});log(T_("Alles wird schwarz. Du liegst am Boden, aber der Stein holt dich noch nicht."),'bad');S.screen='kdown';koopStatus(true);setTimeout(()=>{if(!lock)render()},0);return true}
function koopRevived(by){K.down=false;P.hp=Math.max(1,Math.round(maxHp()*KREV));log(T_("{0} zieht dich hoch. Du stehst wieder.",koopPN()),'good');
 if(E&&K.eObj===E&&K.node===K.downNode&&K.p&&K.p.node===K.node){if(E.hp>0){S.screen='combat';koopStatus(true);return render()}E._kw=1;try{win()}catch(e){}koopStatus(true);return render()}
 E=null;P.inFight=false;const bf=Math.ceil((P.floor+1)/5)*5;P.floor=Math.max(P.floor,bf-1);P.map=null;K.node=null;goDoors();koopStatus(true);render()}
function koopRevBtn(g,inFight){btn(g,T_("✚ {0} aufheben",koopPN()),()=>{if(inFight){K.gaveRev=E;koopSend({t:'rev'});log(T_("Du ziehst {0} hoch.",koopPN()),'good');K.p.down=false;act('none')}else{const c=Math.round(maxHp()*KCOST);P.hp=Math.max(1,P.hp-c);koopSend({t:'rev'});K.p.down=false;log(T_("Du ziehst {0} hoch. −{1} LP",koopPN(),c),'good')}},{cls:'big rar2',delay:400,sub:inFight?T_("Kostet deinen Zug · einmal pro Kampf · steht mit {0} % LP auf",Math.round(KREV*100)):T_("Kostet {0} % deiner LP · steht mit {1} % LP auf",Math.round(KCOST*100),Math.round(KREV*100))})}
function koopShopRe(){if(S.screen==='room'&&S.roomKey==='haendler'){try{roomHaendler()}catch(e){}}koopSoft()}
/* Zweier-Ereignis: die Kette über dem Abgrund */
/* K.grp: Feld, das beide gerade gemeinsam gewählt haben. Der Schnellere weiß sonst noch nicht, dass der andere mitkommt. */
function koopKette(){if(!(koopTog()||koopWith()&&K.node&&K.grp===K.node)||P.floor<3)return false;if(koopH(koopSeed()+'#kette')%100>=35)return false;K.kc={nk:K.node,me:null,done:0,t:Date.now()};
 room(T_("Über dem Abgrund spannt sich eine rostige Kette von Wand zu Wand. In der Mitte hängt ein Bündel, verschnürt mit Lederriemen. Einer muss klettern. Einer muss halten."),()=>{const c=K.kc,pc=K.kcP&&K.kcP.nk===c.nk?K.kcP.c:null;
  if(c.done)return[{l:T_("Weitergehen"),fn:()=>{K.kc=null;next()}}];
  if(!c.me)return[{l:T_("Ich klettere"),sub:T_("Du holst das Bündel"),fn:()=>koopKC('k')},{l:T_("Ich halte"),sub:T_("Du sicherst die Kette"),fn:()=>koopKC('h')}];
  const gone=koopAlone()||K.p.scr==='kgate'||K.p.node!==c.nk&&Date.now()-c.t>4000||Date.now()-c.t>45000;return[{l:pc?'…':T_("Warte auf {0} …",koopPN()),sub:pc?'':T_("{0}. {1} entscheidet noch.",c.me==='k'?T_("Du kletterst"):T_("Du hältst"),koopPN()),dis:true,fn:()=>{}},...(gone?[{l:T_("Allein weitergehen"),sub:T_("Ohne Hilfe kommst du nicht heran"),fn:()=>{K.kc=null;next()}}]:[])]},'kette');return true}
function koopKC(c){if(!K.kc)return;K.kc.me=c;K.kcL={nk:K.kc.nk,c};koopSend({t:'kette',nk:K.kc.nk,c});koopKRes()}
function koopKRes(){const c=K.kc;if(!c||c.done||!c.me||!K.kcP||K.kcP.nk!==c.nk)return;const pc=K.kcP.c;c.done=1;K.kcP=null;
 if(c.me==='k'&&pc==='h'){const g=goldAmt(3);P.gold+=g;log(T_("{0} hält die Kette. Du hangelst dich hinaus und schneidest das Bündel los: {1} Gold.",koopPN(),g),'goldt')}
 else if(c.me==='h'&&pc==='k'){const g=goldAmt(1.2);P.gold+=g;log(T_("Du hältst die Kette, {0} klettert. Ihr teilt: {1} Gold für dich.",koopPN(),g),'goldt')}
 else if(c.me==='k'){const d=Math.round(maxHp()*.15);P.hp=Math.max(1,P.hp-d);log(T_("Ihr klettert beide. Die Kette reißt aus dem Fels, ihr schlagt hart an die Wand. Das Bündel fällt. −{0} LP",d),'bad')}
 else log(T_("Ihr haltet beide die Kette und wartet. Niemand klettert. Das Bündel bleibt hängen."),'dim');
 koopStatus(true);setTimeout(koopSoft,0)}
SCR.kdown=function(){scene(T_("<p>Du liegst am Boden. Durch den Staub hörst du Schritte, weit weg.</p><p class=\"dim small\">{0}</p>",koopAlone()?T_("Dein Partner ist nicht erreichbar."):T_("{0} kann dich aufheben: im selben Kampf einmal, sonst am Tor zum Wächter. Fällt {1} auch, holt der Stein euch beide.",koopPN(),koopPN())));
 const g=group('');btn(g,T_("Aufgeben"),()=>{if(!S.kGive){S.kGive=1;return}S.kGive=0;K.down=false;koopSend({t:'wipe'});koopSend({t:'st',run:false});endRun(false)},{cls:S.kGive?'danger':'',sub:S.kGive?T_("Nochmal tippen: Der Stein holt dich zurück"):T_("Zurück zum Stein, dein Partner geht allein weiter")})};
SCR.kgate=function(){const p=K.p||{};scene(T_("<p>Du wartest vor dem Tor. Dahinter atmet etwas.</p><p class=\"dim small\">{0}</p>",koopAlone()?T_("Dein Partner ist nicht erreichbar."):p.down?T_("{0} liegt am Boden.",koopPN()):T_("{0} ist noch unterwegs · Etage {1}{2}.",koopPN(),p.f||'?',p.en?T_(" · kämpft: ")+esc(p.en):'')));
 const g=group('');if(p.down&&!koopAlone())koopRevBtn(g,false);if(K.pGate===K.myGate&&!p.down)btn(g,T_("♛ Zusammen zum Torwächter"),koopGateGo,{cls:'big danger',delay:500});
 btn(g,T_("Nicht warten, allein hinein"),()=>{K.gate=K.myGate;K.node='b'+K.myGate;K.joint=false;_kAdv()},{delay:500,sub:T_("Der Wächter ist dann nur für dich")})};
SCR.koop=function(){const cn=K.st==='ok';
 scene(T_("<h2 style=\"font-weight:normal\">Gemeinsam hinab</h2><p class=\"dim small\">Zwei Ankerträger, ein Abstieg. Ihr geht als Gruppe über die Karte und stimmt ab, wohin. Nur an Gabelungen könnt ihr euch für eine Etage trennen. Im Kampf wählt jeder seinen Zug, dann läuft die Runde gemeinsam. Der Gegner schlägt pro Runde nach einem von euch. Wer fällt, kann aufgehoben werden. Splitter, Beute und Freischaltungen bleiben bei jedem selbst.</p><p class=\"dim small\">Die Verbindung läuft über einen Server in Frankfurt. Gesendet werden nur Name, Klasse, LP, Etage, Kartenwahl und Kampfzüge, gespeichert wird nichts.</p>{0}{1}{2}{3}{4}",K.on&&K.st==='wait'&&K.role==='h'?T_("<p class=\"dim small\">Dein Code</p><div class=\"kcode\">{0}</div><p class=\"dim small\" style=\"text-align:center\">Gib ihn weiter. Warte auf die zweite Person …</p>",K.code):'',K.on&&K.st==='wait'&&K.role==='g'?T_("<p>Code <b>{0}</b> · {1}</p><p class=\"dim small\">Die Person mit der Gruppe muss das Spiel dafür offen haben.</p>",K.code,K.joined?T_("Server erreicht, warte auf die Gruppe …"):T_("Verbinde mit dem Server …")):'',K.on&&K.st==='wait'&&K.role==='h'?`<p class="dim small" style="text-align:center">${K.joined?T_("Server erreicht."):T_("Verbinde mit dem Server …")}</p>`:'',cn?T_("<p>Verbunden mit <b>{0}</b>. Wählt eure Klassen und steigt hinab.</p>",koopPN()):'',K.err?`<p class="bad small">${esc(K.err)}</p>`:''));
 const g=group('');
 if(!K.on){scene($('#scene').innerHTML+`<input id="kname" class="kin" maxlength="14" placeholder="Dein Name" value="${esc(K.name||meta.kname||'')}"><input id="kcode" class="kin" maxlength="4" placeholder="Code" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.3em">`);
  const nm=()=>{const v=(($('#kname')||{}).value||'').trim().slice(0,14)||'Ankerträger';K.name=v;meta.kname=v;saveMeta()};
  btn(g,T_("Gruppe eröffnen"),()=>{nm();let c='';for(let i=0;i<4;i++)c+=KCH[Math.floor(Math.random()*KCH.length)];koopConnect(c,'h')},{cls:'big',delay:300});
  btn(g,T_("Mit Code beitreten"),()=>{const c=(($('#kcode')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==4){K.err='Der Code hat vier Zeichen.';return}K.err='';nm();koopConnect(c,'g')},{delay:300})}
 else{if(cn)btn(g,T_("Zur Klassenwahl"),()=>{S.screen='hub';S.hubTab='abstieg'},{cls:'big',delay:300});btn(g,T_("Verbindung trennen"),()=>{koopSend({t:'bye'});koopClose()},{delay:300})}
 btn(group(''),T_("Zurück"),()=>{S.screen='hub'},{delay:150})};
function koopHubBtn(g){btn(g,K.on?(K.st==='ok'?T_("👥 Gemeinsam hinab · mit {0}",koopPN()):T_("👥 Gemeinsam hinab · wartet …")):T_("👥 Gemeinsam hinab"),()=>{S.screen='koop'},{sub:K.on&&K.st==='ok'?T_("Verbunden · deine nächste Klassenwahl startet den gemeinsamen Abstieg"):T_("Zu zweit absteigen, jeder auf seinem Gerät"),cls:K.st==='ok'?'rar2':''})}
CAMPSC.push('koop');
/* Lauf-Start und -Ende */
const _kStart=startRun;startRun=function(id){const r=_kStart(id);try{if(K.on&&K.st==='ok'&&koopConn()&&P&&!P.tut&&!P.duel&&!HC){P.koop=K.code;K.node=null;K.down=false;K.gate=0;K.myGate=0;K.pGate=0;K.maps={};K.pp=null;if(P.rl)P.rl.push(T_("Koop: ja"));koopStatus(true)}}catch(e){}return r};
const _kEnd=endRun;endRun=function(retreat){try{if(K.on){K.down=false;K.node=null;setTimeout(()=>koopStatus(true),50)}}catch(e){}return _kEnd(retreat)};
/* Anzeige: Partnerleiste, Marker auf der Karte, Aufheben-Knöpfe */
const _kRender=render;render=function(){_kRender();try{koopAfter()}catch(e){}if(K.on)try{artFit()}catch(e){}};
function koopAfter(){if(!K.on)return;koopStatus();if(!koopLive())return;const sc=$('#scene');if(!sc)return;const p=K.p;
 let h;if(!p||K.st!=='ok')h='';else if(koopAlone())h=`<b>${koopPN()}</b> <span class="ko">· ${p.run?T_("Verbindung weg"):T_("im Lager")}</span>`;else h=T_("<b>{0}</b> · {1} · Etage {2} · {3}{4}",koopPN(),esc(p.cls||''),p.f,p.down?'<span class="kd">gefallen</span>':`${p.hp}/${p.max} LP`,p.en&&p.node!==K.node?T_(" · kämpft: {0}{1}",esc(p.en),p.eh!=null?` (${Math.round(p.eh*100)} %)`:''):'');
 let x='';const rnd=S.screen==='combat'&&koopRound();
 if(rnd){const t=koopTgt(K.rd),pc=K.pPick&&K.pPick.ex?(K.role==='h'?'g':'h'):null,tt=pc||t;x+=T_("<div class=\"kvl\">{0} · Der nächste Schlag gilt <b>{1}</b>{2}</div>",K.pPick?T_("✓ {0} hat gewählt",koopPN()):T_("{0} wählt noch …",koopPN()),tt===K.role?'dir':koopPN(),pc?T_(" (zieht ihn auf sich)"):'')}
 const grp=S.screen==='doors'&&P.map&&koopGroup(),M=P.map,r0=M?P.floor+1-M.s:-1;
 if(grp&&r0>=0&&r0<4){const pv=koopPV(),pin=p&&p.run&&p.scr==='doors';let t;
  if(K.vote&&pv&&(K.vote.r!==pv.r||K.vote.i!==pv.i))t=T_("Ihr seid uneins. Einigt euch, sonst entscheidet gleich das Los.");
  else if(K.vote)t=!p||!p.run?T_("Du hast gewählt. {0} ist noch im Lager.",koopPN()):pin?T_("Du hast gewählt. {0} wählt noch …",koopPN()):T_("Du hast gewählt. {0} ist noch beschäftigt …",koopPN());
  else if(pv)t=T_("{0} will zum markierten Ziel. Tippe es an, um mitzugehen.",koopPN());
  else t=T_("Ihr geht als Gruppe. Tippt beide auf dasselbe Ziel.");
  if(r0===2)t+=T_(" ⑂ Gabelung: Wählt ihr verschiedene Ziele, trennt ihr euch für eine Etage.");x+=`<div class="kvl">${t}</div>`}
 if(p&&!koopAlone()&&['doors','kgate','room','loot'].includes(S.screen))x+=`<div>${KQM.map((q,i)=>`<span class="kq" data-q="${i}">${q}</span>`).join('')}</div>`;
 if(h||x)sc.insertAdjacentHTML('afterbegin',`<div class="kchip">${h?'👥 '+h:''}${x}</div>`);
 sc.querySelectorAll('.kq').forEach(el=>el.onclick=()=>{const i=+el.dataset.q;koopSend({t:'q',x:i});log(T_("Du: „{0}“",KQM[i]),'dim');el.style.opacity=.4});
 if(S.screen==='doors'&&M){const mark=(pos,cl,t)=>{const n=sc.querySelector(`.gmn[data-r="${pos.r}"][data-i="${pos.i}"]`);if(n)n.insertAdjacentHTML('beforeend',`<i class="ktok ${cl}">${t}</i>`)};
  if(grp){if(K.vote&&K.vote.s===M.s)mark(K.vote,'me',esc((K.name||'?')[0]));const pv=koopPV();if(pv)mark(pv,'',esc((p.nm||'?')[0]))}
  else if(K.pp&&K.pp.s===M.s&&!koopAlone())mark(K.pp,'',esc((p.nm||'?')[0]));
  if(grp&&K.vote)btn(group(''),T_("Nicht warten, allein gehen"),()=>{const v=K.vote;K.solo=P.floor;koopSend({t:'solo'});koopGo(v)},{delay:300,sub:T_("Du gehst ohne {0} weiter",koopPN())})}
 if(S.screen==='doors'){const boss=(P.floor+1)%5===0;if(p&&p.down&&!koopAlone()&&(boss||p.dn===K.node))koopRevBtn(group(''),false)}
 if(S.screen==='combat'&&p&&p.down&&!koopAlone()&&p.dn===K.node&&K.joint&&E&&E.hp>0&&K.gaveRev!==E)koopRevBtn(group(''),true);
 if(rnd){if(K.myPick){$('#actions').innerHTML='';const g=group(T_("Du hast gewählt: {0}{1}",koopKN(K.myPick.kind),K.myPick.ex==='cov'?T_(" · decken"):K.myPick.ex==='dist'?T_(" · ablenken"):''));btn(g,T_("Zurücknehmen"),()=>{K.myPick=null;koopSend({t:'unpick',nk:K.node})},{delay:150,sub:T_("Warte auf {0} …",koopPN())});btn(g,T_("Nicht warten"),()=>koopRes(true),{delay:150,sub:T_("Deinen Zug sofort ausführen")})}
  else{const g=group(T_("Zu zweit"));btn(g,T_("🛡 {0} decken",koopPN()),()=>{K.ex='cov';act('def')},{delay:300,sub:T_("Du wehrst ab und ziehst den nächsten Schlag auf dich")});btn(g,T_("👁 Ablenken"),()=>{K.ex='dist';act('atk')},{delay:300,sub:T_("Du greifst an und ziehst den nächsten Schlag auf dich")})}}
 if(S.screen==='room'&&S.roomKey==='haendler'&&P.shop&&koopTog()){
  if(K.role==='h'&&K.shopNk!==K.node){K.shopNk=K.node;K.soldN=P.shop.sh.soldI.length;koopSend({t:'shop',nk:K.node,sh:P.shop})}
  else if(K.role==='g'&&K.shopNk!==K.node&&Date.now()-(K.shopQ||0)>1500){K.shopQ=Date.now();koopSend({t:'shopq',nk:K.node});setTimeout(koopSoft,1600)}
  if(K.shopNk===K.node&&P.shop.sh.soldI.length>K.soldN){K.soldN=P.shop.sh.soldI.length;koopSend({t:'sold',nk:K.node,f:P.shop.f,i:P.shop.sh.soldI})}}
 if(S.screen==='room'&&S.roomKey==='haendler'&&p&&koopTog()&&p.scr==='room'){const g=group(S.kGive?T_("An {0} geben · dort {1} Platz frei",koopPN(),p.bf||0):'');if(!S.kGive)btn(g,T_("🎁 {0} etwas geben",koopPN()),()=>{S.kGive=1},{delay:120,cls:'info',sub:T_("Gegenstände aus dem Rucksack oder Gold")});else{(P.bag||[]).forEach((it,ix)=>btn(g,iName(it),()=>{const x=P.bag.splice(ix,1)[0];koopSend({t:'gift',it:x});log(T_("Du gibst {0}: {1}.",koopPN(),iName(x)),'dim')},{delay:250,dis:!(p.bf>0),sub:p.bf>0?'':T_("Rucksack ist voll")}));const gg=Math.min(50,P.gold||0);if(gg>0)btn(g,T_("{0} Gold",gg),()=>{P.gold-=gg;koopSend({t:'gift',g:gg});log(T_("Du gibst {0} {1} Gold.",koopPN(),gg),'dim')},{delay:250});btn(g,T_("Fertig"),()=>{S.kGive=0},{delay:120})}}}
/* nach Neuladen wieder verbinden */
(function(){try{const s=JSON.parse(localStorage.getItem('tally_koop')||'null');if(s&&s.c&&localStorage.getItem(RUNSAVE)){K.name=s.n||meta.kname||'';koopConnect(s.c,s.r)}}catch(e){}})();
