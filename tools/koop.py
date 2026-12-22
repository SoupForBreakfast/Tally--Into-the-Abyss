#!/usr/bin/env python3
"""TALLY Koop-Prüfstand: Gruppen von Bots spielen gemeinsam über eine nachgestellte Verbindung (ohne Supabase).

Aufruf: python3 tools/koop.py [gruppen=4] [sekunden=60] [größe=2]   (CHROMIUM_PATH wie in sim.py; größe 2 bis 4)
Ungerade Gruppen verlieren nach 25 s kurz die Verbindung, Paar 2 lädt nach 30 s neu.
Gut ist: ungleiche Karte 0 s, keine abweichenden Kämpfe, Leerlauf (idle) unter etwa 20 s, keine Fehler.
"""
import asyncio,sys,json,os,random,time
from playwright.async_api import async_playwright
ROOT=os.environ.get('TALLY_ROOT',os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NP=int(sys.argv[1]) if len(sys.argv)>1 else 4; DUR=int(sys.argv[2]) if len(sys.argv)>2 else 60; GS=int(sys.argv[3]) if len(sys.argv)>3 else 2
INIT=r"""
window.WebSocket=class{constructor(u){this.readyState=0;window.__ws=this;setTimeout(()=>{this.readyState=1;this.onopen&&this.onopen()},60)}
 send(s){const m=JSON.parse(s);if(this.readyState!==1)return;if(m.event==='phx_join')setTimeout(()=>this.onmessage&&this.onmessage({data:JSON.stringify({topic:m.topic,event:'phx_reply',ref:m.ref,payload:{status:'ok',response:{}}})}),40);else if(m.event==='broadcast')window.__out(JSON.stringify(m.payload.payload))}
 close(){if(this.readyState===3)return;this.readyState=3;setTimeout(()=>this.onclose&&this.onclose(),10)}};
window.__in=s=>{const w=window.__ws;if(w&&w.readyState===1&&w.onmessage)w.onmessage({data:JSON.stringify({event:'broadcast',payload:{type:'broadcast',event:'k',payload:JSON.parse(s)}})})};
"""
BOT=r"""
(cfg)=>{window.sayQ=()=>{};window.__log=[];window.__st={fights:0,rounds:0,rev:0,down:0,shop:0,kette:0};let cd=0,last='',since=Date.now();window.__maxIdle=0;window.__idleAt='';
 const _r=koopRevived;koopRevived=function(b){__st.rev++;return _r(b)};const _f=koopFall;koopFall=function(){const x=_f();if(x)__st.down++;return x};
 const any=a=>a[Math.floor(Math.random()*a.length)],txt=e=>e.textContent;
 setInterval(()=>{try{document.querySelectorAll('#warn').forEach(e=>{e.click();e.remove()});document.querySelectorAll('#saga').forEach(e=>e.remove());
  if(!P){window.__done=1;return}
  const sg=[S.screen,P.floor,P.hp,E?E.hp:'',K.rd,P.gold,K.vote?1:0,S.roomKey,document.getElementById('scene').textContent.length].join('|');if(sg!==last){last=sg;since=Date.now()}else if(Date.now()-since>window.__maxIdle){window.__maxIdle=Date.now()-since;window.__idleAt=sg+' · '+[...document.querySelectorAll('.btn')].map(b=>txt(b).slice(0,25)).join(' / ')}
  if(lock||Date.now()<cd)return;cd=Date.now()+(S.screen==='combat'?(Math.random()<.12?3800:300+Math.random()*500):120+Math.random()*250);
  const t=document.body.textContent,m=t.match(/.{0,50}(NaN|undefined|\[object Object\]).{0,30}/);if(m)__log.push('Text '+m[0]);
  let B=[...document.querySelectorAll('#scene .btn,#actions .btn,.btn')].filter(b=>!b.disabled&&!b.classList.contains('dis'));B=[...new Set(B)];const f=re=>B.find(b=>re.test(txt(b)));let p=null;const sc=S.screen;
  if(sc==='end'){window.__done=1;return}
  if(sc==='combat'){if(K.myPick)return;const q=P.hp/maxHp();if(f(/aufheben/))p=f(/aufheben/);else if(q<.4&&P.potions>0)p=f(/^Heiltrank/);if(!p&&Math.random()<.12)p=f(/decken|Ablenken/);const w=(document.querySelector('.intent')||{}).textContent||'';if(!p&&/großen|gewaltig|holt aus|Atem/.test(w))p=f(/^Abwehren/);if(!p)p=f(new RegExp('^'+CLS[P.cls].skill.name))&&P.cd===0?f(new RegExp('^'+CLS[P.cls].skill.name)):f(/^Angriff/)}
  else if(sc==='kdown'){if(Date.now()-since<60000)return;p=f(/^Aufgeben/)}
  else if(sc==='kgate'){p=f(/aufheben/)||f(/^♛/);if(!p)return}
  else if(sc==='doors'){p=f(/aufheben/)||f(/^Wunden verbinden/)||f(/Zum Torwächter/)||f(/Weiter im Seitengang/);if(!p){if(K.vote){return}const pv=koopPV(),g=[...document.querySelectorAll('.gmn.go')];let n=pv&&Math.random()<cfg.follow&&g.find(x=>+x.dataset.r===pv.r&&+x.dataset.i===pv.i);if(!n&&!pv&&K.role==='g'&&Math.random()<.8)return;n=n||any(g);if(n){n.click();return}p=f(/^Weitergehen/)}}
  else if(sc==='room'){if(S.roomKey==='haendler'){__st.shop++;if(Math.random()<.5&&P.gold>200)p=any(B);else p=f(/^Weitergehen/)}else{if(S.roomKey==='kette')__st.kette++;p=any(B.filter(b=>!/Hochklettern|👍|Abbrechen/.test(txt(b))))}}
  else if(sc==='gate')p=f(/legen/)||f(/Tiefer hinab/)||f(/Hinauf/);
  else if(sc==='loot')p=f(/^Anlegen/)||f(/^Weiter/)||f(/^Liegen/);else if(sc==='inv')p=f(/^Zurück/);else p=B.filter(b=>!/Freunden teilen/.test(txt(b)))[0];
  if(p)p.click()}catch(e){__log.push('Bot '+e.message)}},60)}
"""
async def pair(b,k):
  ctxs=[];pgs=[];errs=[]
  for i in range(GS):
    c=await b.new_context(viewport={'width':390,'height':844},locale='de-DE',service_workers='block')
    async def r(rt):
      u=rt.request.url;n=u.replace('https://t.test/','').split('?')[0];f=ROOT+'/'+('dev/riss.html' if n=='__game.html' else n)
      await (rt.fulfill(path=f) if u.startswith('https://t.test/') and os.path.isfile(f) and not f.endswith('.mp3') else rt.abort())
    await c.route('**/*',r); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append('JS '+str(e)[:250])); pg.on('console',lambda m:errs.append('Konsole '+m.text[:200]) if m.type=='error' and 'Failed to load' not in m.text else None)
    await c.expose_function('__out',(lambda j:(lambda s:None if [asyncio.ensure_future(deliver(o,s)) for o in range(GS) if o!=j] else None))(i)); await pg.add_init_script(INIT); pgs.append(pg)
  async def deliver(j,s):
    await asyncio.sleep(random.uniform(.03,.18))
    try: await pgs[j].evaluate('s=>window.__in&&window.__in(s)',s)
    except Exception: pass
  for pg in pgs:
    await pg.goto('https://t.test/__game.html?notitle'); await pg.wait_for_timeout(500)
    await pg.evaluate("""()=>{meta.tut=true;meta.intro=true;meta.share=0;meta.runs=12;meta.best=30;meta.camp=3;meta.up={vit:14,str:15,def:10,crit:6,trank:2};meta.classes=Object.keys(CLS);meta.tabsV=1;meta.tabs={vorb:1,wissen:1,lager:1};S.sagaDone=true;S.story=null;S.screen='hub';render();CFG.anim=false}""")
  NM=['Anna','Bo','Cleo','Dag']
  await pgs[0].evaluate("K.name='Anna';koopConnect('ABCD','h')")
  for i in range(1,GS): await pgs[i].evaluate("n=>{K.name=n;koopConnect('ABCD','g')}",NM[i])
  await asyncio.sleep(4)
  st=[await p.evaluate('K.st') for p in pgs]
  C=['krieger','blut','klinge','magier'];cl=tuple(C[(k+i)%4] for i in range(GS))
  for p,c in (list(zip(pgs,cl)) if k<2 else list(zip(pgs,cl))[::-1]): await asyncio.sleep(.6); await p.evaluate("c=>{startRun(c);S.queue=[];goDoors();render()}",c)
  for p in pgs: await p.evaluate(BOT,{'follow':.75})
  t0=time.time();n=0;des=0;worst=0;samples=0;psig=None;pt=0;bad=[];mm=0
  while time.time()-t0<DUR:
    await asyncio.sleep(1);n+=1
    a=await asyncio.gather(*[p.evaluate("()=>({d:!!window.__done,f:P?P.floor:0,s:S.screen,n:K.node,j:K.joint,rd:K.rd,h:E?E.hp/E.maxHp:null,e:E?E.name:'',mp:P&&P.map&&!P.map.tmp?P.map.s+JSON.stringify(P.map.rows):''})") for p in pgs])
    if all(x['d'] for x in a): break
    cg=[x for x in a if x['s']=='combat' and x['j'] and x['n']==a[0]['n'] and x['rd']==a[0]['rd']]
    if a[0]['s']=='combat' and a[0]['j'] and len(cg)>=2:
      samples+=1; d=max(x['h'] for x in cg)-min(x['h'] for x in cg); sg=tuple((x['h'],x['e']) for x in cg)
      if d>.02 or len(set(x['e'] for x in cg))>1:
        if sg==psig:
          if time.time()-pt>1.6: des+=1; worst=max(worst,d); bad.append((n,[x['e'] for x in cg],round(d,3)))
        else: psig=sg;pt=time.time()
    if any(a[0]['mp'] and x['mp'] and a[0]['mp'].split('[')[0]==x['mp'].split('[')[0] and a[0]['mp']!=x['mp'] for x in a[1:]): mm+=1
    if k%2 and n==25: await pgs[1].evaluate('window.__ws.close()')
    if k==2 and n==30: # Neuladen mitten im Lauf
      await pgs[1].reload(); await pgs[1].wait_for_timeout(700); await pgs[1].evaluate("CFG.anim=false"); await pgs[1].evaluate(BOT,{'follow':.75})
  o=[await p.evaluate("()=>({done:!!window.__done,f:P?P.floor:(S.end||{}).floor,s:S.screen,k:K.st,st:__st,idle:Math.round(__maxIdle/1000),at:__idleAt.slice(0,260),log:[...new Set(__log)].slice(0,6),errs:(meta.errs||[]).slice(-4)})") for p in pgs]
  print(f'--- Gruppe {k} ({GS}) {cl} verbunden={st} nach {int(time.time()-t0)} s · Kampfvergleiche {samples}, abweichend {des}, größte Abweichung {worst:.3f} · ungleiche Karte {mm} s {bad[:4]}')
  for x in o: print('  ',json.dumps(x,ensure_ascii=False))
  for e in dict.fromkeys(errs): print('   !',e)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    r=await asyncio.gather(*[pair(b,k) for k in range(NP)],return_exceptions=True)
    for x in r:
      if x: print('ABBRUCH',repr(x)[:500])
asyncio.run(main())
