/* ---------- Klang ---------- */
const CFG=(()=>{const c={mus:70,fx:80,anim:1,size:1,vib:1};try{Object.assign(c,JSON.parse(localStorage.getItem('riss_cfg')||'{}'))}catch(e){}return c})();
function cfgSave(){try{localStorage.setItem('riss_cfg',JSON.stringify(CFG))}catch(e){}cfgApply()}
function cfgApply(){try{const fs=[14,16,18.5][CFG.size]+'px';document.documentElement.style.fontSize=fs;document.body.style.fontSize=fs;document.body.classList.toggle('noanim',!CFG.anim)}catch(e){}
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
function saveCode(){return 'RISS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(meta))))}
function loadCode(t){t=String(t||'').trim();if(t.startsWith('{'))return JSON.parse(t);return JSON.parse(decodeURIComponent(escape(atob(t.replace(/^RISS1:/,'').replace(/\s+/g,'')))))}
function importMeta(o){if(!o||typeof o!=='object'||typeof o.best!=='number'||typeof o.essence!=='number')throw new Error('bad');meta=Object.assign(defMeta(),o);saveMeta();try{clearRun()}catch(e){}P=null;E=null;S.queue=[];S.screen='hub';S.saveIn='';S.loadArm=false;S.vline=null;sys(T_("Spielstand geladen. Willkommen zurück."))}
function copyText(t){let ok=false;try{const pr=navigator.clipboard.writeText(t);if(pr&&pr.catch)pr.catch(()=>{});ok=true}catch(e){}if(!ok){try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(e){}}return ok}
function saveFile(inp){const f=inp.files&&inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{S.saveIn=String(rd.result||'');S.loadArm=false;render()};rd.readAsText(f)}
async function saveDownload(){let dl=null;try{if(typeof claude!=='undefined'&&claude.use)dl=await claude.use('downloads')}catch(e){}
 if(dl){try{await dl.save({filename:'riss-spielstand.txt',data:saveCode()});meta.lastSave=meta.runs||0;saveMeta();S.saveMsg=T_("Datei gespeichert.")}catch(e){S.saveMsg=T_("Speichern abgebrochen.")}render();return}
 try{const b=new Blob([saveCode()],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='riss-spielstand.txt';document.body.appendChild(a);a.click();a.remove();meta.lastSave=meta.runs||0;saveMeta();S.saveMsg=T_("Datei wurde heruntergeladen.")}catch(e){S.saveMsg=T_("Herunterladen geht hier nicht. Nimm den Code.")}render()}
const AU={ctx:null,on:true,master:null,amb:null,ambKey:null,drum:false,beat:0,last:{},timer:null};
try{AU.on=localStorage.getItem('riss_snd')!=='0'}catch(e){}
function auInit(){if(!AU.on)return;if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return}const C=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);if(!C)return;
try{AU.ctx=new C();AU.master=AU.ctx.createGain();AU.master.gain.value=.9;AU.master.connect(AU.ctx.destination);AU.fx=AU.ctx.createGain();AU.fx.connect(AU.master);AU.mus=AU.ctx.createGain();AU.mus.connect(AU.master);cfgApply();const c=AU.ctx,b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=b;
AU.timer=setInterval(auTick,230);setTimeout(()=>{try{smpLoad();fmLoad()}catch(e){}},300)}catch(e){AU.ctx=null}}
function auEnv(g,t,a,p,dc){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dc)}
function tone(f,dur,type='sine',vol=.2,when=0,slide=0,att=.008){const c=AU.ctx,t=c.currentTime+when,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+dur);auEnv(g,t,att,vol,dur);o.connect(g);g.connect(AU.fx);o.start(t);o.stop(t+dur+.05)}
function nz(dur,freq,q=1,vol=.2,when=0,type='bandpass'){const c=AU.ctx,t=c.currentTime+when,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;f.type=type;f.frequency.value=freq;f.Q.value=q;auEnv(g,t,.005,vol,dur);s.connect(f);f.connect(g);g.connect(AU.fx);s.start(t,Math.random());s.stop(t+dur+.05)}
const SFX={
hit:()=>{nz(.12,520,.7,.28,0,'lowpass');tone(85,.16,'sine',.26,0,.55)},
crit:()=>{nz(.16,420,.7,.34,0,'lowpass');tone(70,.24,'sine',.34,0,.5);nz(.22,3400,9,.05,.01)},
hurt:()=>{tone(68,.3,'sine',.3,0,.6);nz(.18,300,.6,.2,0,'lowpass')},
heal:()=>{tone(392,1.1,'sine',.035,0,0,.25);tone(587,1.2,'sine',.025,.05,0,.3)},
coin:()=>{nz(.05,5200,12,.035);nz(.06,6100,12,.025,.07)},
rustle:()=>{for(let i=0;i<7;i++)nz(.07+Math.random()*.09,1600+Math.random()*2200,1.1,.13,i*.075+Math.random()*.04);nz(.5,500,.6,.05,0,'lowpass')},
creak:()=>{nz(.025,3800,6,.12);nz(.02,2600,6,.08,.05);nz(.35,700,.8,.06,.12,'lowpass');nz(.12,260,.7,.22,.45,'lowpass');tone(95,.18,'sine',.16,.45,.7,.005);nz(.4,1800,.7,.025,.5)},
level:()=>{tone(196,2.2,'sine',.05,0,0,.5);tone(294,2.2,'sine',.04,.1,0,.6);tone(392,2.4,'sine',.03,.2,0,.7)},
win:()=>{nz(.6,700,.5,.08,0,'lowpass');tone(110,1,'sine',.08,0,.8,.05)},
death:()=>{tone(110,2.2,'sine',.12,0,.4,.05);nz(1.6,240,.5,.12,0,'lowpass')},
skill:()=>{const c=AU.ctx,t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;f.type='bandpass';f.Q.value=1.5;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(1600,t+.28);auEnv(g,t,.03,.16,.32);s.connect(f);f.connect(g);g.connect(AU.fx);s.start(t);s.stop(t+.45)},
step:()=>{nz(.06,220,.8,.12,0,'lowpass');nz(.06,200,.8,.09,.32,'lowpass')},
door:()=>{tone(55,.8,'sine',.14,0,.8,.05);nz(.6,160,.6,.1,0,'lowpass')},
block:()=>{nz(.07,900,4,.16);tone(160,.12,'sine',.12,0,.7)},
fire:()=>{nz(.8,500,.5,.07,0,'lowpass');for(let i=0;i<5;i++)nz(.02,2200+Math.random()*1500,5,.03,Math.random()*.7)},
boss:()=>{tone(41,1.8,'sine',.32,0,.7,.1);nz(1.4,140,.5,.1,0,'lowpass')}};
function swish(dur,f0,f1,vol,when=0){const c=AU.ctx,t=c.currentTime+when,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;f.type='bandpass';f.Q.value=1.3;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.55);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(AU.fx);s.start(t,Math.random());s.stop(t+dur+.05)}
function ring(f,dur,vol,when=0){tone(f,dur,'sine',vol,when,0,.002);tone(f*2.76,dur*.6,'sine',vol*.5,when,0,.002);tone(f*5.4,dur*.35,'sine',vol*.25,when,0,.002)}
function thud(f,dur,vol,when=0){tone(f,dur,'sine',vol,when,.55,.004);nz(dur*.7,420,.7,vol*.6,when,'lowpass')}
const WSND={
none:()=>{thud(90,.14,.26);nz(.06,500,.8,.12,0,'lowpass')},
schwert:()=>{swish(.16,900,2600,.18);ring(2350,.28,.045,.11);thud(120,.12,.15,.12)},
dolch:()=>{swish(.09,1600,3800,.14);nz(.02,4200,5,.08,.07);thud(170,.07,.1,.08)},
axt:()=>{swish(.2,500,1500,.2);thud(85,.22,.3,.17);nz(.08,950,2,.16,.17)},
speer:()=>{swish(.12,1200,3000,.16);nz(.03,2600,5,.1,.1);thud(135,.1,.14,.11)},
hammer:()=>{swish(.25,280,850,.2);thud(55,.38,.42,.21);nz(.22,240,.6,.24,.21,'lowpass')},
sense:()=>{swish(.3,700,2200,.2);ring(1750,.38,.035,.22);thud(110,.1,.12,.26)},
saebel:()=>{swish(.12,1100,3200,.16);ring(2900,.22,.04,.09);thud(130,.1,.12,.1)}};
