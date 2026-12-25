/* ---------- Koop: gemeinsam hinab (zwei bis vier Ankerträger) ---------- */
const KCH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',KMAX=4,KCOV=.25,KCOMBO=.3,KCNT=.6,KREV=.35,KCOST=.2;
/* Gegnerstärke nach Gruppengröße (Index = Anzahl im Kampf). Der Gegner schlägt pro Runde nach einem. */
const KFAC_=[1,1,2,2.8,3.5],KATK_=[1,1,1.3,1.5,1.7];
const K={on:false,st:'off',code:'',role:'',me:(()=>{try{let x=sessionStorage.getItem('tally_kme');if(!x){x=Math.random().toString(36).slice(2,10);sessionStorage.setItem('tally_kme',x)}return x}catch(e){return Math.random().toString(36).slice(2,10)}})(),name:'',ps:{},pp:{},node:null,maps:{},eObj:null,lastF:1,joint:false,down:false,downNode:null,myGate:0,gates:{},gate:0,ws:null,bc:null,hb:null,ref:1,lastSt:0,stTimer:null,vote:null,pvs:{},vT:0,rd:0,myPick:null,picks:{},ex:'',shopNk:null,soldN:0,trOn:false,trS:'',trIds:[],trD:{},accs:{},kc:null,kcs:{},grp:null,grpIds:[],fn:1};
const KQM=['👍 Gut gemacht','✋ Warte kurz','🧪 Brauche Heilung','➜ Weiter'];
(function(){try{const st=document.createElement('style');st.textContent=".kchip{border:1px solid var(--line);border-radius:10px;padding:7px 10px;margin:0 0 10px;font-size:.82rem;line-height:1.4}.kchip b{color:var(--gold)}.kchip .kd{color:var(--red)}.kchip .ko{color:var(--dim)}.ktw{position:absolute;top:-8px;left:50%;transform:translateX(-50%);display:flex;gap:2px;z-index:3}.ktok{width:22px;height:22px;border-radius:50%;background:var(--gold);color:#0c0c0e;font:700 12px/22px sans-serif;text-align:center;border:2px solid var(--bg);font-style:normal}.ktok.me{background:var(--accent)}.kcode{font-size:2.4rem;letter-spacing:.4em;text-align:center;color:var(--gold);margin:10px 0}.kq{display:inline-block;border:1px solid var(--line);border-radius:12px;padding:1px 8px;margin:4px 4px 0 0;cursor:pointer;font-size:.8rem}.kvl{margin-top:6px;color:var(--dim)}.kin{width:100%;box-sizing:border-box;background:#141416;border:1px solid var(--line);color:var(--fg);border-radius:8px;padding:10px;font:inherit;font-size:1.05rem;margin:4px 0 8px}";document.head.appendChild(st)}catch(e){}})();
function koopLive(){return!!(K.on&&P&&P.koop&&!P.tut&&!P.daily&&!P.duel&&!P.probe&&!HC)}
function koopH(x){let h=2166136261;for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
/* Mitspieler: verbunden (in den letzten 30 s gehört), im Lauf, stehend, am selben Feld */
function koopPeers(){const n=Date.now();return Object.values(K.ps).filter(p=>n-(p.t||0)<30000)}
function koopRunP(){return koopPeers().filter(p=>p.run)}
function koopUp(){return koopRunP().filter(p=>!p.down)}
function koopConn(){return koopPeers().length>0}
function koopAlone(){return!koopRunP().length}
function koopWith(){return koopLive()&&!K.down&&koopUp().length>0}
function koopAt(){return K.node?koopUp().filter(p=>p.node===K.node):[]}
function koopTog(){return koopWith()&&koopAt().length>0}
function koopMates(){const s=new Set(koopAt().map(p=>p.id));if(K.grp&&K.grp===K.node)for(const id of K.grpIds)if(K.ps[id]&&!K.ps[id].down)s.add(id);return[...s]}
function koopLead(ids){return[K.me,...ids].sort()[0]===K.me}
function koopNm(id){const p=K.ps[id];return p&&p.nm?esc(p.nm):T_("Dein Partner")}
function koopNames(ps){return ps.map(p=>koopNm(p.id)).join(', ')}
/* „Bo“ bei zwei, „die anderen“ ab drei */
function koopPN(){const ps=koopPeers();return ps.length===1?koopNm(ps[0].id):ps.length?T_("die anderen"):T_("Dein Partner")}
function koopMany(){return koopPeers().length>1}
function koopMapLead(){if(K.role==='h')return true;const r=koopRunP();return!r.some(p=>p.role==='h')&&koopLead(r.map(p=>p.id))}
function koopSend(m){m.from=K.me;try{if(K.bc){K.bc.postMessage(m);return}if(K.ws&&K.ws.readyState===1)K.ws.send(JSON.stringify({topic:'realtime:tally-koop-'+K.code,event:'broadcast',payload:{type:'broadcast',event:'k',payload:m},ref:String(K.ref++),join_ref:K.jr}))}catch(e){}}
function koopConnect(code,role){koopClose(true);K.on=true;K.code=code;K.role=role;K.st='wait';K.ps={};K.maps={};K.err='';try{localStorage.setItem('tally_koop',JSON.stringify({c:code,r:role,n:K.name}))}catch(e){}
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
 const run=!!(P&&P.koop&&!P.tut);koopSend({t:'st',nm:K.name,role:K.role,run,cls:run&&CLS[P.cls]?CLS[P.cls].name:'',hp:run?Math.max(0,P.hp):0,max:run?maxHp():0,f:run?P.floor:0,scr:S.screen,node:run?K.node:null,down:K.down,en:run&&E&&S.screen==='combat'?E.name:'',bf:run?Math.max(0,BAG-(P.bag||[]).length):0,eh:run&&E&&S.screen==='combat'?E.hp/E.maxHp:null,rd:K.rd,jn:!!K.joint,g:run?P.gold:0,tr:K.role==='h'?K.trOn:undefined,trs:K.role==='h'?K.trS:undefined,tri:K.role==='h'?K.trIds:undefined,rk:S.screen==='room'?S.roomKey||'':''})}
function koopRecv(m){if(!m||m.from===K.me||!K.on)return;const was=K.st,id=m.from;
 if(m.t==='full'){if(m.to===K.me){koopClose();K.err=T_("Die Gruppe ist voll. Höchstens vier Ankerträger steigen gemeinsam hinab.");koopSoft()}return}
 if(!K.ps[id]){if(m.t==='bye')return;if(koopPeers().length>=KMAX-1){if(K.role==='h')koopSend({t:'full',to:id});return}K.ps[id]={id,nm:m.nm||'',t:Date.now()}}
 const p=K.ps[id];p.t=Date.now();if(m.nm)p.nm=m.nm;if(m.role)p.role=m.role;
 if(K.st!=='ok')K.st='ok';
 if(m.t==='hi'){koopStatus(true);if(!p.hi){p.hi=1;koopSend({t:'hi',nm:K.name,role:K.role})}koopSoft()}
 else if(m.t==='st'){const pd=p.down;Object.assign(p,m,{id,t:Date.now()});if(!m.run){p.down=false;K.gates[id]=0}if(m.role==='h'&&K.role!=='h'){if(m.tr!==undefined)K.trOn=!!m.tr;if(m.run&&m.trs&&m.trs!==K.trS){K.trS=m.trs;K.trIds=m.tri||[];K.trD={};K.accs={};K.acc=null;K.trUn=0;K.trCaught=0;K.trL=null}}if(was!=='ok'||pd!==m.down||['doors','kgate','kdown','koop','hub'].includes(S.screen))koopSoft()}
 else if(m.t==='map')koopMapIn(m)
 else if(m.t==='mapq'){if(koopMapLead()&&koopLive()){if(!K.maps[m.s]&&P.map&&P.map.s===m.s&&!P.map.tmp)K.maps[m.s]=koopClone(P.map);if(!K.maps[m.s])koopMakeMap(m.s);else koopSend({t:'map',s:m.s,m:K.maps[m.s]})}}
 else if(m.t==='pos'){K.pp[id]={s:m.s,r:m.r,i:m.i};if(S.screen==='doors')koopSoft()}
 else if(m.t==='dmg'){if(koopLive()&&E&&K.eObj===E&&K.node===m.nk&&S.screen==='combat'){koopFlush(true);const h0=E.hp;E.hp=Math.max(0,Math.min(E.maxHp,Math.round(E.hp-m.d*E.maxHp)));K.lastF=E.hp/E.maxHp;if(h0>E.hp)log(T_("{0} trifft: {1} Schaden.",koopNm(id),h0-E.hp),'good');koopSoft()}}
 else if(m.t==='down'){p.down=true;K.anyDown=1;p.dn=m.nk;if(K.down&&!koopUp().length){K.down=false;koopSend({t:'wipe'});log(T_("Ihr liegt alle am Boden. Der Stein holt euch zurück."),'bad');endRun(false);return render()}log(T_("{0} ist gefallen.",koopNm(id)),'bad');koopSoft()}
 else if(m.t==='rev'){if(K.down&&(!m.to||m.to===K.me))koopRevived(id);else if(m.to&&K.ps[m.to])K.ps[m.to].down=false}
 else if(m.t==='wipe'){if(K.down){K.down=false;log(T_("Auch die anderen sind gefallen. Der Stein holt euch alle zurück."),'bad');endRun(false);render()}}
 else if(m.t==='gate'){K.gates[id]=m.f;if(S.screen==='kgate'&&K.myGate===m.f&&!koopGateMiss().length)koopGateGo();else koopSoft()}
 else if(m.t==='foeq'){if(koopLive()&&E&&K.eObj===E&&K.node===m.nk&&E.hp>0&&!K.wantFoe&&(koopLead(koopMates())||K.foeOk||E.hp<E.maxHp))koopSend({t:'foe',nk:K.node,e:JSON.parse(JSON.stringify(E))})}
 else if(m.t==='foe'){if(koopLive()&&E&&K.node===m.nk&&S.screen==='combat'&&K.wantFoe){K.wantFoe=false;K.foeOk=1;const e=m.e;e._kw=0;E=e;K.eObj=E;K.joint=true;K.lastF=E.hp/E.maxHp;log(T_("Ihr steht demselben Gegner gegenüber: {0}.",E.name),'sys');koopSoft()}}
 else if(m.t==='cover'){if(koopLive()&&E&&K.node===m.nk){P.kcov=(P.kcov||0)+m.a;log(T_("{0} stellt sich vor dich und fängt die nächsten {1} Schaden ab.",koopNm(id),m.a),'good');koopSoft()}}
 else if(m.t==='gift'){if(koopLive()&&(!m.to||m.to===K.me)){if(m.it){P.bag=P.bag||[];P.bag.push(m.it);log(T_("{0} gibt dir: {1}.",koopNm(id),iName(m.it)),'goldt')}if(m.g){P.gold=(P.gold||0)+m.g;log(T_("{0} gibt dir {1} Gold.",koopNm(id),m.g),'goldt')}koopStatus(true);koopSoft()}}
 else if(m.t==='vote'){K.pvs[id]=m;koopVoteCheck();koopSoft()}
 else if(m.t==='unvote'){delete K.pvs[id];K.vT=0;koopSoft()}
 else if(m.t==='go'){if(koopLive()&&S.screen==='doors'&&P.map&&P.map.s===m.s&&P.floor===m.f){log(T_("Das Los entscheidet."),'dim');koopLosN();koopGo(m,0,koopGM().map(x=>x.id))}}
 else if(m.t==='solo'){delete K.pvs[id];log(T_("{0} geht allein weiter.",koopNm(id)),'dim');koopVoteCheck();koopSoft()}
 else if(m.t==='q'){const x=KQM[m.x];if(x){log(`${koopNm(id)}: ${quo(x)}`,'sys');try{warnB(`${koopNm(id)}: ${x}`,'good')}catch(e){}}}
 else if(m.t==='pick'){if(koopLive()&&K.node===m.nk&&!(m.re&&(m.rd<K.rd||K.picks[id]))){K.picks[id]=m;if(K.myPick)koopRes();else koopSoft()}}
 else if(m.t==='unpick'){if(K.picks[id]&&K.picks[id].nk===m.nk)delete K.picks[id];koopSoft()}
 else if(m.t==='shopq'){if(koopLive()&&K.node===m.nk&&P.shop&&P.shop.f===P.floor&&(koopLead(koopMates())||K.shopNk===K.node))koopSend({t:'shop',nk:K.node,sh:P.shop})}
 else if(m.t==='shop'){if(koopLive()&&K.node===m.nk&&K.shopNk!==K.node&&!koopLead(koopMates())&&m.sh&&m.sh.f===P.floor){K.shopNk=K.node;P.shop=JSON.parse(JSON.stringify(m.sh));K.soldN=P.shop.sh.soldI.length;koopShopRe()}}
 else if(m.t==='sold'){if(koopLive()&&P.shop&&P.shop.f===m.f&&K.node===m.nk){const sl=P.shop.sh.soldI;for(const i of m.i||[])if(!sl.includes(i)){sl.push(i);const it=P.shop.its[i];if(it)log(T_("{0} kauft {1}.",koopNm(id),esc(it.name)),'dim')}K.soldN=sl.length;koopShopRe()}}
 else if(m.t==='kette'){if(m.re&&K.kcL&&K.kcL.nk===m.nk&&!(K.kc&&K.kc.nk===m.nk&&!K.kc.done))return koopSend({t:'kette',nk:m.nk,c:K.kcL.c});K.kcs[id]={nk:m.nk,c:m.c};koopKRes();koopSoft()}
 else if(m.t==='pot'){if(koopLive()&&m.to===K.me&&!K.down){const x=heal(potHeal());log(T_("{0} wirft dir einen Trank zu. +{1} LP",koopNm(id),x),'good');koopStatus(true);koopSoft()}}
 else if(m.t==='aura'){if(koopLive()&&K.node===m.nk&&S.screen==='combat'&&!K.down)koopAura(m.c,id)}
 else if(m.t==='acc'){if(koopLive())koopAccIn(m,id)}
 else if(m.t==='unmask'){if(koopLive())koopUnmask(id,m.was)}
 else if(m.t==='bye'){delete K.ps[id];delete K.pvs[id];delete K.picks[id];if(!koopConn())K.st='wait';koopVoteCheck();koopSoft()}}
/* Karte von anderen: Wer im Abschnitt schon losgelaufen ist, dessen Karte gilt. Sonst gilt die des Kartenführers (Gastgeber).
   (Startet ein Gast zuerst, hat er sich seine Karte selbst gemacht. Ohne Abgleich liefe jeder auf einer anderen.) */
function koopMapIn(m){const my=koopLive()&&P.map&&P.map.s===m.s?P.map:null;
 if(my&&my.pos&&!my.tmp){if(!m.force&&JSON.stringify(my.rows)!==JSON.stringify(m.m.rows)){K.maps[m.s]=koopClone(my);koopSend({t:'map',s:m.s,m:K.maps[m.s],force:1})}return}
 if(my&&!my.tmp&&koopMapLead()&&!m.force){K.maps[m.s]=koopClone(my);koopSend({t:'map',s:m.s,m:K.maps[m.s],force:1});return}
 K.maps[m.s]=m.m;if(my){P.map=koopClone(m.m);K.vote=null;K.pvs={};K.vT=0;if(S.screen==='doors')koopSoft()}}
/* Bleiben Gegner oder LP-Anteil gut 2 Sekunden verschieden (Verbindungslücke, jemand kam später dazu),
   holt sich, wer nicht Anführer ist, den Gegner. Bei gleichem Gegner gilt der kleinste LP-Anteil. */
function koopEven(){const ms=koopUp().filter(m=>m.node===K.node&&m.jn&&m.scr==='combat'&&m.eh!=null&&m.eh>0);if(!ms.length||!E||K.eObj!==E||!K.joint||S.screen!=='combat'||E.hp<=0||lock||K.wantFoe){K.eqS='';return}
 const f=E.hp/E.maxHp,df=ms.some(m=>m.en!==E.name),lo=Math.min(...ms.map(m=>m.eh));if(!df&&lo>f-.02){K.eqS='';return}const sg=ms.map(m=>m.en+m.eh).join('|')+'|'+E.hp;if(K.eqS!==sg){K.eqS=sg;K.eqT=Date.now();return}
 if(Date.now()-K.eqT<2000)return;K.eqS='';if(df){if(!koopLead(koopMates())){K.wantFoe=true;K.fq0=0;koopSend({t:'foeq',nk:K.node})}}
 else if(lo<f){E.hp=Math.max(1,Math.round(lo*E.maxHp));K.lastF=E.hp/E.maxHp;koopSoft()}}
/* Verlorene Nachrichten nachholen: Karte anfragen, Kampfzug und Torankunft wiederholen, den anderen nachgehen */
function koopAgain(){if(koopAlone())return void(P.map&&P.map.tmp&&(P.map.tmp=0));const n=Date.now();
 if(S.screen==='doors'&&P.map&&K.vote&&!koopGroup()&&!lock){const v=K.vote,nd=`${v.s}:${v.r}:${v.i}`;if(koopUp().some(p=>p.node===nd)&&P.map.s===v.s&&P.floor===v.f)koopGo(v,0,koopUp().filter(p=>p.node===nd).map(p=>p.id));else{K.vote=null;K.vT=0;koopSoft()}}
 if(n-(K.agT||0)<1500)return;K.agT=n;
 if(P.map&&P.map.tmp)koopSend({t:'mapq',s:P.map.s});
 if(K.kc&&K.kc.me&&!K.kc.done&&S.screen==='room')koopSend({t:'kette',nk:K.kc.nk,c:K.kc.me,re:1});
 if(S.screen==='doors'&&K.vote)koopSend({t:'vote',s:K.vote.s,r:K.vote.r,i:K.vote.i,f:K.vote.f});
 if(S.screen==='kgate')koopSend({t:'gate',f:K.myGate});
 if(K.myPick)koopSend({t:'pick',nk:K.node,rd:K.myPick.rd,kind:K.myPick.kind,ex:K.myPick.ex,re:1})}
function koopSoft(){if(lock)return setTimeout(koopSoft,250);try{render()}catch(e){}}
function koopClone(m){const c=JSON.parse(JSON.stringify(m));c.pos=null;c.path=[];c.tmp=0;return c}
function koopMakeMap(s){const m=mapGen(s);K.maps[s]=JSON.parse(JSON.stringify(Object.assign({},m,{pos:null,path:[]})));koopSend({t:'map',s,m:K.maps[s]});return m}
/* Karte: der Gastgeber verteilt sie, alle sehen dieselbe */
const _kMapGet=mapGet;mapGet=function(nf){if(!koopLive())return _kMapGet(nf);const s=mapSec(nf);if(P.map&&P.map.s===s&&!(P.map.tmp&&K.maps[s]&&!P.map.pos))return P.map;
 if(K.maps[s]){P.map=koopClone(K.maps[s]);return P.map}
 if(koopMapLead()||koopAlone()){P.map=koopClone(koopMakeMap(s));return P.map}
 koopSend({t:'mapq',s});P.map=mapGen(s);P.map.tmp=1;return P.map};
/* Gruppe auf der Karte: wer verbunden ist, steht, im Lauf ist (oder ganz am Anfang) und höchstens eine Etage zurückliegt */
function koopGM(){if(!P||!koopLive()||K.down||K.solo===P.floor)return[];return koopPeers().filter(p=>{if(p.down||!(p.run||P.floor===0))return false;const f=Math.max(p.f||0,(K.pvs[p.id]||{}).f||0),d=P.floor-f;return d>=0&&d<=1})}
function koopGroup(){return koopGM().length>0}
const _kMapPick=mapPick;mapPick=function(r,i){if(koopLive()&&P.map&&P.map.tmp&&!koopAlone())return;/* Karte des Gastgebers ist noch unterwegs */if(koopLive()&&P.map&&!K.goNow&&koopGroup()){K.vote={s:P.map.s,r,i,f:P.floor};koopSend({t:'vote',s:P.map.s,r,i,f:P.floor});koopVoteCheck();return}
 if(koopLive()&&P.map){if(K.vote&&!K.goNow)koopSend({t:'unvote'});K.vote=null;K.pvs={};K.vT=0;K.node=`${P.map.s}:${r}:${i}`;K.joint=false;koopSend({t:'pos',s:P.map.s,r,i})}const res=_kMapPick(r,i);if(koopLive())koopStatus(true);return res};
function koopPVok(v){return v&&P&&P.map&&!P.map.tmp&&v.s===P.map.s&&v.f===P.floor&&(P.map.rows[v.r]||[])[v.i]?v:null}
function koopPVs(){return koopGM().map(p=>({id:p.id,v:koopPVok(K.pvs[p.id])})).filter(x=>x.v)}
function koopPV(){const x=koopPVs()[0];return x?x.v:null}
function koopVK(v){return v.r+':'+v.i}
function koopVoteCheck(){const a=K.vote;if(!a||S.screen!=='doors'||!koopLive())return;const gm=koopGM(),vs=koopPVs();if(!gm.length)return;if(vs.length<gm.length){K.vT=0;return}
 const same=vs.filter(x=>koopVK(x.v)===koopVK(a));if(same.length===vs.length)return koopGo(a,0,vs.map(x=>x.id));
 if(a.r===2&&vs.every(x=>x.v.r===2)){log(same.length?T_("Ihr teilt euch am Scheideweg auf. Eine Etage weiter trefft ihr euch wieder."):T_("Ihr trennt euch am Scheideweg. Eine Etage weiter trefft ihr euch wieder."),'sys');return koopGo(a,1,same.map(x=>x.id))}if(!K.vT)K.vT=Date.now()}
/* Los: die meisten Stimmen gewinnen, bei Gleichstand der Zufall. Es entscheidet der Anführer der Gruppe. */
function koopLos(){const vs=[{v:K.vote},...koopPVs()],c={};for(const x of vs)c[koopVK(x.v)]=(c[koopVK(x.v)]||0)+1;const mx=Math.max(...Object.values(c)),top=vs.filter(x=>c[koopVK(x.v)]===mx);return top[Math.floor(Math.random()*top.length)].v}
function koopGo(v,split,ids){if(lock)return setTimeout(()=>koopGo(v,split,ids),200);K.vote=null;K.pvs={};K.vT=0;if(split)K.fork=P.map.s;const nd=`${P.map.s}:${v.r}:${v.i}`;K.grp=(ids||[]).length?nd:null;K.grpIds=ids||[];K.goNow=1;try{mapPick(v.r,v.i)}catch(e){console.error(e)}K.goNow=0;render()}
const _kReach=mapReach;mapReach=function(M,r){if(koopLive()&&K.fork===M.s&&r===3)return M.rows[3].map((_,i)=>i);return _kReach(M,r)};
function koopSeed(){return koopLive()&&K.node?K.code+'#'+P.floor+'#'+K.node:null}
/* Tor: am Wächter trefft ihr euch alle */
function koopGateMiss(){return koopUp().filter(p=>K.gates[p.id]!==K.myGate)}
const _kAdv=advance;advance=function(){if(koopLive()){const nf=P.floor+1;if(nf%5===0){try{const ms=koopUp();if(ms.length&&ms.every(p=>(p.g||0)<P.gold))koopTrDone('gold')}catch(e){}if(K.gate!==nf&&koopUp().length){K.myGate=nf;koopSend({t:'gate',f:nf});if(koopGateMiss().length){S.screen='kgate';koopStatus(true);return}}K.gate=nf;K.node='b'+nf;K.joint=false;K.grp=K.node;K.grpIds=koopUp().filter(p=>K.gates[p.id]===nf).map(p=>p.id)}else K.node=null}return _kAdv()};
function koopGateGo(){const nf=K.myGate;K.gate=nf;K.node='b'+nf;K.joint=false;K.grp=K.node;K.grpIds=koopUp().filter(p=>K.gates[p.id]===nf).map(p=>p.id);koopSend({t:'gate',f:nf});_kAdv();koopStatus(true);render()}
/* Gemeinsamer Kampf: Gegner-LP als Anteil abgleichen */
function koopFlush(silent){if(!E||K.eObj!==E)return;const f=E.hp/E.maxHp,d=K.lastF-f;if(Math.abs(d)>1e-6){K.lastF=f;if(K.joint)koopSend({t:'dmg',nk:K.node,d})}}
function koopScale(n){n=Math.max(2,Math.min(KMAX,n));K.fn=n;E.maxHp=Math.round(E.maxHp*KFAC_[n]);E.hp=Math.round(E.hp*KFAC_[n]);E.atk=Math.round(E.atk*KATK_[n])}
function koopTick(){if(!koopLive())return;koopAgain();koopEven();const at=koopAt(),same=at.length>0;
 if(S.screen==='combat'&&E){if(K.eObj!==E){K.eObj=E;P.kcov=0;K.anyDown=0;K.wantFoe=false;K.foeOk=0;K.myPick=null;K.rd=0;for(const id in K.picks)if(K.picks[id].nk!==K.node)delete K.picks[id];const mates=koopMates();K.joint=!!K.node&&mates.length>0;
   if(K.joint){const late=at.find(p=>p.scr==='combat'&&p.eh!=null&&p.eh<1);if(late||!koopLead(mates)){K.wantFoe=true;koopSend({t:'foeq',nk:K.node})}koopScale(1+mates.length);const rdp=at.filter(p=>p.scr==='combat');if(rdp.length)K.rd=Math.max(...rdp.map(p=>p.rd||0));if(late)E.hp=Math.max(1,Math.round(E.maxHp*late.eh));log(T_("Ihr kämpft gemeinsam. {0} hält mehr aus.",E.name),'sys');koopSoft()}K.lastF=E.hp/E.maxHp}
  else{if(!K.joint&&same&&E.hp>0){K.joint=true;const late=at.find(p=>p.scr==='combat'&&p.eh!=null&&p.eh<1);if(late){K.wantFoe=true;koopSend({t:'foeq',nk:K.node})}koopScale(1+at.length);const rdp=at.filter(p=>p.scr==='combat');if(rdp.length)K.rd=Math.max(K.rd,...rdp.map(p=>p.rd||0));if(late)E.hp=Math.max(1,Math.round(E.maxHp*Math.min(late.eh,E.hp/E.maxHp)));K.lastF=E.hp/E.maxHp;log(T_("{0} kommt dazu.",koopNames(at)),'sys');koopSoft()}koopFlush()}
  if(K.wantFoe){if(!K.fq0)K.fq0=Date.now();if(Date.now()-K.fq0>8000){K.wantFoe=false;K.fq0=0}else if(Date.now()-(K.fqT||0)>900){K.fqT=Date.now();koopSend({t:'foeq',nk:K.node})}}else K.fq0=0;
  if(K.joint&&E.hp<=0&&!lock&&!K.down&&!E._kw&&S.screen==='combat'){E._kw=1;try{win()}catch(e){}render()}}
 if(S.screen!=='combat'&&K.myPick)K.myPick=null;
 if(K.myPick&&!lock&&!koopRound())koopRes();
 if(S.screen==='doors'&&K.vote&&K.vT&&Date.now()-K.vT>15000&&!lock){const gm=koopGM(),vs=koopPVs();if(vs.length===gm.length&&gm.length&&koopLead(gm.map(p=>p.id))){const v=koopLos();koopSend({t:'go',s:v.s,r:v.r,i:v.i,f:v.f});log(T_("Das Los entscheidet."),'dim');koopLosN();koopGo(v,0,gm.map(p=>p.id))}}
 {const t=koopTrait();if(t!==undefined&&K.trAnn!==K.trS){K.trAnn=K.trS;if(t===K.me)try{warnB(T_("Der Stein flüstert dir etwas zu. Du bist der Verräter. Niemand darf es merken."),'bad')}catch(e){}}}
 if(Date.now()-K.lastSt>5000)koopStatus(true)}
/* Gemeinsame Runden: alle am Feld wählen, dann läuft die Runde. Der Gegner schlägt nach einem von euch. */
function koopFP(){return koopAt().filter(p=>p.scr==='combat')}
function koopRound(){return koopLive()&&S.screen==='combat'&&E&&K.joint&&E.hp>0&&K.eObj===E&&!K.down&&koopFP().length>0}
function koopTgt(rd,ids,cl){const pool=(cl&&cl.length?cl:ids).slice().sort();return pool[koopH(K.code+'|'+K.node+'|'+rd)%pool.length]}
function koopKN(k){return k==='atk'?T_("Angriff"):k==='def'?T_("Abwehren"):k==='potion'?cap1(T_("Heiltrank")):k==='skill'?CLS[P.cls].skill.name:k==='none'?T_("Aufheben"):T_("Gelegenheit")}
const _kAct=act;act=function(kind){if(K.resolving||kind==='flee'||!koopRound())return _kAct(kind);
 K.myPick={rd:K.rd,kind,ex:K.ex||''};K.ex='';koopSend({t:'pick',nk:K.node,rd:K.myPick.rd,kind,ex:K.myPick.ex});koopRes();if(K.myPick)render()};
function koopRes(force){const m=K.myPick;if(!m)return;if(lock)return setTimeout(()=>koopRes(force),200);const fp=koopFP(),all=fp.length&&fp.every(p=>K.picks[p.id]&&K.picks[p.id].nk===K.node);if(!all&&!force&&koopRound())return;
 const ps=all?fp.map(p=>Object.assign({id:p.id},K.picks[p.id])):[],rd=Math.max(m.rd,...ps.map(p=>p.rd||0)),ids=[K.me,...ps.map(p=>p.id)],cl=[...(m.ex?[K.me]:[]),...ps.filter(p=>p.ex).map(p=>p.id)];
 const t=ps.length?koopTgt(rd,ids,cl):K.me;for(const p of ps)delete K.picks[p.id];K.myPick=null;K.rd=rd+1;K.noHit=t!==K.me;K.noHitN=koopNm(t);
 const tp=ps.find(p=>p.id===t);if(tp&&tp.ex==='cov')log(T_("{0} stellt sich vor dich.",koopNm(t)),'good');if(m.ex&&t===K.me)log(m.ex==='cov'?(ps.length>1?T_("Du stellst dich vor die anderen."):T_("Du stellst dich vor {0}.",koopNm(ps[0]?ps[0].id:''))):T_("Du ziehst den Blick auf dich."),'good');
 const combo=ps.length>0&&m.kind==='atk'&&ps.every(p=>p.kind==='atk'),cnt=ps.length>0&&m.kind==='def'&&ps.some(p=>p.kind==='atk'),h0=E?E.hp:0;
 K.resolving=1;try{_kAct(m.kind)}catch(e){console.error(e)}finally{K.resolving=0;K.noHit=false}
 /* Gemeinsame Züge: greifen alle an, sitzt jeder Treffer tiefer; wehrt einer ab, während andere angreifen, kontert er */
 try{if(E&&E.hp>0&&S.screen==='combat'&&K.eObj===E){if(combo){const d=h0-E.hp;if(d>0){const x=Math.max(1,Math.round(d*KCOMBO));E.hp=Math.max(0,E.hp-x);log(T_("Gemeinsamer Schlag: Ihr trefft alle zugleich. +{0} Schaden.",x),'crit');P.kCb=(P.kCb||0)+1;if(P.kCb>=5)kF('kombo')}}
  else if(cnt){const x=Math.max(1,Math.round(atk()*KCNT-E.def*.5));E.hp=Math.max(0,E.hp-x);log(T_("Rückendeckung: Du hältst stand, während die anderen angreifen, und stößt nach. {0} Schaden.",x),'good')}}}catch(e){}
 if(m.kind==='skill'&&ps.length)koopSend({t:'aura',c:P.cls,nk:K.node});
 koopStatus(true);render()}
setInterval(()=>{try{koopTick()}catch(e){}},250);
setInterval(()=>{try{if(K.on&&!koopLive()&&Date.now()-K.lastSt>5000)koopStatus(true)}catch(e){}},1000);
setInterval(()=>{try{if(K.on&&(K.st==='wait'||K.role==='h'&&!P&&koopPeers().length<KMAX-1)&&(K.joined||K.bc))koopHello()}catch(e){}},3000);
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&K.on){if(K.reopen)K.reopen();koopHello()}}catch(e){}});
/* Verteilte Rätsel: In der Gruppe sieht jeder nur einen Teil der Inschrift. Alle bekommen dasselbe Rätsel. */
function koopRdIds(){return koopWith()&&K.node?[K.me,...koopMates()].sort():null}
function koopRdPick(own,gen){const ids=koopRdIds();if(!ids||ids.length<2)return null;const sd=koopSeed()+'#rd',L=own.length&&koopH(sd)%10<7?own:gen;return L[koopH(sd+'#i')%L.length]}
function koopRdText(rd){const ids=koopRdIds();if(!ids||ids.length<2)return rd.t;const t=nmEN(rd.t),pt=t.match(/[^.!?]+[.!?]+/g)||[t],k=ids.indexOf(K.me),mine=pt.filter((_,i)=>i%ids.length===k).map(x=>x.trim());return mine.length?mine.join(' … '):'…'}
function koopRdNote(){const ids=koopRdIds();return ids&&ids.length>1?`<br><span class="small dim">${T_("Der Rest der Inschrift ist zerkratzt. Was du nicht lesen kannst, sehen vielleicht die anderen.")}</span>`:''}
/* Zusammenbleiben lohnt sich: in gemeinsamen Kämpfen +5 % Splitter je Mitstreiter (Bruchteile werden gesammelt) */
function koopEss(e){if(!koopLive()||!K.joint||!e||!e.ess)return;K.essF=(K.essF||0)+e.ess*.05*Math.max(1,(K.fn||2)-1);const b=Math.floor(K.essF);if(b>0){K.essF-=b;P.ess+=b;log(T_("Gemeinsam: +{0} ✧",b),'goldt')}}
/* Helfen im Kampf: Fähigkeiten wirken in der Gruppe auch auf die anderen */
function koopAura(c,id){const n=koopNm(id);
 if(c==='krieger'){const a=Math.round(maxHp()*.1);P.kcov=(P.kcov||0)+a;K.covN=n;log(T_("{0} reißt den Schild hoch. Die nächsten {1} Schaden fängt {0} für dich ab.",n,a),'good')}
 else if(c==='klinge'){P.shCrit=1;log(T_("{0} reißt eine Lücke in die Deckung. Dein nächster Treffer wird ein Krit.",n),'good')}
 else if(c==='magier'){if(P.cd>0){P.cd--;log(T_("{0}s Runen hallen nach. Deine Fähigkeit lädt eine Runde schneller.",n),'good')}}
 else if(c==='blut'){const x=heal(Math.round(maxHp()*.06));if(x>0)log(T_("{0} teilt das Blut. +{1} LP",n,x),'good')}
 koopSoft()}
/* Fallen und Aufheben */
function koopFall(){if(!koopLive())return false;if(!koopUp().length){koopSend({t:'wipe'});return false}
 K.down=true;K.anyDown=1;K.downNode=K.node;P.hp=0;koopSend({t:'down',nk:K.node});log(T_("Alles wird schwarz. Du liegst am Boden, aber der Stein holt dich noch nicht."),'bad');S.screen='kdown';koopStatus(true);setTimeout(()=>{if(!lock)render()},0);return true}
function koopRevived(by){K.down=false;P.hp=Math.max(1,Math.round(maxHp()*KREV));log(T_("{0} zieht dich hoch. Du stehst wieder.",koopNm(by)),'good');
 if(E&&K.eObj===E&&K.node===K.downNode&&koopAt().length){if(E.hp>0){S.screen='combat';koopStatus(true);return render()}E._kw=1;try{win()}catch(e){}koopStatus(true);return render()}
 E=null;P.inFight=false;const bf=Math.ceil((P.floor+1)/5)*5;P.floor=Math.max(P.floor,bf-1);P.map=null;K.node=null;goDoors();koopStatus(true);render()}
function koopRevBtn(g,inFight,p){btn(g,T_("✚ {0} aufheben",koopNm(p.id)),()=>{P.kRv=(P.kRv||0)+1;if(P.kRv>=3)kF('retter');if(inFight){K.gaveRev=E;koopSend({t:'rev',to:p.id});log(T_("Du ziehst {0} hoch.",koopNm(p.id)),'good');p.down=false;act('none')}else{const c=Math.round(maxHp()*KCOST);P.hp=Math.max(1,P.hp-c);koopSend({t:'rev',to:p.id});p.down=false;log(T_("Du ziehst {0} hoch. −{1} LP",koopNm(p.id),c),'good')}},{cls:'big rar2',delay:400,sub:inFight?T_("Kostet deinen Zug · einmal pro Kampf · steht mit {0} % LP auf",Math.round(KREV*100)):T_("Kostet {0} % deiner LP · steht mit {1} % LP auf",Math.round(KCOST*100),Math.round(KREV*100))})}
function koopDownP(){return koopRunP().filter(p=>p.down)}
function koopShopRe(){if(S.screen==='room'&&S.roomKey==='haendler'){try{roomHaendler()}catch(e){}}koopSoft()}
/* Gruppen-Ereignis: die Kette über dem Abgrund. Wer klettert, braucht jemanden, der hält. */
/* K.grp: Feld, das die Gruppe gerade gemeinsam gewählt hat. Der Schnellste weiß sonst noch nicht, wer mitkommt. */
function koopKette(){const ids=koopWith()?koopMates():[];if(!ids.length||P.floor<3)return false;if(koopH(koopSeed()+'#kette')%100>=35)return false;K.kc={nk:K.node,me:null,done:0,t:Date.now(),ids};
 room(T_("Über dem Abgrund spannt sich eine rostige Kette von Wand zu Wand. In der Mitte hängt ein Bündel, verschnürt mit Lederriemen. Einer muss klettern. Einer muss halten."),()=>{const c=K.kc;
  if(c.done)return[{l:T_("Weitergehen"),fn:()=>{K.kc=null;next()}}];
  if(!c.me)return[{l:T_("Ich klettere"),sub:T_("Du holst das Bündel"),fn:()=>koopKC('k')},{l:T_("Ich halte"),sub:T_("Du sicherst die Kette"),fn:()=>koopKC('h')}];
  const wait=koopKWait(),gone=koopAlone()||!koopKLive().length||Date.now()-c.t>45000;return[{l:wait.length?T_("Warte auf {0} …",koopNames(wait.map(id=>({id})))):'…',sub:wait.length?T_("{0}. Die anderen entscheiden noch.",c.me==='k'?T_("Du kletterst"):T_("Du hältst")):'',dis:true,fn:()=>{}},...(gone?[{l:T_("Allein weitergehen"),sub:T_("Ohne Hilfe kommst du nicht heran"),fn:()=>{K.kc=null;next()}}]:[])]},'kette');return true}
/* Wer zählt: Mitspieler, die noch da sind (nicht am Tor, nicht schon 4 s woanders) */
function koopKLive(){const c=K.kc;if(!c)return[];const n=Date.now();return c.ids.filter(id=>{const p=K.ps[id];return p&&n-(p.t||0)<30000&&!p.down&&p.scr!=='kgate'&&(p.node===c.nk||n-c.t<4000||(K.kcs[id]&&K.kcs[id].nk===c.nk))})}
function koopKWait(){const c=K.kc;return koopKLive().filter(id=>!(K.kcs[id]&&K.kcs[id].nk===c.nk))}
function koopKC(c){if(!K.kc)return;K.kc.me=c;K.kcL={nk:K.kc.nk,c};koopSend({t:'kette',nk:K.kc.nk,c});koopKRes()}
function koopKRes(){const c=K.kc;if(!c||c.done||!c.me)return;const live=koopKLive();if(!live.length||koopKWait().length)return;
 const ch=[c.me,...live.map(id=>K.kcs[id].c)],nk=ch.filter(x=>x==='k').length,nh=ch.length-nk,two=ch.length===2;c.done=1;for(const id of live)delete K.kcs[id];
 if(c.me==='k'&&nh>=nk){const g=goldAmt(3);P.gold+=g;log(two?T_("{0} hält die Kette. Du hangelst dich hinaus und schneidest das Bündel los: {1} Gold.",koopNm(live[0]),g):T_("Die anderen halten die Kette. Du hangelst dich hinaus und schneidest ein Bündel los: {0} Gold.",g),'goldt')}
 else if(c.me==='h'&&nk>0&&nh>=nk){const g=goldAmt(1.2);P.gold+=g;log(two?T_("Du hältst die Kette, {0} klettert. Ihr teilt: {1} Gold für dich.",koopNm(live[0]),g):T_("Du hältst die Kette, die anderen klettern. Ihr teilt: {0} Gold für dich.",g),'goldt')}
 else if(c.me==='k'){const d=Math.round(maxHp()*.15);P.hp=Math.max(1,P.hp-d);log(two?T_("Ihr klettert beide. Die Kette reißt aus dem Fels, ihr schlagt hart an die Wand. Das Bündel fällt. −{0} LP",d):T_("Zu viele klettern, zu wenige halten. Die Kette reißt aus dem Fels, du schlägst hart an die Wand. −{0} LP",d),'bad')}
 else if(nk>nh)log(T_("Zu viele klettern, zu wenige halten. Die Kette reißt aus dem Fels. Du hältst nur noch ein loses Ende."),'bad');
 else log(two?T_("Ihr haltet beide die Kette und wartet. Niemand klettert. Das Bündel bleibt hängen."):T_("Ihr haltet alle die Kette und wartet. Niemand klettert. Das Bündel bleibt hängen."),'dim');
 koopStatus(true);setTimeout(koopSoft,0)}
SCR.kdown=function(){const up=koopUp();scene(T_("<p>Du liegst am Boden. Durch den Staub hörst du Schritte, weit weg.</p><p class=\"dim small\">{0}</p>",!up.length?(koopMany()?T_("Niemand aus der Gruppe ist erreichbar."):T_("Dein Partner ist nicht erreichbar.")):up.length===1&&!koopMany()?T_("{0} kann dich aufheben: im selben Kampf einmal, sonst am Tor zum Wächter. Fällt {1} auch, holt der Stein euch beide.",koopNm(up[0].id),koopNm(up[0].id)):T_("{0} können dich aufheben: im selben Kampf, sonst am Tor zum Wächter. Fallen alle, holt der Stein euch alle.",koopNames(up))));
 const g=group('');btn(g,T_("Aufgeben"),()=>{if(!S.kGive){S.kGive=1;return}S.kGive=0;K.down=false;koopSend({t:'wipe'});koopSend({t:'st',run:false});endRun(false)},{cls:S.kGive?'danger':'',sub:S.kGive?T_("Nochmal tippen: Der Stein holt dich zurück"):koopMany()?T_("Zurück zum Stein, die anderen gehen allein weiter"):T_("Zurück zum Stein, dein Partner geht allein weiter")})};
SCR.kgate=function(){const miss=koopGateMiss(),dn=koopDownP();scene(T_("<p>Du wartest vor dem Tor. Dahinter atmet etwas.</p><p class=\"dim small\">{0}</p>",koopAlone()?(koopMany()?T_("Niemand aus der Gruppe ist erreichbar."):T_("Dein Partner ist nicht erreichbar.")):[...miss.map(p=>T_("{0} ist noch unterwegs · Etage {1}{2}.",koopNm(p.id),p.f||'?',p.en?T_(" · kämpft: ")+esc(p.en):'')),...dn.map(p=>T_("{0} liegt am Boden.",koopNm(p.id)))].join('<br>')));
 const g=group('');if(!koopAlone())for(const p of dn)koopRevBtn(g,false,p);if(!miss.length&&koopUp().length)btn(g,T_("♛ Zusammen zum Torwächter"),koopGateGo,{cls:'big danger',delay:500});
 koopAccBtns(g);btn(g,T_("Nicht warten, allein hinein"),()=>{K.gate=K.myGate;K.node='b'+K.myGate;K.joint=false;K.grp=null;K.grpIds=[];_kAdv()},{delay:500,sub:T_("Der Wächter ist dann nur für dich")})};
SCR.koop=function(){const cn=K.st==='ok',ps=koopPeers(),full=ps.length>=KMAX-1;
 scene(T_("<h2 style=\"font-weight:normal\">Gemeinsam hinab</h2><p class=\"dim small\">Zwei bis vier Ankerträger, ein Abstieg. Ihr geht als Gruppe über die Karte: Jede Etage stimmt ihr ab, welches Feld ihr gemeinsam betretet. Nur einmal pro Kartenabschnitt, am Scheideweg (⑂), dürft ihr verschiedene Felder wählen und teilt euch für eine Etage auf. Im Kampf wählt jeder seinen Zug, dann läuft die Runde gemeinsam. Greift ihr alle an, trefft ihr härter. Wehrt einer ab, während die anderen angreifen, kontert er. Eure Fähigkeiten helfen auch den anderen, und Tränke könnt ihr euch zuwerfen. In gemeinsamen Kämpfen gibt es mehr Splitter. Der Gegner schlägt pro Runde nach einem von euch. Wer fällt, kann aufgehoben werden. Splitter, Beute und Freischaltungen bleiben bei jedem selbst.</p><p class=\"dim small\">Die Verbindung läuft über einen Server in Frankfurt. Gesendet werden nur Name, Klasse, LP, Etage, Kartenwahl und Kampfzüge, gespeichert wird nichts.</p>{0}{1}{2}{3}{4}",
  K.on&&K.role==='h'&&!full?T_("<p class=\"dim small\">Dein Code</p><div class=\"kcode\">{0}</div><p class=\"dim small\" style=\"text-align:center\">{1}</p>",K.code,cn?T_("Bis zu {0} weitere können noch beitreten.",KMAX-1-ps.length):T_("Gib ihn weiter. Warte auf die zweite Person …")):'',
  K.on&&K.st==='wait'&&K.role==='g'?T_("<p>Code <b>{0}</b> · {1}</p><p class=\"dim small\">Die Person mit der Gruppe muss das Spiel dafür offen haben.</p>",K.code,K.joined?T_("Server erreicht, warte auf die Gruppe …"):T_("Verbinde mit dem Server …")):'',
  K.on&&K.st==='wait'&&K.role==='h'?`<p class="dim small" style="text-align:center">${K.joined?T_("Server erreicht."):T_("Verbinde mit dem Server …")}</p>`:'',
  cn?(ps.length===1?T_("<p>Verbunden mit <b>{0}</b>. Wählt eure Klassen und steigt hinab.</p>",koopNm(ps[0].id)):T_("<p>In der Gruppe: <b>{0}</b>. Wählt eure Klassen und steigt hinab.</p>",koopNames(ps))):'',
  K.err?`<p class="bad small">${esc(K.err)}</p>`:''));
 const g=group('');
 if(!K.on){scene($('#scene').innerHTML+`<input id="kname" class="kin" maxlength="14" placeholder="${T_("Dein Name")}" value="${esc(K.name||meta.kname||'')}"><input id="kcode" class="kin" maxlength="4" placeholder="Code" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.3em">`);
  const nm=()=>{const v=(($('#kname')||{}).value||'').trim().slice(0,14)||'Ankerträger';K.name=v;meta.kname=v;saveMeta()};
  btn(g,T_("Gruppe eröffnen"),()=>{nm();let c='';for(let i=0;i<4;i++)c+=KCH[Math.floor(Math.random()*KCH.length)];koopConnect(c,'h')},{cls:'big',delay:300});
  btn(g,T_("Mit Code beitreten"),()=>{const c=(($('#kcode')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==4){K.err='Der Code hat vier Zeichen.';return}K.err='';nm();koopConnect(c,'g')},{delay:300})}
 else{if(K.role==='h')btn(g,K.trOn?T_("🗡 Mit Verräter: an"):T_("🗡 Mit Verräter: aus"),()=>{K.trOn=!K.trOn;koopStatus(true)},{delay:200,sub:T_("Der Stein wählt heimlich einen Verräter. Zu zweit nur vielleicht.")});else if(K.trOn)g.insertAdjacentHTML('beforeend',`<p class="small">🗡 ${T_("Die Gruppe spielt mit Verräter.")}</p>`);
  if(cn)btn(g,T_("Zur Klassenwahl"),()=>{S.screen='hub';S.hubTab='abstieg'},{cls:'big',delay:300});btn(g,T_("Verbindung trennen"),()=>{koopSend({t:'bye'});koopClose()},{delay:300})}
 btn(group(''),T_("Zurück"),()=>{S.screen='hub'},{delay:150})};
function koopHubBtn(g){const ps=koopPeers();btn(g,K.on?(K.st==='ok'?T_("👥 Gemeinsam hinab · mit {0}",koopNames(ps)):T_("👥 Gemeinsam hinab · wartet …")):T_("👥 Gemeinsam hinab"),()=>{S.screen='koop'},{sub:K.on&&K.st==='ok'?T_("Verbunden · deine nächste Klassenwahl startet den gemeinsamen Abstieg"):T_("Zu zweit bis zu viert absteigen, jeder auf seinem Gerät"),cls:K.st==='ok'?'rar2':''})}
CAMPSC.push('koop');
/* Lauf-Start und -Ende */
const _kStart=startRun;startRun=function(id){const r=_kStart(id);try{if(K.on&&K.st==='ok'&&koopConn()&&P&&!P.tut&&!P.duel&&!HC){P.koop=K.code;K.node=null;K.down=false;K.gate=0;K.myGate=0;K.gates={};K.maps={};K.pp={};K.pvs={};K.picks={};K.kcs={};K.grp=null;K.grpIds=[];K.solo=null;K.fork=null;K.essF=0;if(K.role==='h'){K.trS=K.trOn?Math.random().toString(36).slice(2,10):'';K.trIds=[K.me,...koopPeers().map(p=>p.id)].sort();K.trD={};K.accs={};K.acc=null;K.trUn=0;K.trCaught=0;K.trL=null}if(P.rl)P.rl.push(TD_("Koop: ja")+(koopPeers().length>1?' ('+(koopPeers().length+1)+')':''));koopStatus(true)}}catch(e){}return r};
const _kEnd=endRun;endRun=function(retreat){try{if(K.on&&P&&P.koop)koopTrEnd()}catch(e){}try{if(K.on){K.down=false;K.node=null;setTimeout(()=>koopStatus(true),50)}}catch(e){}return _kEnd(retreat)};
/* Anzeige: Gruppenleiste, Marker auf der Karte, Aufheben-Knöpfe */
const _kRender=render;render=function(){_kRender();try{koopAfter()}catch(e){}if(K.on){try{artFit()}catch(e){}try{pcTrim()}catch(e){}}};
function koopLine(p){if(Date.now()-(p.t||0)>30000||!p.run)return`<b>${koopNm(p.id)}</b> <span class="ko">· ${p.run?T_("Verbindung weg"):T_("im Lager")}</span>`;
 return T_("<b>{0}</b> · {1} · Etage {2} · {3}{4}",koopNm(p.id),esc(p.cls||''),p.f,p.down?'<span class="kd">gefallen</span>':`${p.hp}/${p.max} LP`,p.en&&p.node!==K.node?T_(" · kämpft: {0}{1}",esc(p.en),p.eh!=null?` (${Math.round(p.eh*100)} %)`:''):'')}
function koopAfter(){if(!K.on)return;koopStatus();if(!koopLive())return;const sc=$('#scene');if(!sc)return;const ps=Object.values(K.ps).filter(p=>p.run||Date.now()-(p.t||0)<30000);
 const h=K.st==='ok'?ps.map(koopLine).join('<br>'):'';
 let x='';const rnd=S.screen==='combat'&&koopRound();
 if(rnd){const fp=koopFP(),ids=[K.me,...fp.map(p=>p.id)],cl=fp.filter(p=>K.picks[p.id]&&K.picks[p.id].ex).map(p=>p.id),t=koopTgt(K.rd,ids,cl),st=fp.map(p=>K.picks[p.id]?T_("✓ {0}: {1}",koopNm(p.id),koopKN(K.picks[p.id].kind)):T_("{0} wählt noch …",koopNm(p.id))).join(' · ');
  x+=T_("<div class=\"kvl\">{0} · Der nächste Schlag gilt <b>{1}</b>{2}</div>",st,t===K.me?T_("dir"):koopNm(t),cl.includes(t)?T_(" (zieht ihn auf sich)"):'')}
 const grp=S.screen==='doors'&&P.map&&koopGroup(),M=P.map,r0=M?P.floor+1-M.s:-1;
 if(grp&&r0>=0&&r0<4){const gm=koopGM(),vs=koopPVs(),open=gm.filter(p=>!vs.some(v=>v.id===p.id));let t;
  if(K.vote&&!open.length&&vs.some(v=>koopVK(v.v)!==koopVK(K.vote)))t=T_("Ihr seid uneins. Einigt euch, sonst entscheidet gleich das Los.");
  else if(K.vote)t=T_("Du hast gewählt. Warte auf {0} …",open.map(p=>koopNm(p.id)+(!p.run?T_(" (noch im Lager)"):p.scr!=='doors'?T_(" (noch beschäftigt)"):'')).join(', '));
  else if(vs.length)t=vs.length===1?T_("{0} will zum markierten Ziel. Tippe es an, um mitzugehen.",koopNm(vs[0].id)):T_("{0} haben Ziele markiert. Tippe eins an, um mitzugehen.",vs.map(v=>koopNm(v.id)).join(', '));
  else t=gm.length>1?T_("Ihr geht als Gruppe. Tippt alle auf dasselbe Ziel."):T_("Ihr geht als Gruppe. Tippt beide auf dasselbe Ziel.");
  if(r0===2)t+=T_(" ⑂ Scheideweg: Nur hier dürft ihr verschiedene Felder wählen. Dann teilt ihr euch für eine Etage auf.");x+=`<div class="kvl">${t}</div>`}
 if(!koopAlone()&&['doors','kgate','room','loot'].includes(S.screen))x+=`<div>${KQM.map((q,i)=>`<span class="kq" data-q="${i}">${q}</span>`).join('')}</div>`;
 x+=koopTrLine();
 if(h||x)sc.insertAdjacentHTML('afterbegin',`<div class="kchip">${h?'👥 '+h:''}${x}</div>`);
 sc.querySelectorAll('.kq').forEach(el=>el.onclick=()=>{const i=+el.dataset.q;koopSend({t:'q',x:i});log(T_("Du: „{0}“",KQM[i]),'dim');el.style.opacity=.4});
 if(S.screen==='doors'&&M){const tk={},add=(pos,cl,t)=>{const k=pos.r+':'+pos.i;(tk[k]=tk[k]||[]).push(`<i class="ktok ${cl}">${t}</i>`)};
  if(grp){if(K.vote&&K.vote.s===M.s)add(K.vote,'me',esc((K.name||'?')[0]));for(const v of koopPVs())add(v.v,'',esc((K.ps[v.id].nm||'?')[0]))}
  else for(const id in K.pp){const q=K.pp[id],p=K.ps[id];if(q.s===M.s&&p&&p.run&&Date.now()-(p.t||0)<30000)add(q,'',esc((p.nm||'?')[0]))}
  for(const k in tk){const [r,i]=k.split(':'),n=document.querySelector(`.gmn[data-r="${r}"][data-i="${i}"]`);if(n)n.insertAdjacentHTML('beforeend',`<span class="ktw">${tk[k].join('')}</span>`)}
  if(grp&&K.vote)btn(group(''),T_("Nicht warten, allein gehen"),()=>{const v=K.vote;K.solo=P.floor;koopSend({t:'solo'});koopGo(v)},{delay:300,sub:koopMany()?T_("Du gehst ohne die anderen weiter"):T_("Du gehst ohne {0} weiter",koopPN())})}
 if(S.screen==='doors'&&!koopAlone()&&(P.floor+1)%5===0&&koopTrait()!==undefined&&!K.trUn){const g=group(T_('Verräter?'));koopAccBtns(g)}
 if(S.screen==='doors'&&!koopAlone()){const boss=(P.floor+1)%5===0,dn=koopDownP().filter(p=>boss||p.dn===K.node);if(dn.length){const g=group('');for(const p of dn)koopRevBtn(g,false,p)}}
 if(S.screen==='combat'&&K.joint&&E&&E.hp>0&&K.gaveRev!==E&&!koopAlone()){const dn=koopDownP().filter(p=>p.dn===K.node);if(dn.length){const g=group('');for(const p of dn)koopRevBtn(g,true,p)}}
 if(rnd){if(K.myPick){$('#actions').innerHTML='';const g=group(T_("Du hast gewählt: {0}{1}",koopKN(K.myPick.kind),K.myPick.ex==='cov'?T_(" · decken"):K.myPick.ex==='dist'?T_(" · ablenken"):''));btn(g,T_("Zurücknehmen"),()=>{K.myPick=null;koopSend({t:'unpick',nk:K.node})},{delay:150,sub:T_("Warte auf {0} …",koopNames(koopFP().filter(p=>!K.picks[p.id])))});btn(g,T_("Nicht warten"),()=>koopRes(true),{delay:150,sub:T_("Deinen Zug sofort ausführen")})}
  else{const fp=koopFP(),g=group(fp.length>1?T_("Als Gruppe"):T_("Zu zweit"));btn(g,fp.length>1?T_("🛡 Die anderen decken"):T_("🛡 {0} decken",koopNm(fp[0].id)),()=>{K.ex='cov';act('def')},{delay:300,sub:T_("Du wehrst ab und ziehst den nächsten Schlag auf dich")});btn(g,T_("👁 Ablenken"),()=>{K.ex='dist';act('atk')},{delay:300,sub:T_("Du greifst an und ziehst den nächsten Schlag auf dich")});
   if(P.potions>0)for(const p of fp)if(p.max&&p.hp<p.max*.7)btn(g,T_("🧪 Trank zu {0} werfen",koopNm(p.id)),()=>{P.potions--;koopSend({t:'pot',to:p.id,nk:K.node});log(T_("Du wirfst {0} einen Trank zu.",koopNm(p.id)),'dim');act('none')},{delay:300,sub:T_("Kostet deinen Zug · {0} hat {1}/{2} LP",koopNm(p.id),p.hp,p.max)})}}
 if(S.screen==='room'&&S.roomKey==='haendler'&&P.shop&&koopTog()){const lead=koopLead(koopMates());
  if(lead&&K.shopNk!==K.node){K.shopNk=K.node;K.soldN=P.shop.sh.soldI.length;koopSend({t:'shop',nk:K.node,sh:P.shop})}
  else if(!lead&&K.shopNk!==K.node&&Date.now()-(K.shopQ||0)>1500){K.shopQ=Date.now();koopSend({t:'shopq',nk:K.node});setTimeout(koopSoft,1600)}
  if(K.shopNk===K.node&&P.shop.sh.soldI.length>K.soldN){try{const ip=P.shop.sh.itemP,mx=ip.indexOf(Math.max(...ip));if(P.shop.sh.soldI.slice(K.soldN).includes(mx))koopTrDone('shop')}catch(e){}K.soldN=P.shop.sh.soldI.length;koopSend({t:'sold',nk:K.node,f:P.shop.f,i:P.shop.sh.soldI})}}
 if(S.screen==='room'&&S.roomKey==='haendler'&&koopTog()){const here=koopAt().filter(p=>p.scr==='room'),to=here.find(p=>p.id===S.kGive);
  if(!to){S.kGive=0;if(here.length){const g=group('');for(const p of here)btn(g,T_("🎁 {0} etwas geben",koopNm(p.id)),()=>{S.kGive=p.id},{delay:120,cls:'info',sub:T_("Gegenstände aus dem Rucksack oder Gold")})}}
  else{const g=group(T_("An {0} geben · dort {1} Platz frei",koopNm(to.id),to.bf||0));(P.bag||[]).forEach((it,ix)=>it.soul?0:btn(g,iName(it),()=>{const x=P.bag.splice(ix,1)[0];to.bf=Math.max(0,(to.bf||0)-1);koopSend({t:'gift',to:to.id,it:x});log(T_("Du gibst {0}: {1}.",koopNm(to.id),iName(x)),'dim')},{delay:250,dis:!(to.bf>0),sub:to.bf>0?'':T_("Rucksack ist voll")}));const gg=Math.min(50,P.gold||0);if(gg>0)btn(g,T_("{0} Gold",gg),()=>{P.gold-=gg;koopSend({t:'gift',to:to.id,g:gg});log(T_("Du gibst {0} {1} Gold.",koopNm(to.id),gg),'dim')},{delay:250});btn(g,T_("Fertig"),()=>{S.kGive=0},{delay:120})}}}
/* nach Neuladen wieder verbinden */
(function(){try{const s=JSON.parse(localStorage.getItem('tally_koop')||'null');if(s&&s.c&&localStorage.getItem(RUNSAVE)){K.name=s.n||meta.kname||'';koopConnect(s.c,s.r)}}catch(e){}})();
/* Verräter (freiwillig, vom Gastgeber eingeschaltet): Der Stein wählt heimlich einen. Zu zweit nur mit 50 % Chance.
   Gastgeber verteilt nur Salz und Mitgliederliste; jedes Gerät rechnet selbst, ob es der Verräter ist. */
const KTT=[['shop',"Kauf beim Händler das teuerste Stück, bevor es jemand anders tut."],['los',"Sorg dafür, dass in diesem Abschnitt zweimal das Los entscheidet."],['gold',"Komm mit mehr Gold am Tor an als alle anderen."]];
function koopTrHost(){return K.role==='h'?(koopLive()?K:null):koopPeers().find(p=>p.role==='h'&&p.run)}
function koopTrait(){if(!koopLive()||!K.trOn||!K.trS||!(K.trIds||[]).length||!koopTrHost())return undefined;const ids=K.trIds.slice().sort();if(ids.length<2)return null;if(ids.length===2&&koopH(K.trS+'#0')%2)return null;return ids.slice().sort((a,b)=>koopH(K.trS+a)-koopH(K.trS+b))[0]}
function koopIsTr(){return koopTrait()===K.me}
function koopSec(){return Math.floor(Math.max(0,P.floor)/5)}
function koopTask(){return KTT[koopH(K.trS+'#'+koopSec())%KTT.length]}
function koopTrDone(k){if(!koopIsTr()||K.trCaught)return;const t=koopTask(),s=koopSec();if(t[0]!==k||K.trD[s])return;K.trD[s]=1;log(T_("Der Stein ist zufrieden. Aufgabe erfüllt."),'sys');koopSoft()}
function koopTrLine(){const t=koopTrait();if(t===undefined)return'';if(koopIsTr()){const s=koopSec();return`<div class="kvl">🗡 ${K.trCaught?T_("Du bist aufgeflogen."):T_("Deine Aufgabe: {0}",T_(koopTask()[1]))+(K.trD[s]?' ✓':'')+(K.trL&&K.trL.s===s?T_(" (Los: {0}/2)",K.trL.n):'')}</div>`}return`<div class="kvl">🗡 ${K.trUn?T_("Der Verräter ist aufgeflogen."):(K.trIds||[]).length===2?T_("Vielleicht ist einer von euch ein Verräter."):T_("Einer von euch ist ein Verräter.")}</div>`}
function koopNeed(){return Math.floor(((K.trIds||[]).length-1)/2)+1}
function koopAccBtns(g){if(koopTrait()===undefined||K.trUn)return;const s=koopSec(),ps=koopUp().filter(p=>(K.trIds||[]).includes(p.id));if(K.acc&&K.acc.s===s){g.insertAdjacentHTML('beforeend',`<p class="small dim">${T_("Du hast {0} angeklagt.",koopNm(K.acc.who))}</p>`);return}
 for(const p of ps)btn(g,T_("⚖ {0} anklagen",koopNm(p.id)),()=>{K.acc={s,who:p.id};koopSend({t:'acc',s,who:p.id});log(T_("Du klagst {0} an.",koopNm(p.id)),'warn');koopSoft()},{delay:300,sub:T_("Trifft es den Verräter, bekommt ihr Splitter. Sonst kostet es dich 10 % deiner Splitter.")})}
function koopAccIn(m,id){K.accs[id]={s:m.s,who:m.who};if(m.who!==K.me||koopSec()!==m.s)return;const n=Object.values(K.accs).filter(a=>a.s===m.s&&a.who===K.me).length;if(n<koopNeed())return;const was=koopIsTr();koopSend({t:'unmask',s:m.s,was});koopUnmask(K.me,was)}
function koopUnmask(who,was){if(K.trUn)return;if(was){K.trUn=1;if(who===K.me){K.trCaught=1;log(T_("Sie haben dich durchschaut. Dein Lohn vom Stein ist verloren."),'bad')}else{const b=10+Math.round(P.floor/2);P.ess+=b;log(T_("{0} war der Verräter. Gut aufgepasst: +{1} ✧",koopNm(who),b),'goldt')}}
 else if(who!==K.me){if(K.acc&&K.acc.who===who&&K.acc.s===koopSec()){const c=Math.round(P.ess*.1);P.ess-=c;log(T_("{0} war es nicht. Die falsche Anklage kostet dich {1} ✧.",koopNm(who),c),'bad')}else log(T_("{0} war es nicht.",koopNm(who)),'dim')}else log(T_("Die Anklage geht ins Leere. Du warst es nicht."),'dim');koopSoft()}
function koopTrEnd(){const t=koopTrait();if(t===undefined)return;if(t===K.me){const d=Object.keys(K.trD).length;if(!K.trCaught&&d){const b=d*(8+Math.round(P.floor/2));P.ess+=b;log(T_("Niemand hat dich erkannt. Der Stein zahlt: +{0} ✧",b),'goldt')}}else sys(t?T_("Der Stein verrät es dir jetzt: {0} war der Verräter.",koopNm(t)):T_("Der Stein verrät es dir jetzt: Diesmal gab es keinen Verräter."))}
function koopLosN(){if(!koopIsTr())return;const s=koopSec();if(!K.trL||K.trL.s!==s)K.trL={s,n:0};K.trL.n++;if(K.trL.n>=2)koopTrDone('los')}
