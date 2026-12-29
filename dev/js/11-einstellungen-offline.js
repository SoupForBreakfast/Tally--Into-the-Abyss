/* ---------- Klang ---------- */
const CFG=(()=>{const c={mus:70,fx:80,anim:1,size:1,vib:1};try{Object.assign(c,JSON.parse(localStorage.getItem('riss_cfg')||'{}'))}catch(e){}return c})();
function cfgSave(){try{localStorage.setItem('riss_cfg',JSON.stringify(CFG))}catch(e){}cfgApply()}
function cfgFs(){const fs=pcFs()+'px';document.documentElement.style.fontSize=fs;document.body.style.fontSize=fs}
function cfgApply(){try{cfgFs();document.body.classList.toggle('noanim',!CFG.anim)}catch(e){}
 try{if(AU.ctx&&AU.mus){const t=AU.ctx.currentTime;AU.mus.gain.setTargetAtTime(Math.pow(CFG.mus/100,1.5)*1.2,t,.05);AU.fx.gain.setTargetAtTime(Math.pow(CFG.fx/100,1.5)*1.2,t,.05)}}catch(e){}}
/* ---------- Offline-Paket ---------- */
const OFFL={busy:false,kind:'',after:'',done:0,total:0,got:0,bytes:0,err:0,have:null,man:null,need:0,miss:0};
const OFFC='tally-assets';
function offOk(){return PLAT==='web'&&'caches' in window&&(location.protocol==='https:'||location.hostname==='localhost')}
const offMB=b=>(b/1e6).toFixed(b<1e7?1:0).replace('.',',');
async function offMan(){if(OFFL.man)return OFFL.man;const r=await fetch('offline.json',{cache:'no-cache'});if(!r.ok)throw 0;return OFFL.man=await r.json()}
async function offScan(){const m=await offMan(),c=await caches.open(OFFC),ks=await c.keys(),base=new URL('./',location.href).href,known=new Set(m.files.map(x=>x[0]));
 const have=new Set();for(const k of ks){const p=k.url.startsWith(base)?k.url.slice(base.length):k.url;if(/^(img|mus|sfx)\//.test(p)&&!known.has(p))c.delete(k);else have.add(p)}
 OFFL.have=have;OFFL.need=0;OFFL.miss=0;for(const [f,s] of m.files)if(!have.has(f)){OFFL.need+=s;OFFL.miss++}return have}
function offSub(){if(!offOk())return T_("Geht nur in der installierten App bzw. über https");
 if(OFFL.busy)return T_("{0}: {1} von {2} Dateien · {3} von {4} MB{5}",OFFL.kind==='start'?T_("Startpaket"):T_("Wird geladen"),OFFL.done,OFFL.total,offMB(OFFL.got),offMB(OFFL.bytes),OFFL.after?T_(" · danach der Rest"):'');
 if(!OFFL.have)return T_("Prüfe, was schon auf dem Gerät liegt …");
 if(!OFFL.miss)return T_("Alle Bilder, Musik und Geräusche liegen auf dem Gerät");
 return T_("Noch {0} MB ({1} Dateien) · am besten im WLAN{2}",offMB(OFFL.need),OFFL.miss,OFFL.err?T_(" · {0} Dateien fehlgeschlagen, bitte erneut versuchen",OFFL.err):'')}
function offPaint(){const e=document.getElementById('offst');if(e)e.textContent=offSub()}
async function offGet(list,par,kind){if(OFFL.busy)return;OFFL.busy=true;OFFL.kind=kind;OFFL.err=0;
 try{if(!OFFL.have)await offScan();const c=await caches.open(OFFC),todo=list.filter(([f])=>!OFFL.have.has(f));
  OFFL.total=todo.length;OFFL.done=0;OFFL.got=0;OFFL.bytes=todo.reduce((a,x)=>a+x[1],0);offPaint();let i=0;
  const work=async()=>{while(i<todo.length&&OFFL.busy){const [f,s]=todo[i++];try{const r=await fetch(f,{headers:{'x-pre':'1'}});if(!r.ok)throw 0;await c.put(f,r);OFFL.have.add(f)}catch(e){OFFL.err++}OFFL.done++;OFFL.got+=s;offPaint()}};
  await Promise.all(Array.from({length:par},work))}catch(e){}
 OFFL.busy=false;try{await offScan()}catch(e){}
 if(OFFL.after==='all'){OFFL.after='';return offAll()}
 if(S.screen==='settings')render()}
async function offAll(){if(!offOk())return;try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}
 try{const m=await offMan();await offGet(m.files,4,'all')}catch(e){OFFL.busy=false;if(S.screen==='settings')render()}}
function offBtn(g){const all=OFFL.busy&&OFFL.kind==='all';
 btn(g,!offOk()?T_("Offline-Speicher nicht verfügbar"):all?T_("Download anhalten"):OFFL.have&&!OFFL.miss&&!OFFL.busy?T_("✓ Alles offline verfügbar"):OFFL.after?T_("Alles offline laden (vorgemerkt)"):T_("Alles offline laden"),()=>{
  if(all){OFFL.busy=false;return}if(OFFL.busy){OFFL.after='all';return}offAll()},{sub:`<span id="offst">${offSub()}</span>`,dis:!offOk()||(!!OFFL.have&&!OFFL.miss&&!OFFL.busy),delay:100});
 if(offOk()&&!OFFL.have&&!OFFL.busy)offScan().then(()=>{if(S.screen==='settings')render()}).catch(()=>{})}
/* Startpaket (erste zwei Gebiete, Lager, Geräusche) still im Hintergrund, wenn der Browser keinen Datensparmodus meldet */
function offAuto(){if(!offOk())return;try{if(navigator.connection&&navigator.connection.saveData)return}catch(e){}
 offMan().then(m=>{const st=new Set(m.start);return offGet(m.files.filter(x=>st.has(x[0])),2,'start')}).catch(()=>{})}
window.addEventListener('load',()=>setTimeout(offAuto,15000));
function openCfg(){if(S.screen!=='settings'&&S.screen!=='save'){S.prevScreen=S.screen;S.screen='settings'}else S.screen=S.prevScreen||'hub';render()}
/* ---------- Vollbild ---------- */
// Knopf in den Einstellungen und Taste V. Wo der Browser es nicht kann (iPhone, eingebettet ohne Erlaubnis), gibt es beides nicht.
function fsOn(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
// Schon von außen im Vollbild (itch.io startet am Handy so): Das sieht das eingebettete Spiel nicht, der Knopf täte sichtbar nichts.
function fsOuter(){if(window.self===window.top||fsOn())return false;
 if(PLAT==='itch'&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600)return true;
 return innerWidth>=screen.width*.94&&innerHeight>=screen.height*.94}
function fsCan(){if(fsOuter())return false;const e=document.documentElement;return !!(document.fullscreenEnabled&&e.requestFullscreen||document.webkitFullscreenEnabled&&e.webkitRequestFullscreen)}
function fsToggle(){if(!fsCan())return;try{const d=document,e=d.documentElement,p=fsOn()?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
// Esc gehört im Vollbild dem Browser (beendet es) und darf im Spiel nichts auslösen.
addEventListener('keydown',e=>{if(e.key==='Escape'&&fsOn())e.stopImmediatePropagation()},true);
document.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='v'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const f=document.activeElement;if(f&&f.matches('input:not([type=range]),textarea,select'))return;if(fsCan()){e.preventDefault();fsToggle()}});
for(const n of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>setTimeout(()=>{const a=document.activeElement;if(a&&a.matches('input:not([type=range]),textarea'))return;try{render()}catch(e){}},200));
function saveCode(){return 'RISS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(meta))))}
function loadCode(t){t=String(t||'').trim();if(t.startsWith('{'))return JSON.parse(t);return JSON.parse(decodeURIComponent(escape(atob(t.replace(/^RISS1:/,'').replace(/\s+/g,'')))))}
function importMeta(o){if(o)o=metaMig(o);if(!o||typeof o!=='object'||typeof o.best!=='number'||typeof o.essence!=='number')throw new Error('bad');meta=Object.assign(defMeta(),o);S.sagaId=null;saveMeta();try{clearRun();localStorage.removeItem(CAMPK)}catch(e){}P=null;E=null;S.queue=[];S.screen='hub';S.saveIn='';S.loadArm=false;S.vline=null;sys(T_("Spielstand geladen. Willkommen zurück."))}
function copyText(t){let ok=false;try{const pr=navigator.clipboard.writeText(t);if(pr&&pr.catch)pr.catch(()=>{});ok=true}catch(e){}if(!ok){try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(e){}}return ok}
function saveFile(inp){const f=inp.files&&inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{S.saveIn=String(rd.result||'');S.loadArm=false;render()};rd.readAsText(f)}
async function saveDownload(){let dl=null;try{if(typeof claude!=='undefined'&&claude.use)dl=await claude.use('downloads')}catch(e){}
 if(dl){try{await dl.save({filename:'riss-spielstand.txt',data:saveCode()});meta.lastSave=meta.runs||0;saveMeta();S.saveMsg=T_("Datei gespeichert.")}catch(e){S.saveMsg=T_("Speichern abgebrochen.")}render();return}
 try{const b=new Blob([saveCode()],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='riss-spielstand.txt';document.body.appendChild(a);a.click();a.remove();meta.lastSave=meta.runs||0;saveMeta();S.saveMsg=T_("Datei wurde heruntergeladen.")}catch(e){S.saveMsg=T_("Herunterladen geht hier nicht. Nimm den Code.")}render()}
const AU={ctx:null,on:true,master:null,amb:null,ambKey:null,drum:false,beat:0,last:{},timer:null};
try{AU.on=localStorage.getItem('riss_snd')!=='0'}catch(e){}
function auInit(){if(!AU.on)return;if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return}const C=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);if(!C)return;
try{AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=.9;AU.master.connect(AU.ctx.destination);AU.fx=AU.ctx.createGain();AU.fx.connect(AU.master);AU.mus=AU.ctx.createGain();AU.mus.connect(AU.master);cfgApply();
AU.timer=setInterval(auTick,230);setTimeout(()=>{try{smpLoad();fmLoad()}catch(e){}},300)}catch(e){AU.ctx=null}}
