// Sprache: 'de' oder 'en'. Gespeichert in localStorage tally_lang, sonst nach Browsersprache.
// Deutsche Texte stehen in 00-texte-de.js (und zum Teil noch im Code), englische in 00-texte-en.js.
const LANG=(()=>{try{const s=localStorage.getItem('tally_lang');if(s==='de'||s==='en')return s}catch(e){}try{const L=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'de'];return /^de/i.test(L[0]||'de')?'de':'en'}catch(e){return 'de'}})();
const EN=LANG==='en';
// Wörtliche Rede in den Anführungszeichen der Sprache
const quo=t=>EN?`“${nmAll(t)}”`:`„${t}“`;
try{document.documentElement.lang=LANG}catch(e){}
function langSet(l){try{localStorage.setItem('tally_lang',l)}catch(e){}}
// Schreibt die englischen Texte in die deutschen Tabellen. Schlüssel: Pfad mit Punkten, z. B. 'win.1'.
// Fehlt ein Pfad im Deutschen, bleibt alles wie es ist und die Konsole meldet es.
function txApply(){if(!EN||typeof TX_EN==='undefined')return;const miss=[];for(const name in TX_EN){let root;try{root=(0,eval)(name)}catch(e){miss.push(name);continue}const tab=TX_EN[name];for(const path in tab){const ks=path.split('.');let o=root;for(let i=0;i<ks.length-1&&o!=null;i++)o=o[ks[i]];const k=ks[ks.length-1];if(o==null||typeof o[k]!=='string'){miss.push(name+'.'+path);continue}o[k]=tab[path]}}if(miss.length)console.warn('TX_EN ohne deutsches Gegenstück:',miss.join(', '))}
// Texte im Code: T_('Deutscher Text {0}', wert). Englisch aus TX_UI (Schlüssel = deutscher Text), Namen aus TX_NM.
// DE2EN/EN2DE merken sich, welcher englische Satz zu welchem deutschen gehört: Log, Laufbericht und
// Klänge prüfen intern weiter den deutschen Wortlaut.
const DE2EN=new Map(),EN2DE=new Map();
// nmEN: Name oder Datentext auf Englisch. Zusammengesetzte Gegenstandsnamen („Schwert der Asche“,
// „Jorrs Kettenhemd“, „… (verflucht)“, „Grab von …“) werden in Teilen übersetzt.
const NMC=new Map();
// nmFix: gebeugte Namen („den Zählenden“, „des Kerns“) merken sich hier ihren englischen Namen.
const NMF=new Map();
function nmFix(g,n){if(EN&&g&&g!==n&&(/^(Der|Die|Das) |, /.test(n)||/^von /.test(g))){const v=nmEN(n);if(v!==n)NMF.set(g,v.replace(/^The /,'the '))}return g}
function nmEN(x){if(!EN||typeof x!=='string'||!x)return x;const fx=NMF.get(x);if(fx!==undefined)return fx;const c=NMC.get(x);if(c!==undefined)return c;const r=nmEN0(x);if(NMC.size>3000)NMC.clear();NMC.set(x,r);return r}
function nmHas(x){return typeof TX_NM!=='undefined'&&TX_NM[x]!=null?TX_NM[x]:typeof TX_UI!=='undefined'&&TX_UI[x]!=null&&!/\{\d+\}/.test(x)?TX_UI[x]:null}
// Zweites „of“ vermeiden: „Ring of Focus of Ash“ wird „Ashen Ring of Focus“ (Heiko 22.12.)
const OFADJ={'of Ash':'Ashen','of Silence':'Silent','of the Fallen':'Fallen','of the Dawn':'Dawn','of the Depths':'Deep','of the Abyss':'Abyssal','of the Storm':'Storm','of the Wanderer':'Wanderer’s','of the Wolf':'Wolf','of Dragonbone':'Dragonbone','of Moonsteel':'Moonsteel','of Black Iron':'Black Iron'};
function nmEN0(x){let v=nmHas(x);if(v!=null)return v;let m;
 if((m=/^(.+), (den|dem|des) (.+)$/.exec(x))){const v=nmHas(m[1]+', '+(m[2]==='des'?'der':m[2]==='dem'?'der':'der')+' '+m[3].replace(/s$/,''))||nmHas(m[1]+', der '+m[3])||nmHas(m[1]+', die '+m[3]);if(v!=null)return v}
 if((m=/^(.*\S) vs\. now$/.exec(x))){const a=nmAll(m[1]);if(a!==m[1])return a+' vs. now'}
 if((m=/^(.+?)((?: (?:\+\d+|⛓\d+|✓))+)$/.exec(x))){const a=nmEN(m[1]);return a+m[2]}
 if((m=/^(.+) \(verflucht\)$/.exec(x)))return nmEN(m[1])+' (cursed)';
 if((m=/^(Grab von|Erinnerung an) (.+)$/.exec(x)))return(m[1]==='Grab von'?'Grave of ':'Memory of ')+nmEN(m[2]);
 if(!/, (?!der |die |das )/.test(x)){const re=/ (?=(?:der|des|aus) )/g,ps=[];while((m=re.exec(x)))ps.push(m.index);for(let i=ps.length-1;i>=0;i--){const L=x.slice(0,ps[i]),Rr=x.slice(ps[i]+1);let b=nmHas(Rr);if(b==null&&/^aus /.test(Rr)){const q=nmHas(Rr.slice(4));if(q!=null)b='of '+q;else if((m=/^aus ([^,·:]+?)s? Nachlass$/.exec(Rr)))b='from '+m[1]+'’s estate'}if(b==null)continue;const a=nmEN(L);if(a!==L||nmHas(L)!=null)if(/ of /.test(a)&&/^of /.test(b)){const r=/^((?:Common|Rare|Epic|Legendary|Unique) )?(.*)$/.exec(a);return(r[1]||'')+(OFADJ[b]||b.slice(3).replace(/^the /,''))+' '+r[2]}return a+' '+b}}
 if((m=/^(Gewöhnlich|Selten|Episch|Legendär|Einzigartig|Common|Rare|Epic|Legendary|Unique)e? (.+)$/.exec(x))){const a=nmHas(m[1])||(/^[CRELU]/.test(m[1])&&!/^(Episch|Legendär|Einzig)/.test(m[1])?m[1]:null),b=nmEN(m[2]);if(a!=null&&(b!==m[2]||nmHas(m[2])!=null))return a+' '+b}
 if((m=/^([+−-]?\d+(?:[.,]\d+)?(?: ?%)?) (.+)$/.exec(x))){let b=nmHas(m[2]);if(b!=null){if(/^[A-Z][a-z]/.test(b))b=/^[A-Z][a-z]+( [A-Z][a-z]+)+$/.test(b)?b.toLowerCase():b.charAt(0).toLowerCase()+b.slice(1);return m[1]+' '+b}}
 if((m=/^([^\d+−-]+?) (\d.*)$/.exec(x))){const a=nmHas(m[1]);if(a!=null)return a+' '+m[2]}
 if((m=/^(.+?) (\([^()]*\))$/.exec(x))){const a=nmEN(m[1]),b=nmSeg(m[2]);if(a!==m[1]||b!==m[2])return a+' '+b}
 if((m=/^(\S+?)s (.+)$/.exec(x))){const b=nmEN(m[2]);if(b!==m[2])return nmEN(m[1])+'’s '+b}
 if((m=/^(Blut|Panzer|Gift|Ur|Berserker)-(.+)$/.exec(x))&&nmHas(m[1])!=null)return nmHas(m[1])+' '+nmEN(m[2]);
 if((m=/^Bruder (.+)$/.exec(x)))return 'Brother '+m[1];
 if((m=/^([A-ZÄÖÜ][a-zäöüß]+)-(.+)$/.exec(x))){const a=nmHas(m[1]),b=nmEN(m[2]);if(a!=null&&(b!==m[2]||nmHas(m[2])!=null))return a+' '+b}
 if((m=/^(den|dem|der|die|das|des|einen|einem|einer|eine|ein) (.+)$/.exec(x))){const r=m[2],cap=r.charAt(0).toUpperCase()+r.slice(1);let v=null;for(const a of['Der ','Die ','Das '])if(nmHas(a+cap)!=null){v=nmHas(a+cap);break}
  if(v!=null)return v.replace(/^The /,'the ');v=nmEN(r);if(v!==r)return(/^ein/.test(m[1])?(/^[AEIOU]/i.test(v)?'an ':'a '):'the ')+(/\s/.test(r)?v:v.toLowerCase())}
 if((m=/^(.+) (II|III|IV|V|VI|VII|VIII|IX|X)$/.exec(x))){const a=nmEN(m[1]);if(a!==m[1])return a+' '+m[2]}
 if((m=/^(\d+)× (.+)$/.exec(x))){const a=nmEN(m[2]);if(a!==m[2])return m[1]+'× '+a}
 return x}
// Listen und Zeilen aus mehreren Namen („A · B · C“, „Mitgebracht: A, B“): jedes Stück einzeln.
function nmSeg(t){return nmSg(t,0)}
function nmAll(t){if(!EN||typeof t!=='string')return t;const v=nmEN(t);return v!==t?v:nmSeg(t)}
const SEGS=[' · ',' → ',' – ',': ',', '];
function nmPc(p){const w=nmEN(p);if(w!==p)return w;const m=/^([^A-Za-zÄÖÜäöüß„“"]*)(.*?)([.!?)]*)$/.exec(p);if(!m||!m[2])return p;if(m[3]){const a=m[2]+m[3].charAt(0),v=nmEN(a);if(v!==a)return m[1]+v+m[3].slice(1)}const v=nmEN(m[2]);return v!==m[2]?m[1]+v+m[3]:p}
function nmSg(t,d){const w=nmPc(t);if(w!==t||d>=SEGS.length)return w;const sp=SEGS[d];if(t.indexOf(sp)<0)return nmSg(t,d+1);const ps=t.split(sp).map(p=>nmSg(p,d+1));return ps.join(sp)}
const deOf=x=>EN&&typeof x==='string'?(EN2DE.get(x)||x):x;
const enOf=x=>EN&&typeof x==='string'?(DE2EN.get(x)||nmEN(x)):x;
function T_(k,...a){const f=(s,v)=>v.length?s.replace(/\{(\d+)\}/g,(m,i)=>v[i]!==undefined?v[i]:m):s;if(!EN)return f(k,a);
 const de=f(k,a.map(deOf)),e=typeof TX_UI!=='undefined'?TX_UI[k]:null,out=e==null?f(k,a.map(nmAll)):f(e,a.map(nmAll));
 if(out!==de){if(DE2EN.size>4000){DE2EN.clear();EN2DE.clear()}DE2EN.set(de,out);EN2DE.set(out,de)}return out}

// Laufbericht bleibt deutsch (Auswertung, balance.py): wie T_, aber immer die deutsche Fassung.
// Werte, die schon englisch ankommen, werden über EN2DE und die Umkehrung von TX_NM zurückgeholt.
let NM2DE=null;
function deBack(x){if(!EN||typeof x!=='string')return x;const d=EN2DE.get(x);if(d!==undefined)return d;if(!NM2DE){NM2DE=new Map();for(const k in TX_NM)if(!NM2DE.has(TX_NM[k]))NM2DE.set(TX_NM[k],k)}return NM2DE.has(x)?NM2DE.get(x):x}
function TD_(k,...a){return k.replace(/\{(\d+)\}/g,(m,i)=>a[i]!==undefined?deBack(a[i]):m)}

// Sicherheitsnetz: Textstellen, die ohne T_ in die Seite kommen (z. B. ein Gegnername allein in <b>…</b>),
// werden beim Einfügen übersetzt, wenn der ganze Text ein bekannter Name oder Datentext ist.
// Skripttext überspringen: In der gebauten Fassung steckt das ganze Spiel als ein Textknoten im <body>,
// ihn mitzuübersetzen kostet auf jedem Bildschirm Sekunden.
const txSkip=n=>!!n.parentNode&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName);
function txNode(n){if(txSkip(n))return;const t=n.nodeValue,k0=t&&t.trim();if(!k0||k0.length<2||!/[A-Za-zÄÖÜäöüß]/.test(k0))return;let k=k0,v=nmEN(k);if(v===k)v=nmSeg(k);
 // Bruchstücke neben <span>/<b>: „ · Schwer und wuchtig (“, „Seltene Waffe ·“
 if(v===k){k=k0.replace(/^[·,:()\s]+/,'').replace(/[·,:(\s]+$/,'');if(k.length>1&&k!==k0)v=nmAll(k);
  const m=v===k&&/^([^(]+)( \([^)]*)$/.exec(k);if(m)v=nmAll(m[1])+m[2]}if(v!==k)n.nodeValue=t.replace(k,v)}
function txDom(r){if(!EN||!r)return;if(r.nodeType===3){txNode(r);return}if(r.nodeType!==1||r.tagName==='SCRIPT'||r.tagName==='STYLE'||r.tagName==='TEXTAREA')return;const w=document.createTreeWalker(r,4);let n;while((n=w.nextNode()))txNode(n);try{for(const el of r.querySelectorAll('[title]')){const a=el.getAttribute('title'),v=nmEN(a);if(v!==a)el.setAttribute('title',v)}}catch(e){}}
function txWatch(){if(!EN||typeof MutationObserver==='undefined'||!document.body)return;txDom(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')txNode(m.target);else for(const a of m.addedNodes)txDom(a)}}).observe(document.body,{childList:true,subtree:true,characterData:true})}
