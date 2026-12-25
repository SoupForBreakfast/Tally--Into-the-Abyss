// Lager und Menüs ohne Scrollen: Was nicht auf den Bildschirm passt, wird auf Seiten verteilt (Leiste #pgr zum Blättern).
// Reihenfolge: Bild kürzen, enger setzen, Bild weglassen, erst dann blättern. Gruppen mit Klasse pin (Zurück-Knöpfe, Gebietsauswahl) stehen auf jeder Seite.
const PGMENU=['settings','save','credits','vows','guild'],PGART=64;
// Händler und Rucksack im Abstieg: Reiter und Zurück/Weiter unten wie im Lager
function shopOn(){return!!P&&S.screen==='room'&&S.roomKey==='haendler'}
function runPg(){return!!P&&(shopOn()||S.screen==='inv'||S.screen==='climbpick')}
function runTabs(L,cur,go){const g=group('','subn');for(const [k,l,x] of L)btn(g,l,()=>go(k),{cls:'pl'+(k===cur?' on':'')+(x==='sg1'?' hl':''),delay:40})}
function pgOn(){return campOn()||runPg()||PGMENU.includes(S.screen)}
function pgKey(){return[S.screen,runPg()?[P.floor,shopOn()?S.room&&S.room.tab:S.invT].join('.'):'',campOn()?campCur():'',S.screen==='chronik'?[S.chrC,S.chrI,S.sketch?1:0].join('.'):S.screen==='beast'?S.bsA:''].join('|')}
/* Kleinste Stücke, die zusammenbleiben: {els, top, bot, g: Gruppe, head: Überschrift, open: gehört zu einem aufgeklappten Eintrag} */
function pgUnits(max){const U=[],add=(el,g,x)=>{const r=el.getBoundingClientRect();if(!r.height)return;const l=U[U.length-1];
  if(l&&l.g===g&&l.par===el.parentElement&&r.top<l.bot-2&&!x.head){l.els.push(el);l.top=Math.min(l.top,r.top);l.bot=Math.max(l.bot,r.bottom);l.open=l.open||x.open;return}
  U.push({els:[el],par:el.parentElement,g,top:r.top,bot:r.bottom,...x})},
 walk=(el,g,x)=>{const kids=[...el.children];if(el.getBoundingClientRect().height>max&&kids.length>1&&!el.matches('p,button,details')){const n=U.length;kids.forEach(k=>walk(k,g,{}));if(U[n])U[n].box=el}
  else add(el,g,{...x,head:x.head||el.matches('.gt')})};
 for(const c of $('#scene').children)if(!c.matches('.pin'))walk(c,null,{});
 for(const g of document.querySelectorAll('#actions .grp:not(.pin)')){const h=g.querySelector(':scope>.gt');let op=0;if(h)add(h,g,{head:1});
  for(const c of g.querySelector(':scope>.row').children){if(c.matches('.exp,.xrow,.rw'))op=c.matches('.open')?1:0;walk(c,g,{open:op})}}
 return U}
function pgShow(U,a,b){const on=new Set();U.forEach((u,i)=>{const v=i>=a&&i<b;u.els.forEach(e=>e.classList.toggle('pgx',!v));if(v&&u.g)on.add(u.g)});
 // Läuft eine Gruppe über mehrere Seiten, steht ihre Überschrift auf jeder davon.
 U.forEach(u=>{if(u.head&&u.g&&on.has(u.g))u.els.forEach(e=>e.classList.remove('pgx'))});
 document.querySelectorAll('#actions .grp:not(.pin)').forEach(g=>g.classList.toggle('pgx',!on.has(g)));
 $('#scene').classList.toggle('pgx',!$('#scene').querySelector(':scope>:not(.pgx)'))}
function pgSplit(U,over,room){const P_=[];let a=0;
 while(a<U.length){const h=U[a].g&&!U[a].head?U.find(u=>u.head&&u.g===U[a].g):null,y0=U[a].top-(h?h.bot-h.top+7:0);let b=a+1;while(b<U.length&&U[b].bot-y0<=room)b++;
  if(b<U.length){let c=b;
   // Aufgeklappter Eintrag samt Inhalt auf eine Seite
   if(U[b].open){let s=b;while(s>a&&U[s-1].open)s--;let e=b;while(e<U.length&&U[e].open)e++;if(s>a&&U[e-1].bot-U[s].top<=room*.9)c=s}
   // Gruppen und Abschnitte möglichst nicht zerreißen
   let s=c;while(s>a&&!U[s].head)s--;if(s>a&&c===b){let e=s+1;while(e<U.length&&!U[e].head&&U[e].g===U[s].g)e++;if(U[e-1].bot-U[s].top<=room&&U[s].top-y0>=room*.5)c=s}
   while(c>a+1&&U[c-1].head)c--;b=c}
  for(pgShow(U,a,b);b>a+1&&over()>0;pgShow(U,a,b))b--;
  while(b<U.length&&b>a+1&&U[b-1].head)b--;
  P_.push([a,b]);a=b}
 return P_}
function campFit(){const B=document.body,el=barEl('pgr');B.classList.toggle('rpag',runPg());B.classList.remove('cfit','ceng','cpag');el.innerHTML='';document.querySelectorAll('.pgx').forEach(e=>e.classList.remove('pgx'));
 if(!pgOn())return;const app=$('#app'),st=$('#stage');B.classList.add('cfit');const art=document.querySelector('#scene>.art.img');if(art){art.style.height='';if(/img\/x3[2-5]\./.test(art.innerHTML)&&art.clientWidth)art.style.height=Math.round(art.clientWidth*9/16)+'px'}
 const lim=()=>{const d=[...(pcOn()&&campOn()?['pgr']:['pgr','dsub','dock']).map(i=>document.getElementById(i))].filter(e=>e&&e.offsetHeight).map(e=>e.getBoundingClientRect().top);return Math.min(window.innerHeight,...d)-6},
 over=()=>Math.ceil(st.getBoundingClientRect().bottom+window.scrollY-lim());
 if(shopOn()&&art)art.classList.add('pin');
 // Händler: beim ersten Blick großes Bild und Begrüßung, ab dem ersten Tippen nur noch ein Bildstreifen, damit beim Einkaufen nichts springt
 if(shopOn()&&art){const f=art.offsetHeight,o=over(),slim=S.shopSlim===P.floor||f-o<PGART;if(!slim){if(o>0)artCut(art,f,f-o);return}
  S.shopSlim=P.floor;document.querySelectorAll('#scene>p').forEach(p=>p.remove());if(window.innerHeight<700)art.remove();else artCut(art,f,PGART+8);
  if(over()<=0)return}
 let o=over();if(o<=0)return;
 if(art&&!shopOn()){const f=art.offsetHeight;art.style.height=Math.max(PGART,f-o)+'px';o=over();if(o<=0)return}
 B.classList.add('ceng');if(over()<=0)return;if(art&&!shopOn()){art.remove();if(over()<=0)return}
 B.classList.add('cpag');el.innerHTML='<button></button><span></span><button></button>';
 const pin=[...document.querySelectorAll('#actions .grp.pin,#scene>.pin')].reduce((s,g)=>s+g.offsetHeight+12,0),top=$('#scene').getBoundingClientRect().top+window.scrollY,room=lim()-top-pin-8,U=pgUnits(room);if(!U.length)return;
 const L=pgSplit(U,over,room),k=pgKey(),c=S.cpg&&S.cpg.k===k?S.cpg:S.cpg={k,i:0};
 // Neu aufgeklapptes zeigen, auch wenn es dadurch auf die nächste Seite rutscht
 const oi=U.findIndex(u=>u.open),os=oi<0?'':U[oi].els[0].textContent.slice(0,40);if(os&&c.o!==os){const q=L.findIndex(([a,b])=>oi>=a&&oi<b);if(q>=0)c.i=q}c.o=os;
 c.i=Math.max(0,Math.min(L.length-1,c.i));if(L.length<2){el.innerHTML='';pgShow(U,0,U.length);return}
 const go=d=>{c.i=(c.i+d+L.length)%L.length;draw()},[p,n]=el.querySelectorAll('button'),
 draw=()=>{pgShow(U,...L[c.i]);el.querySelector('span').textContent=`${c.i+1} / ${L.length}`;window.scrollTo(0,0);pgSave()};
 p.innerHTML='‹';n.innerHTML='›';p.setAttribute('aria-label',T_("Vorige Seite"));n.setAttribute('aria-label',T_("Nächste Seite"));p.onclick=()=>go(-1);n.onclick=()=>go(1);draw()}
function pgSave(){try{if(P){if(runPg()&&!TABX){const r=JSON.parse(localStorage.getItem(RUNSAVE)||'null');if(r&&r.S&&r.S.screen===S.screen){r.S.cpg=S.cpg;lsPut(RUNSAVE,()=>JSON.stringify(r))}}return}const u=JSON.parse(localStorage.getItem('riss_ui')||'null');if(u&&!TABX){u.pg=S.cpg;localStorage.setItem('riss_ui',JSON.stringify(u))}}catch(e){}}
/* Neu verteilen, wenn sich die Bildschirmgröße ändert (Drehen, Adressleiste), aber nicht beim Tippen in ein Feld */
let pgT=0;addEventListener('resize',()=>{clearTimeout(pgT);pgT=setTimeout(()=>{const a=document.activeElement;if(!pgOn()||a&&a.matches('input:not([type=range]),textarea'))return;try{render()}catch(e){}},150)});
