// Ansicht im Lager: Leiste oben (campBar), schwebende Bereiche unten (#dock) und Tätigkeiten des Bereichs darüber (#dsub).
Object.assign(ICO,{cab:'<path d="M12 3v14M6 12l6 6 6-6M5 21h14"/>',cru:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',csc:'<path d="M4 8h11l5-2v3c-2 3-5 3-6 5v2h2v3H7v-3h2v-2C8 11 5 11 4 8z"/>',cla:'<path d="M12 4L3 20h18zM12 11l-4 9M12 11l4 9"/>',cwi:'<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>'});
const CAREA=[['abstieg','cab','Abstieg'],['vorb','cru','Rüsten'],['schmiede','csc','Schmiede'],['lager','cla','Lager'],['wissen','cwi','Wissen']];
const CSCR={forge:'schmiede',brut:'schmiede',bounty:'wissen',quests:'wissen',beast:'wissen',chronik:'wissen',kerben:'wissen',guild:'wissen',vows:'abstieg',leute:'lager'};
const CSUB={'vorb:anlegen':'armory','schmiede:schmieden':'forge','schmiede:veredeln':'forge','schmiede:schmelzen':'armory','schmiede:torvik':'brut','wissen:kopf':'bounty','wissen:auft':'quests','wissen:best':'beast','lager:leute':'leute'};
function campOn(){return!!meta.tut&&(!P||S.screen==='hub')&&(['hub','armory','ranks'].includes(S.screen)||!!CSCR[S.screen])}
function campArea(){const s=S.screen;return CSCR[s]||(s==='armory'?(S.armMulti?'schmiede':'vorb'):tabOn(S.hubTab||'abstieg')?S.hubTab||'abstieg':'abstieg')}
/* Herausforderungen erst nach dem ersten Abstieg oder mit angenommenem Code; vorher führt nur das ▾-Menü zur Code-Eingabe */
function chalOn(){return(meta.runs||0)>=1||!!meta.duel}
const FRC=()=>T_("Du kannst gegen Freunde antreten. Wer am Ende eines Abstiegs seinen Lauf teilt, verschickt damit einen Code oder Link. Du gehst dann durch dieselben Türen und versuchst, tiefer zu kommen.");
function codeGo(){S.hbOpen=false;S.duelIn=true;S.duelErr=0;campGo('abstieg','chal');render()}
/* Tätigkeiten je Bereich: [Kürzel, Beschriftung, Punkt für Neues]; die erste ist die Vorauswahl */
function campSubs(a){const m=meta,L=[],z=(k,l,on,dot)=>{if(on)L.push([k,l,dot])},runs=m.runs||0,la=tabOn('lager'),pk=Object.values(m.pack||{}).some(v=>v);
 if(a==='abstieg'){z('los',T_("Losgehen"),1);z('ziele',T_("Ziele"),runs>=1);z('chal',T_("Herausforderungen"),chalOn()||S.duelIn)}
 if(a==='vorb'){z('anlegen',T_("Anlegen"),la||(m.relics||[]).length||(m.mast||[]).length);z('training',T_("Training"),1);z('vorrat',T_("Vorräte"),(m.gold||0)>0||pk||la);z('begleiter',T_("Begleiter"),(m.pet&&m.pet.own&&m.pet.own.length)>0);z('stile',T_("Kampfstile"),runs>=2&&Object.keys(CLS).some(c=>!m.classes.includes(c)))}
 if(a==='schmiede'){z('schmieden',EN?'Craft':T_("Schmieden"),1);z('veredeln',T_("Veredeln"),1);z('schmelzen',T_("Einschmelzen"),1);z('torvik',T_("Torvik"),m.brutK||(m.mats||{}).wurm||(m.soulOwn||[]).length,!!m.zahnPend)}
 if(a==='lager'){z('ausbau',T_("Ausbau"),1,!!campReady());z('leute',T_("Leute"),bewL().length,bewNew());z('seile',T_("Seile"),(m.best||0)>=21||m.rope);z('frei',T_("Freischaltungen"),1)}
 if(a==='wissen'){z('ueber',T_("Übersicht"),1,kerbOpen()>0||wNewK('chronik'));z('kopf',T_("Kopfgeld"),(m.best||0)>=3||m.bounty.length,wNewK('bounty'));z('auft',T_("Aufträge"),1,wNewK('quests'));z('best',T_("Bestiarium"),(m.kills||0)>0,wNewK('beast'))}
 return L}
function campSub(a){const L=campSubs(a).map(x=>x[0]),w=(S.sub||{})[a];return L.includes(w)?w:L[0]}
function campCur(){const s=S.screen,a=campArea();return s==='forge'?(forgeRef()?'veredeln':'schmieden'):s==='brut'?'torvik':s==='armory'?(S.armMulti?'schmelzen':'anlegen'):s==='bounty'?'kopf':s==='quests'?'auft':s==='beast'?'best':s==='leute'?'leute':s==='hub'?campSub(a):a==='wissen'?'ueber':''}
function forgeRef(){return!!S.refSel||(S.sub||{}).schmiede==='veredeln'}
function campGo(a,u){if(u!=='chal')S.duelIn=false;S.sub=S.sub||{};u=u||campSub(a);S.sub[a]=u;S.hubTab=a;S.screen=CSUB[a+':'+u]||'hub';S.armMulti=u==='schmelzen';S.armPick=[];S.armSel=S.refSel=null;S.tvMsg=null;S.hbOpen=false;S.info=null;S.bewK=null;S.campTop=1}
function campNav(){const a=campArea(),u=campCur();if((meta.tabNew||{})[a]){meta.tabNew[a]=0;saveMeta()}
 const g=group('');for(const [k,i,l] of CAREA){const on=tabOn(k);btn(g,on?l:l+' 🔒',on?()=>campGo(k):()=>{sys(T_("Noch verschlossen. Varga zeigt es dir {0}.",TABW[k==='schmiede'?'lager':k]))},{delay:40,cls:on?'':'locked',dock:{i,t:nmEN(l),n:!on?'🔒':k!==a&&tabDot(k)?'•':'',on:k===a}})}
 const L=campSubs(a);if(L.length>1){const s=group('');s.parentElement.classList.add('subn');for(const [k,l,d] of L)btn(s,l+(d&&k!==u?' <b class="tdot">•</b>':''),()=>campGo(a,k),{delay:40,cls:'pl'+(k===u?' on':'')})}}
function campBar(hb){const g=meta.gold||0,k=(meta.bosses||meta.rank)?rankBadge():T_("Etage {0}",meta.best||0);
 hb.innerHTML=`<div class="hbm" role="button" tabindex="0" aria-expanded="${!!S.hbOpen}" aria-label="${T_("Alle Werte anzeigen")}"><div class="hbb"><span class="hbr">${k}</span><span class="c-ess">${meta.essence||0} ✧</span>${T_("<span class=\"c-gold\">{0} Gold</span>",g>99999?Math.floor(g/1000)+'k':g)}<span class="hbp">${S.hbOpen?'▴':'▾'}</span></div></div>`}
function campPanel(h){return h+`<div class="hzb"><button onclick="S.hbOpen=false;openCfg()">⚙ ${T_("Einstellungen öffnen")}</button><button onclick="shareGame()">📤 ${T_("Spiel teilen")}</button>${campOn()&&!chalOn()?`<button onclick="codeGo()">⚔ ${T_("Code eines Freundes eingeben")}</button>`:''}<button onclick="sndToggle();render()">${($('#snd')||{}).textContent||'♪'}</button></div><div class="pver" onclick="devTap()">${T_("Fortschritt wird in diesem Browser gespeichert.")} · ${$('#gver').textContent}</div>`}
/* Zeile mit Preis oder Tätigkeit am rechten Rand */
function rowB(g,l,r,fn,o={}){return btn(g,`<span class="rl">${l}</span><span class="pz">${r}</span>`,fn,{...o,cls:'row1 rw '+(o.cls||'')})}
function chipB(g,l,on,fn){return btn(g,l,fn,{cls:'chp'+(on?' on':''),delay:40})}
/* Kurzfassung der Werte: nur Teile, die mit einer Zahl beginnen */
function shortSt(it){return iStats0(it).split(' · ').map(x=>x.replace(/<[^>]+>/g,'').replace(/^Bonus: /,'')).filter(x=>/^[+−-]?\d/.test(x)).slice(0,3).join(' · ')}
function kurzD(d){return nmAll(d).replace(/ (im nächsten Abstieg|zum Start|(on|for|in) (the|your) next descent|at the start)\b/,'')}
/* Was im nächsten Abstieg dabei ist und was für ihn eingestellt ist */
function campLoad(){const pk=meta.pack||{},L=(meta.armory||[]).filter(i=>meta.take.includes(i.aid)).map(iName);if(meta.relicOn&&RELIC[meta.relicOn])L.push('✦ '+nmEN(RELIC[meta.relicOn].n));
 for(const q of QM)if(pk[q.id])L.push(`${pk[q.id]}× ${nmEN(q.n)}`);for(const h of HILDB)if(pk[h.id])L.push(nmEN(h.t));for(const q of NELL)if(pk[q.id])L.push(nmEN(q.n));return L}
function campActive(){const L=[];if(S.chal)L.push(S.chal==='day'?T_("Riss des Tages"):S.chal==='week'?T_("Riss der Woche"):S.chal==='rush'?T_("Der Weg zurück"):T_("Herausforderung eines Freundes"));if(S.trial)L.push(T_("Rangprüfung"));if(S.jump&&S.chal!=='day'&&S.chal!=='duel')L.push(T_("Ankersprung · Etage {0}",S.jump));return L}
function hildPack(){const mm=meta.mats||{},pk=meta.pack||{},mT=Math.min(4,Math.floor((meta.best||0)/10)),g=group(T_("Hild · Material statt Gold"));for(const h of HILDB){const t=+h.m.slice(1);if(t>mT&&!(mm[h.m]>0))continue;const on=!!pk[h.id];btn(g,h.t+(on?' ✓':''),()=>{meta.mats[h.m]-=h.n;meta.pack=Object.assign({},meta.pack||{},{[h.id]:1});saveMeta();try{smp('hammer',.45,1)}catch(e){}log(T_("Hild arbeitet {0} in deine Ausrüstung ein. {1} einen Abstieg lang.",h.a,h.p?T_("Sie halten"):T_("Das hält")),'goldt')},{sub:T_("{0} · <span class=\"mat\">{1}× {2} ({3})</span>",h.dF?h.dF():h.d,h.n,MATS[h.m].n,mm[h.m]||0),cls:on?'tk':'',dis:on||(mm[h.m]||0)<h.n})}}
function relUI(){relSync();const RL=(meta.relics||[]).filter(k=>RELIC[k]);if(RL.length){const gr=group(T_("Relikt · eins pro Abstieg")),cur=meta.relicOn&&RL.includes(meta.relicOn)?meta.relicOn:null;btn(gr,cur?`✦ ${RELIC[cur].n}`:T_("Kein Relikt gewählt"),()=>{S.relO=!S.relO},{cls:'exp'+(S.relO?' open':'')+(cur?' rar3':''),sub:cur?RELIC[cur].d:T_("{0} im Besitz · tippen zum Wählen",RL.length)});if(S.relO){for(const k of RL)if(k!==cur)btn(gr,RELIC[k].n,()=>{meta.relicOn=k;S.relO=0;saveMeta()},{sub:RELIC[k].d,delay:30});if(cur)btn(gr,T_("Ohne Relikt gehen"),()=>{meta.relicOn=null;S.relO=0;saveMeta()},{delay:30})}}}
