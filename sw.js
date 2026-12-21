const V='riss-dev';
const A='tally-assets';
const AGE=7*864e5;
/* Prüfsummen aller Bilder, Musik und Geräusche (setzt dev/build.py). Wird eine Datei unter gleichem Namen ersetzt,
   wirft activate die alte Fassung aus dem Speicher, statt sie bis zu 7 Tage weiter zu zeigen. */
const H={};
const CORE=['./','index.html','manifest.webmanifest','offline.json','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
async function purge(){const n=Object.keys(H).length;if(!n)return;const c=await caches.open(A),om=await c.match('__h');const old=om?await om.json().catch(()=>null):null;
 for(const q of await c.keys()){const p=new URL(q.url).pathname.replace(/^.*?\/(img|mus|sfx)\//,'$1/');if(!(p in H))continue;if(!old||old[p]!==H[p])await c.delete(q)}
 await c.put('__h',new Response(JSON.stringify(H),{headers:{'content-type':'application/json'}}))}
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==A).map(k=>caches.delete(k)))).then(()=>purge().catch(()=>{})).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 /* itch.io-ZIP (rund 80 MB) nie zwischenspeichern */
 if(u.pathname.endsWith('.zip'))return;
 const html=r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')||u.pathname.endsWith('/offline.json');
 if(html){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(u.origin+u.pathname,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));return}
 /* Range-Anfragen und Downloads von „Alles offline laden“ (speichert die Seite selbst) gehen direkt ins Netz */
 if(r.headers.has('range')||r.headers.has('x-pre'))return;
 /* Bilder, Musik, Geräusche: aus dem Speicher; im Hintergrund nur neu holen, wenn die gespeicherte Fassung älter als 7 Tage ist */
 e.respondWith(caches.open(A).then(c=>c.match(r).then(m=>{const net=()=>fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(r,res.clone());return res});if(m){const d=Date.parse(m.headers.get('date')||'');if(!(d>Date.now()-AGE))e.waitUntil(net().catch(()=>{}));return m}return net()})))});
