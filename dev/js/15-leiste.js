// Ansicht im Abstieg: Leiste oben (#hb), ausklappbare Werte (#stats), schwebende Symbolzeile unten (#dock) und Maße der Gebietskarte.
const ICO={back:'<path d="M20 12H5M11 6l-6 6 6 6"/>',go:'<path d="M4 12h15M13 6l6 6-6 6"/>',bag:'<path d="M7 9a5 5 0 0 1 10 0v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM9.500 5V3h5v2M7 14h10"/>',pot:'<path d="M9 3h6M10 3v5l-5 9a3 3 0 0 0 3 4h8a3 3 0 0 0 3-4l-5-9V3M7.500 14h9"/>',fire:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3.500 4C12.500 9 12.500 6 12 3z"/>',bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10.500 21h3M12 5V3"/>',wall:'<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>',key:'<circle cx="8" cy="8" r="4.500"/><path d="M11.500 11.500L20 20M17 17l2.500-2.500M14 14l2-2"/>'};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
function barOn(){return campOn()||!!P&&!['hub','end','story','chronik','settings','save','consent','gem','steinm'].includes(S.screen)}
function barEl(id){let e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;document.body.appendChild(e)}return e}
function hbToggle(on){S.hbOpen=on===undefined?!S.hbOpen:on;S.info=null;render()}
// Etage für die Anzeige: Ab dem Gebietsbanner zählt schon die neue Etage, P.floor springt erst mit der Raumwahl.
function floorS(){return P.acN===P.floor+1?P.acN:P.floor}
function hbDraw(){const on=barOn(),hb=barEl('hb'),bd=barEl('hbd');S._camp=campOn();document.body.classList.toggle('run',on);document.body.classList.toggle('camp',S._camp);
 if(!on||S._hbS!==S.screen)S.hbOpen=false;S._hbS=S.screen;document.body.classList.toggle('hbopen',!!S.hbOpen);bd.onclick=()=>hbToggle(false);
 if(!on){hb.innerHTML='';return}
 if(S._camp)campBar(hb);else hbRun(hb);
 const m=hb.querySelector('.hbm');m.onclick=()=>hbToggle();m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hbToggle()}}}
function hbRun(hb){
 const g=P.gold||0,c=P.comp;
 hb.innerHTML=`<div class="hbm" role="button" tabindex="0" aria-expanded="${!!S.hbOpen}" aria-label="${T_("Alle Werte anzeigen")}"><div class="hba"><span class="c-hp">LP</span><span>${Math.max(0,P.hp)}/${maxHp()}</span>${bar(P.hp,maxHp(),'var(--red)',S.screen==='combat'?S.lastPhp:null,.6)}${c?`<span class="hbc">${esc(String(c.n).split(' ')[0])}</span><span>${Math.max(0,c.hp)}</span>${bar(c.hp,c.max||c.hp,'#3fa98a')}`:`<span class="dim">${T_("Etage {0}",floorS())}</span>`}</div>
<div class="hbb"><span class="c-atk" aria-label="${T_("Angriff {0}",atk())}">⚔ ${atk()}</span><span class="c-def" aria-label="${T_("Verteidigung {0}",def())}">⛨ ${def()}</span>${T_("<span class=\"c-gold\">{0} Gold</span>",g>99999?Math.floor(g/1000)+'k':g)}<span class="c-pot">${P.potions}/${potMax()} ${T_("Tränke")}</span><span class="c-key" aria-label="${T_("Schlüssel")}: ${P.keys||0}">${ico('key')} ${P.keys||0}</span><span class="hbp">${S.hbOpen?'▴':'▾'}</span></div></div>${E&&S.screen==='combat'?`<div class="hbe"><span class="mE">${E.name.split(' ·')[0]}</span> ${Math.max(0,Math.ceil(E.hp))}${bar(E.hp,E.maxHp,'var(--orange)',S.lastE===E?S.lastEhp:null)}</div>`:''}`}
/* Ausgeklappte Werte: jede Zeile öffnet ihre Herkunft samt Summe (infoHTML) */
function runPanel(){if(!S.hbOpen)return'';const L=[],z=(id,c,n,v)=>L.push(`<div class="hz${S.info==='s:'+id?' on':''}" data-i="s:${id}"><span class="${c}">${n}</span><span class="r">${v} <i>${S.info==='s:'+id?'▾':'▸'}</i></span></div>${S.info==='s:'+id?infoHTML(S.info):''}`);
 const wd=T_("Lebenspunkte"),ct=P.contract;
 z('hp','c-hp',wd,`${Math.max(0,P.hp)} / ${maxHp()}`);z('atk','c-atk',T_("Angriff"),atk());z('def','c-def',T_("Verteidigung"),def());
 z('crit','fx-crit',T_("Krit-Chance"),`${crit()} %${critOver()?` ×${critMul().toFixed(1).replace('.',EN?'.':',')}`:''}`);
 if(dodge())z('dodge','fx-dodge',T_("Ausweichen"),dodge()+' %');if(lsP())z('ls','fx-ls',T_("Lebensraub"),lsP()+' %');
 if(stunP())z('stun','fx-stun',T_("Betäubungschance"),Math.min(100,stunP())+' %');if(wp('bleed'))z('bleed','fx-bleed',T_("Blutungschance"),Math.min(100,wp('bleed'))+' %');
 if(skillP())z('skill','c-ess',T_("Fähigkeitsschaden"),(skillP()>0?'+':'')+skillP()+' %');if(luckV())z('luck','c-gold',T_("Glück"),luckV());
 z('xp','c-xp',T_("Erfahrung"),`${P.xp} / ${P.xpNext}`);z('gold','c-gold','Gold',P.gold);z('ess','c-ess',T_("Seelensplitter"),P.ess);
 z('pot','c-pot',T_("Heiltränke"),`${P.potions} / ${potMax()}`);z('key','c-key',T_("Schlüssel im Gepäck"),P.keys||0);if(P.gkey)z('gkey','c-key',T_("Gnadenbrief"),P.gkey);
 z('fire','c-fire',T_("Zunder"),P.kindling||0);if(P.bells)z('bell','c-key',T_("Händlerglocken"),P.bells);
 if(P.comp)z('comp','good',esc(P.comp.n),`${Math.max(0,P.comp.hp)} / ${P.comp.max||P.comp.hp}`);
 const mt=Object.values(P.mats||{}).reduce((a,b)=>a+b,0);if(mt)z('mat','mat',T_("Material"),mt);
 if(P.mod&&P.mod!=='ruhig'&&RMODS[P.mod])z('mod','',P.daily?T_("Riss des Tages"):P.weekly?T_("Riss der Woche"):T_("Besonderheit"),RMODS[P.mod].n);
 return `<div class="hzh"><span><b>${CLS[P.cls].name}</b> · ${T_("Stufe {0}",P.lvl)}</span><span class="dim">${T_("Etage {0}",floorS())} · ${areaOf(floorS()).name}${!P.tut&&(P.startBest||0)>=2&&floorS()>(P.startBest||0)?T_(" · <span class=\"neu\">Neuland</span>"):''}</span></div>${ct&&!P.tut?`<div class="small contract">${ct.done?'✓':'◆'} ${ct.w?T_("Wette"):T_("Auftrag")}: ${CON[ct.id].t(ct.n)} <span class="c-ess">${ct.r} ✧</span></div>`:''}${P.tmap?`<div class="small c-gold">🗺 ${T_("Etage {0}",P.tmap)}</div>`:''}${!P.weapon?T_("<div class=\"srow small\"><span class=\"bad\">Unbewaffnet · −40 % Angriff</span></div>"):''}${L.join('')}${gearHTML()}${S.info&&S.info[0]!=='s'?infoHTML(S.info):''}<div class="hzb"><button onclick="S.logOpen=true;render()">${T_("Verlauf ansehen")}</button><button onclick="openCfg()">⚙ ${T_("Einstellungen öffnen")}</button><button onclick="sndToggle();render()">${($('#snd')||{}).textContent||'♪'}</button></div>`}
/* Knöpfe mit o.dock wandern aus #actions in die Zeile unten, Gruppen mit .pop klappen darüber auf */
function dockUp(){const dk=barEl('dock'),pp=barEl('dpop'),ds=barEl('dsub');dk.innerHTML='';pp.innerHTML='';ds.innerHTML='';
 [...document.querySelectorAll('#actions .dk')].sort((a,b)=>a.dataset.o-b.dataset.o).forEach(b=>dk.appendChild(b));document.querySelectorAll('#actions .grp.pop').forEach(g=>pp.appendChild(g));document.querySelectorAll('#actions .grp.subn').forEach(g=>ds.appendChild(g));
 if(dk.children.length)document.querySelectorAll('#actions .grp').forEach(g=>{const r=g.querySelector('.row');if(!r||!r.children.length)g.remove()});
 dk.style.display=dk.children.length?'':'none';pp.style.display=pp.children.length?'':'none';document.body.classList.toggle('dockon',!!dk.children.length);document.body.classList.toggle('subon',!!ds.children.length);
 document.body.classList.toggle('mapon',S.screen==='doors'&&!!document.querySelector('#scene .gmap'));document.body.classList.toggle('mapneu',(meta.runs||0)<2);mapSize()}
function dockTop(){const d=document.getElementById('dock');return d&&d.children.length?d.getBoundingClientRect().top:window.innerHeight}
/* Zeilenabstand der Karte so wählen, dass sie möglichst ganz über die Symbolzeile passt */
function mapSize(){const b=document.querySelector('#scene .gmb');if(!b||!P||!P.map)return;const free=dockTop()-(b.getBoundingClientRect().top+window.scrollY)-20;mapRH=Math.max(92,Math.min(104,Math.floor((free-MAPT-MAPB)/4)));
 b.style.height=mapH()+'px';b.querySelectorAll('.gmn').forEach(n=>{n.style.top=(n.classList.contains('boss')?mapY(4)-30:mapY(+n.dataset.r)-30)+'px'});mapDraw(b,P.map,P.floor+1)}
/* Kampf: Gegnerbild nur so hoch, dass alle Knöpfe ohne Scrollen sichtbar sind. Innerhalb eines Kampfes wird es nur kleiner, damit nichts springt.
   Der Bildinhalt behält sein 16:9-Maß in .artw, sonst säßen die Leuchtpunkte falsch. */
const ARTMIN=52;
function artFit(){const a=document.querySelector('#scene>.art.img');document.body.classList.toggle('kampf',S.screen==='combat');if(!a||S.screen!=='combat'||!E)return;
 a.style.height='';a.style.aspectRatio='';const full=a.offsetHeight,W=window.innerWidth+'x'+window.innerHeight,o=S._artF,bs=[...document.querySelectorAll('#actions .btn')];if(!full||!bs.length)return;
 const over=Math.max(...bs.map(b=>b.getBoundingClientRect().bottom))+10-$('#stage').getBoundingClientRect().top+barEl('hb').offsetHeight+10-window.innerHeight;
 let h=Math.min(full,Math.max(ARTMIN,Math.floor(full-over)));if(o&&o.e===E&&o.w===W)h=Math.min(h,o.h);S._artF={e:E,w:W,h};if(h>=full)return;
 artCut(a,full,h)}
function artCut(a,full,h){let w=a.querySelector('.artw');if(!w){w=document.createElement('div');w.className='artw';[...a.children].forEach(c=>{if(!c.matches('.edge,.btitle,.stunov'))w.appendChild(c)});a.prepend(w)}
 w.style.top=-Math.round(Math.max(0,Math.min(full-h,full*(w.querySelector('img[src*="or0"]')?.64:.34)-h/2)))+'px';w.style.height=full+'px';a.style.aspectRatio='auto';a.style.height=h+'px'}
// Lager: Das Bild ist per CSS oder campFit nur ein Streifen. Der Inhalt behält auch hier 16:9, damit Leuchtpunkte, Mond und Adern auf dem Bild bleiben.
function artKeep(){const a=document.querySelector('#scene>.art.img');if(!a||a.querySelector('.artw'))return;const full=Math.round(a.clientWidth*9/16),h=a.clientHeight;if(!h||h>=full-1)return;artCut(a,full,h);const w=a.querySelector('.artw'),pe=/x3[2-5]\./.test(w.innerHTML);w.style.top=-Math.round(pe?Math.max(0,Math.min(full-h,full*.28-h/2)):(full-h)*.45)+'px'}
// Vollbild-Geschichten: Das Bild wird so hoch, dass auch die längste Seite samt Knöpfen auf den Bildschirm passt. Alle Seiten einer Geschichte bekommen dieselbe Höhe, damit beim Blättern nichts springt.
const STLAP=.1875;
function storyFit(){const B=document.body,st=$('#stage'),set=(h,t)=>{B.style.setProperty('--sth',h+'px');B.classList.toggle('steng',!!t)};
 if(S.screen!=='story'||!S.story){B.style.removeProperty('--sth');B.classList.remove('steng');return}
 const H=window.innerHeight,W=st.clientWidth,k=[S.story.id,W,H,LANG].join(),full=Math.round(H*.64),min=Math.min(full,Math.ceil(W*9/16));
 if(!S._stF||S._stF.k!==k){const D=STORIES[S.story.id],pg=stPages(S.story.id),sw=l=>l.split(/(?<=[.!?…“”])\s+(?=[„“A-ZÄÖÜ])/).map(x=>`<span class="sr">${x} </span>`).join(''),esc=t=>`<div class="story" style="margin-top:0">${t.split('\n').map(l=>`<p${l.startsWith('+')?' class="sys"':''}>${sw(l.startsWith('+')?l.slice(1):l)}</p>`).join('')}</div>`;
  const pr=document.createElement('div');pr.className='stprobe';
  pr.innerHTML=pg.map((t,i)=>`<div class="stp">${esc(t)}<div class="stdots"><i></i></div>${i<pg.length-1?T_("<div class=\"sttap\">Tippen zum Weiterlesen</div>")+'<div class="stpa"><div class="grp"></div></div>':`<div class="stpa"><div class="grp"><div class="row">${D.end().map(o=>`<button class="btn big"><span>${nmAll(o.l)}</span>${o.sub?`<small>${fxc(o.sub)}</small>`:''}</button>`).join('')}</div></div></div>`}</div>`).join('');
  st.appendChild(pr);const need=()=>Math.max(...[...pr.children].map(e=>e.offsetHeight)),fit=()=>Math.floor((H-28-need())/(1-STLAP));
  let t=0,h=(set(full,0),fit());if(h<min){t=1;set(full,1);h=fit()}pr.remove();S._stF={k,t,h:Math.max(min,Math.min(full,h))}}
 const F=S._stF;set(F.h,F.t);
 const over=st.scrollHeight-H;if(over>0&&F.h>min){F.h=Math.max(min,F.h-Math.ceil(over/(1-STLAP)));set(F.h,F.t)}
 if(!F.t&&st.scrollHeight>H){F.t=1;set(F.h,1)}}
// Übrige Räume im Abstieg: erst das Bild kürzen, dann den Verlauf ausblenden (er steht weiter unter ▾). Pro Raum wird das Bild nur kleiner, damit nichts springt.
const ROOMFIT=['doors','room','loot','gate','perks','acard'],ROOMMIN=80;
function roomFit(){const B=document.body;B.classList.remove('logweg');if(!barOn()||!ROOMFIT.includes(S.screen)||S.roomKey==='haendler'&&S.screen==='room'||B.classList.contains('mapon'))return;
 const a=document.querySelector('#scene>.art.img');if(!a||a.classList.contains('slim'))return;a.style.height='';a.style.aspectRatio='';
 const full=a.offsetHeight,min=Math.min(full,ROOMMIN),st=$('#stage'),lg=$('#log'),k=[S.screen,P.floor,S.screen==='room'?S.roomKey:'',window.innerWidth,window.innerHeight].join();if(!full)return;
 const pad=parseFloat(getComputedStyle($('#app')).paddingBottom)||0,mb=parseFloat(getComputedStyle(st).marginBottom)||0;
 const over=()=>Math.ceil((lg.offsetHeight?lg.getBoundingClientRect().bottom:st.getBoundingClientRect().bottom+mb)-st.getBoundingClientRect().top+barEl('hb').offsetHeight+10+pad-window.innerHeight);
 let o=over();if(o>full-min){B.classList.add('logweg');o=over()}
 let h=Math.max(min,Math.min(full,full-o));const p=S._roomF;if(p&&p.k===k)h=Math.min(h,p.h);S._roomF={k,h};if(h<full)artCut(a,full,h)}
// Endbildschirm: Bild so weit kürzen, dass alles bis zum letzten Knopf auf eine Seite passt; reicht das nicht, entfällt es, und auf kleinen Handys rückt der Rest enger (.eng). Aufgeklapptes darf länger sein.
function endFit(){const on=S.screen==='end',B=document.body;B.classList.toggle('ende',on);B.classList.remove('eng','eng2');if(!on)return;const a=document.querySelector('#scene>.art.img'),d=document.querySelector('.endm'),over=()=>document.documentElement.scrollHeight-window.innerHeight;
 const op=d&&d.open;if(op)d.open=false;if(a){a.style.height='';a.style.aspectRatio='';a.style.display='';const full=a.offsetHeight;if(full){const o=over(),h=full-o;if(o>0){if(h<ARTMIN)a.style.display='none';else artCut(a,full,h)}}}
 if(over()>0){B.classList.add('eng');if(over()>0)B.classList.add('eng2')}if(op)d.open=true}
