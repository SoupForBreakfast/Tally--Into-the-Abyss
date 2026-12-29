// PC-Ansicht: breites Fenster im Querformat (body.pc). Links Bild oder Karte samt Verlauf (#pcl), rechts die gewohnte Spalte mit Werten und Knöpfen.
// Die rechte Spalte ist die Handy-Spalte, deshalb gelten campFit und die Seiten dort weiter. Dazu Tastenkürzel (.kc an den Knöpfen).
const PCW=900,PCR=1.2,PCMENU=['settings','save','credits'];
function pcOn(){return innerWidth>=PCW&&innerWidth/innerHeight>=PCR}
/* Schrift wächst auf hohen Bildschirmen mit, die gewählte Textgröße gilt obendrauf */
function pcFs(){const f=pcOn()?(innerHeight>=1250?22:innerHeight>=880?18:16):16;return f*[14,16,18.5][CFG.size]/16}
function pcDraw(){const B=document.body,L=barEl('pcl'),on=pcOn()&&S.screen!=='story';B.classList.toggle('pc',on);L.innerHTML='';const g0=document.getElementById('pcg');if(g0)g0.remove();cfgFs();
 if(!on)return;const W=innerWidth,H=innerHeight,fs=pcFs(),camp=campOn(),F=Math.min(W,Math.round(H*1.95)),r=Math.round(Math.max(390,Math.min(fs*31,F*.36))),m=Math.round((W-F)/2),l=F-r;
 const lg=!!P&&!camp&&!PCMENU.includes(S.screen)&&S.screen!=='end',nav=camp?152:0,h=Math.round(camp||lg?Math.min(H-(camp?nav:Math.max(190,H*.235)),l/1.18):H),v=(k,x)=>B.style.setProperty(k,x+'px');
 v('--pcr',r);v('--pcm',m);v('--pcl',l);v('--pcx',m+l);v('--pch',h);v('--pcb',barEl('hb').offsetHeight);
 const map=document.querySelector('#scene .gmap');
 if(map){const np=document.querySelector('#scene .npw');if(np)L.appendChild(np);L.appendChild(map);pcMap(map);B.style.setProperty('--pcbg','none');pcSide();return}
 let a=document.querySelector('#scene>.art.img');
 if(!a){const t=document.createElement('div');t.innerHTML=pcArt();a=t.querySelector('.art.img')}
 if(a){a.style.height='';a.classList.remove('slim');const w=document.createElement('div');w.className='artw';[...a.children].forEach(c=>{if(!c.matches('.edge,.btitle,.stunov'))w.appendChild(c)});a.prepend(w);L.appendChild(a);const i=a.querySelector('img');if(i)B.style.setProperty('--pcbg',`url("${i.src}")`)}
 if(lg){const g=document.createElement('div');g.id='pclog';g.innerHTML=`<div class="gt" role="button" onclick="S.logOpen=true;render()">${T_("Verlauf")}</div>`+logs.slice(0,12).map((x,i)=>`<div class="ln ${x.c||''}" style="opacity:${Math.max(.35,1-i*.16)}">${fxc(x.t)}</div>`).join('');L.appendChild(g)}
 pcSide()}
/* Bildschirme ohne eigenes Bild: im Abstieg das Gebiet, sonst das Lager */
function pcArt(){let h='';try{h=artOv(artFor()||'')}catch(e){}if(h)return h;try{if(P&&P.floor>0)h=artImg(aKey(P.floor))}catch(e){}if(h)return h;const c=meta.camp||0;for(let i=Math.min(5,c);i>=1;i--)if(IMG['l'+i])return artImg('l'+i,{camp:c});return artImg('o1',{camp:c})}
function pcMap(map){const b=map.querySelector('.gmb');if(!b||!P||!P.map)return;const x=Math.round((pcFs()-16)*4+6),sv=b.querySelector('.gms');mapRH=Math.max(92,Math.min(260,Math.floor((innerHeight-b.getBoundingClientRect().top-10-x-MAPT-MAPB)/4)));
 b.style.height=mapH()+x+'px';if(sv)sv.style.height=mapH()+'px';b.querySelectorAll('.gmn').forEach(n=>{n.style.top=(n.classList.contains('boss')?mapY(4)-30:mapY(+n.dataset.r)-30)+'px'});mapDraw(b,P.map,P.floor+1)}
/* Unter den Knöpfen: übrige Werte, Ausrüstung und Fähigkeiten, soweit Platz ist. Alles steht auch unter ▾. */
function pcSide(){if(!P||!barOn()||campOn()||S.hbOpen||!['combat','doors','room','loot','perks','gate','acard'].includes(S.screen)||S.roomKey==='haendler'&&S.screen==='room')return;
 const g=document.createElement('div'),t=document.createElement('div'),gr=document.createElement('div');g.id='pcg';gr.className='hzg';S.hbOpen=true;try{t.innerHTML=runPanel()}finally{S.hbOpen=false}
 const bt=t.querySelector('.hzb');if(bt)bt.remove();const hd=t.querySelector('.hzh');
 t.querySelectorAll('.hz').forEach(z=>{const n=z.nextElementSibling,pi=n&&n.matches('.pinfo')?n:null;if(/^s:(hp|atk|def|gold|pot|key)$/.test(z.dataset.i)){z.remove();if(pi)pi.remove();return}gr.appendChild(z);if(pi)gr.appendChild(pi)});
 const pi=t.querySelector('.pinfo');if(hd){g.appendChild(hd);if(pi)g.appendChild(pi);g.appendChild(gr)}while(t.firstChild)g.appendChild(t.firstChild);
 g.onclick=e=>{const c=e.target.closest('[data-i]');if(!c)return;S.info=S.info===c.dataset.i?null:c.dataset.i;render()};$('#app').insertBefore(g,document.querySelector('.foot'))}
/* Nach dem Zeichnen (und auf Englisch nach dem Übersetzen): kürzen, was unten nicht mehr passt, und Tasten anschreiben */
function pcTrim(){const g=document.getElementById('pcg');if(g){const lim=dockTop()-8,k=()=>g.lastElementChild;while(k()&&k().getBoundingClientRect().bottom>lim){const z=k(),on=z.querySelector('.pinfo')&&[...z.querySelectorAll('.hz:not(.on)')].pop();if(on)on.remove();else z.remove()}while(k()&&k().matches('.chl,.hzh'))k().remove();if(!k())g.remove()}
 const l=document.getElementById('pclog');if(l)while(l.children.length>2&&l.lastElementChild.getBoundingClientRect().bottom>innerHeight-8)l.lastElementChild.remove();pcKeys()}
/* ---------- Tasten ---------- */
const PCDK={bag:'R',fire:'L',pot:'T',bell:'G',wall:'B',back:'Esc',go:'↵',cab:'A',cru:'S',csc:'D',cla:'F',cwi:'G'};
let pcScr='',pcScrT=0;
const pcVis=e=>e.getClientRects().length>0;
/* Alle Tasten des Bildschirms: [Taste, Element, Schildchen-Ziel] */
function pcMapKeys(){const K_=[],map=S.screen==='doors'&&document.querySelector('#pcl .gmap');let n=1;const num=(e,t)=>{if(n<10)K_.push([String(n),e,t||e]);n++};
 document.querySelectorAll('#dock .btn').forEach(b=>{const k=PCDK[b.dataset.k];if(k)K_.push([k,b,b])});
 if(PCMENU.includes(S.screen)){const z=[...document.querySelectorAll('#actions .grp.pin:not(.stab) .btn')].filter(pcVis);if(z.length===1)K_.push(['Esc',z[0],z[0]]);return K_}
 const tabs=document.querySelectorAll('#dsub .btn');if(tabs.length||campOn()||runPg()){tabs.forEach(b=>num(b));return K_}
 if(map){map.querySelectorAll('.gmn.go').forEach(e=>num(e,e.querySelector('.gmc')));document.querySelectorAll('#pcl .npw .btn').forEach(b=>num(b))}
 const pop=[...document.querySelectorAll('#dpop .btn')].filter(pcVis),bs=pop.length?pop:[...document.querySelectorAll('#actions .btn')].filter(pcVis),act=bs.filter(b=>!b.disabled);
 if(bs.length===1&&act.length===1&&!bs[0].dataset.k&&!map){K_.push(['↵',bs[0],bs[0]]);return K_}
 bs.forEach(b=>{const k=b.dataset.k;if(k==='-')return;if(k)K_.push([k,b,b]);else num(b)});return K_}
function pcKeys(){document.querySelectorAll('.kc').forEach(e=>e.remove());if(pcScr!==S.screen){pcScr=S.screen;pcScrT=Date.now()}if(!pcOn()||S.screen==='story')return;
 for(const [k,e,t] of pcMapKeys())if(!e.disabled&&!(k==='Esc'&&fsOn())){const c=document.createElement('kbd');c.className='kc';c.setAttribute('aria-hidden','true');c.textContent=k;t.appendChild(c)}}
function pcKey(e){if(!pcOn()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;const f=document.activeElement;if(f&&f.matches('input:not([type=range]),textarea,select'))return;
 const ent=e.key==='Enter'||e.key===' ',esc=e.key==='Escape',go=x=>{e.preventDefault();if(!e.repeat)x.click()};
 // Was über dem Spiel liegt, kommt zuerst; solange etwas davon offen ist, erreicht keine Taste die Knöpfe darunter.
 const q=i=>document.getElementById(i),ti=q('title');if(q('tablk')||q('shp'))return;
 if(ti){const b=ti.querySelector('.tgo');if(ent&&b&&f!==b&&!ti.classList.contains('out'))go(b);return}
 for(const i of ['lbox','saga','warn']){const o=q(i);if(o){if(ent||esc)go(o);return}}
 if(q('logsh')){if(esc||ent)go(q('logsh'));return}
 if(S.hbOpen){if(esc)go(barEl('hbd'));return}
 if(ent&&f&&f.matches('button,summary,a,[role=button]'))return;
 if(S.screen==='story'){const b=document.querySelector('#actions .stnext'),bs=[...document.querySelectorAll('#actions .btn')];if(b){if(ent)go(b)}else if(bs.length===1){if(ent)go(bs[0])}else if(bs[+e.key-1])go(bs[+e.key-1]);return}
 const pg=document.querySelectorAll('#pgr button');if(pg.length&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){go(pg[e.key==='ArrowLeft'?0:1]);return}
 // Kurz nach einem Bildschirmwechsel nichts annehmen: Wer im Kampf schnell tippt, soll nicht blind die nächste Tür wählen.
 if(lock||Date.now()-pcScrT<450)return;const k=ent?'↵':esc?'Esc':e.key.length===1?e.key.toUpperCase():'',h=k&&pcMapKeys().find(x=>x[0]===k);if(h&&!h[1].disabled)go(h[1])}
document.addEventListener('keydown',pcKey);
/* Fenster vergrößert, Vollbild an oder aus: neu zeichnen, auch beim Wechsel zurück zur schmalen Ansicht */
let pcT=0;addEventListener('resize',()=>{clearTimeout(pcT);pcT=setTimeout(()=>{const a=document.activeElement;if(!(pcOn()||document.body.classList.contains('pc'))||a&&a.matches('input:not([type=range]),textarea'))return;try{render()}catch(e){}},150)});
