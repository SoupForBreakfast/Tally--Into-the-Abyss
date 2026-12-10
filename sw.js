const V='riss-1796944832';
const A='tally-assets';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==A).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const html=r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/');
 if(html){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
 if(r.headers.has('range'))return;
 e.respondWith(caches.open(A).then(c=>c.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(r,res.clone());return res});if(m){e.waitUntil(net.catch(()=>{}));return m}return net})))});
