function armFab(){let el=document.getElementById('armfab');if(!el){el=document.createElement('button');el.id='armfab';el.onclick=()=>{S.forgedN=0;S.forged=null;S.screen='armory';render();try{window.scrollTo(0,0)}catch(e){}};document.body.appendChild(el)}if(S.screen!=='forge')S.forgedN=0;const n=S.forgedN||0;el.style.display=n?'':'none';if(n)el.textContent=T_("⚒ Zur Waffenkammer · {0} neu",n)}
function goldFab(){let el=document.getElementById('goldfab');if(!el){el=document.createElement('div');el.id='goldfab';document.body.appendChild(el)}const on=['hub','forge','guild','bounty','quests'].includes(S.screen)&&(meta.gold||0)>0;el.style.display=on?'':'none';if(on)el.textContent=(meta.gold||0).toLocaleString(EN?'en-US':'de-DE')+T_(" Gold")}
document.addEventListener('pointerdown',()=>{try{if(P&&S.screen==='room'&&S.roomKey==='haendler')S.shopSlim=P.floor}catch(e){}},true);
['pointerdown','touchend','keydown'].forEach(ev=>document.addEventListener(ev,()=>{try{auInit()}catch(e){}},{capture:true,passive:true}));setTimeout(()=>{try{auInit()}catch(e){}},50);
// Bildausschnitt beim Weitergehen: ohne Animation, im selben Zug wie das Zeichnen, und nur wenn sonst etwas Wichtiges verdeckt wäre.
const SCRRUN=['combat','room','doors','loot','gate','acard','perks','prf','fire'],SCRTOP=['forge','beast','guild','bounty','quests','chronik','settings','save','ranks','hub','inv','scar','rite','end'];
function scrFit(y0){const app=$('#app'),sc=$('#scene');if(!app||!sc)return;const go=y=>window.scrollTo({top:Math.max(0,y),behavior:'auto'}),k=S.screen+'|'+(P?P.floor:'')+'|'+(S.screen==='combat'&&E?E.name:''),old=S._scrK,run=!!P&&SCRRUN.includes(S.screen);
if(run){const top=sc.getBoundingClientRect().top+window.scrollY-48;
// Kurze Bildschirme unten auffüllen, sonst schiebt der Browser die Seite beim Wechsel von allein nach oben.
app.style.minHeight=`calc(100vh + ${Math.max(0,Math.round(top))}px)`;
if(k!==old&&old!==undefined){const b=S._scrBk;if(b&&b.k===k)go(b.y);else{go(y0);const w=[...document.querySelectorAll(S.screen==='doors'&&document.querySelector('.gmn.go')?'.gmn.go':'#actions .btn')],r=sc.getBoundingClientRect().top;if(r<0||w.some(e=>e.getBoundingClientRect().bottom>window.innerHeight))go(top)}}
S._scrBk=null}
else{app.style.minHeight='';if(P&&SCRTOP.includes(S.screen)&&S.screen!==S._lastScr&&old!==undefined&&SCRRUN.includes(old.split('|')[0]))S._scrBk={k:old,y:y0}}
if(S.screen!==S._lastScr){if(SCRTOP.includes(S.screen)&&S._lastScr!==undefined)go(0);S._lastScr=S.screen}S._scrK=k}
/* Lagerzustand außerhalb eines Laufs: offene Szene samt Seite, laufende Saga, gewählte Prüfung/Sprung/Herausforderung, Endbildschirm. */
const CAMPK=HC?'riss_camp_hc':'riss_camp_v1';
function campSave(){if(TABX)return;const s=S.screen;try{if(P&&s!=='end'){if(!['settings','chronik','save','credits'].includes(s))localStorage.removeItem(CAMPK);return}
if(['settings','chronik','save','credits'].includes(s)&&S.prevScreen&&['story','end'].includes(S.prevScreen))return;
localStorage.setItem(CAMPK,JSON.stringify({st:s==='story'?S.story:null,sg:S.sagaId||null,tr:S.trial?1:0,ju:S.jump||0,ch:S.chal||null,end:s==='end'?S.end:null}))}catch(e){}}
function render(){if(TABX)return;const y0=window.scrollY||0;aggFlush();try{$('#shrb').style.display=(!P&&CAMPSC.includes(S.screen))?'':'none'}catch(e){}try{capItems()}catch(e){}try{wSeen()}catch(e){}setTimeout(()=>{try{goldFab()}catch(e){}try{armFab()}catch(e){}try{if(P&&P.winB&&P.winB.length&&['doors','loot','gate','room'].includes(S.screen)){const w=P.winB;P.winB=[];for(const [t,c] of w)warnB(t,c==='bad'?'bad':'good')}}catch(e){}},0);BAG=BAG0+((meta.camp||0)>=3?1:0);
checkQuests();playTick();
if(S.screen!=='settings'){giveArm=false;resetArm=false}
try{if(!P&&CAMPSC.includes(S.screen))localStorage.setItem('riss_ui',JSON.stringify({s:S.screen,t:S.hubTab||null,fs:S.fSlot||null,ft:S.fType||null}))}catch(e){}
try{rankInit();contractTick()}catch(e){}
$('#stats').innerHTML=statsHTML();$('#actions').innerHTML='';SCR[S.screen]();
// Erst nach dem Zeichnen speichern: Karte, Wurmgang und Siegel werden dabei ausgewürfelt und sollen beim Neuladen gleich bleiben.
if(P&&!['hub','end','chronik','settings','save'].includes(S.screen))lsPut(RUNSAVE,()=>JSON.stringify({v:2,P,E,S:{screen:S.screen,queue:S.queue,doors:S.doors,ptitle:S.ptitle,choices:S.choices,item:S.item,lootAuto:S.lootAuto,lootDelta:S.lootDelta,lootOn:S.screen==='loot'&&!!S.item&&P[SK[S.item.slot]]===S.item,story:S.story,acard:S.acard,roomKey:S.roomKey,rdI:S.rdI,rdK:S.rdK,invSel:S.invSel,fireOpen:S.fireOpen,shopTab:S.roomKey==='haendler'&&S.room?S.room.tab:null,shopO:S.shopO,sg:S.sagaOn?S.sagaId:null},logs:logs.slice(0,15)}));
campSave();
try{const fs=S.screen==='story';document.body.classList.toggle('fsst',fs);if(fs&&S._stI!==S.story.id+S.story.i){S._stI=S.story.id+S.story.i;$('#stage').scrollTop=0}}catch(e){}
if(S.flash){const st=$('#stage'),f=S.flash;S.flash=null;if(st){st.classList.remove('fl-good','fl-bad');void st.offsetWidth;st.classList.add('fl-'+f);setTimeout(()=>st.classList.remove('fl-'+f),1700)}}
if(S.tabFix){S.tabFix=0;try{const t=document.querySelector('#actions .tabrow'),gp=t&&t.parentElement;if(gp){const y=gp.getBoundingClientRect().top+window.scrollY-6;if(window.scrollY>y)window.scrollTo({top:y,behavior:'auto'})}}catch(e){}}
try{const shop=P&&S.screen==='room'&&S.roomKey==='haendler';document.body.classList.toggle('nolog',!!(shop||!['combat','room','doors','loot','gate','acard','story','end','perks','fire'].includes(S.screen)));if(shop&&S.shopSlim===P.floor){const a=document.querySelector('#scene .art');if(a&&!a.classList.contains('slim')){const h0=a.offsetHeight;a.classList.add('slim');if(S._slimF!==P.floor){S._slimF=P.floor;const d=h0-a.offsetHeight;if(d>0&&window.scrollY>0)window.scrollBy(0,-d)}}}}catch(e){}
if(P&&P.contract&&!P.tut&&S.screen==='doors'){const c=P.contract;$('#scene').insertAdjacentHTML('beforeend',`<div class="srow small contract">${c.done?'✓':'◆'} ${c.w?T_("Wette"):T_("Auftrag")}: ${CON[c.id].t(c.n)} <span class="c-ess">${c.r} ✧</span></div>`)}
const th=tutHint();if(th)$('#scene').innerHTML=th+$('#scene').innerHTML;
let ah='';try{ah=artFor()}catch(e){}if(ah){const hit=S.screen==='combat'&&E&&S.lastE===E&&E.hp<S.lastEhp;if(hit)ah=ah.replace('class="art','class="art hitfx ');try{ah=artOv(ah)}catch(e){}$('#scene').innerHTML=ah+$('#scene').innerHTML}
S.lastE=E;S.lastEhp=E?E.hp:null;if(S.screen==='doors')try{npathUp()}catch(e){}
{const st=$('#stage');if(st&&st.classList&&st.classList.remove){const hurt=P&&S.lastPhp!=null&&P.hp<S.lastPhp&&S.screen==='combat';st.classList.remove('hurtfx');if(hurt){void st.offsetWidth;st.classList.add('hurtfx')}}S.lastPhp=P?P.hp:null}
try{audioScene()}catch(e){}
try{const low=!!(P&&!P.tut&&['combat','doors','room','loot','perks','gate','inv'].includes(S.screen)&&P.hp>0&&P.hp/maxHp()<.25);document.body.classList.toggle('lowhp',low);AU.lowhp=low}catch(e){}
$('#log').innerHTML=logs.slice(0,3).map((l,i)=>`<div class="${l.c}" style="opacity:${Math.max(.15,1-i*.22)}">${fxc(l.t)}</div>`).join('');{const t=$('#logtog');if(t)t.textContent=logs.length>3?T_("▸ alle {0}",logs.length):''}
{let sh=document.getElementById('logsh');if(S.logOpen&&logs.length){if(!sh){sh=document.createElement('div');sh.id='logsh';document.body.appendChild(sh);sh.addEventListener('click',ev=>{if(ev.target.id==='logsh'||ev.target.closest('.lsx')){S.logOpen=false;render()}})}sh.innerHTML=T_("<div class=\"lsp\"><div class=\"lsh\">Verlauf<span class=\"lsx\">✕</span></div><div class=\"lsl\">{0}</div></div>",logs.map(l=>`<div class="${l.c}">${fxc(l.t)}</div>`).join(''));document.body.classList.add('lsopen')}else{if(sh)sh.remove();document.body.classList.remove('lsopen');if(S.logOpen&&!logs.length)S.logOpen=false}}
try{scrFit(y0)}catch(e){}
{const m=$('#mini');if(m){m.innerHTML=P&&!['hub','end','story','chronik'].includes(S.screen)?`<span class="c-hp">LP</span> ${Math.max(0,P.hp)}/${maxHp()}${bar(P.hp,maxHp(),'var(--red)')}${P.comp?`<span style="color:#7fd1b9">${P.comp.n.split(' ')[0]}</span> ${Math.max(0,P.comp.hp)}${bar(P.comp.hp,P.comp.max||P.comp.hp,'#3fa98a')}`:''}${E&&S.screen==='combat'?`<span class="mE">${E.name.split(' ·')[0]}</span> ${Math.max(0,Math.ceil(E.hp))}${bar(E.hp,E.maxHp,'var(--orange)')}`:''}`:'';miniCheck()}}}
function miniCheck(){const m=$('#mini'),st=$('#stats');if(!m||!st||!st.getBoundingClientRect)return;const hb=st.querySelector('.bar2')||st;const hide=!m.innerHTML||hb.getBoundingClientRect().bottom>4;m.classList.toggle('on',!hide)}
try{window.addEventListener('scroll',()=>{try{miniCheck()}catch(e){}},{passive:true})}catch(e){}

