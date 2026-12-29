/* ---------- Feedback ----------
   Kleines Fenster mit einer Frage zum Antippen und freiwilligem Text, vom Endbildschirm (Art 'lauf') und aus den Einstellungen ('allgemein').
   Gesendet wird nur nach „Senden“, unabhängig von den Laufberichten und ohne Spieler-Nummer. Was mitgeht, steht im Fenster (fbCtx): beides zusammen ändern.
   Ohne Netz wartet die Nachricht in FBQ. Datenbank: tools/sql/feedback.sql. */
const FBQ='tally_fbq',FBMAX=500;
const FBW={lauf:()=>[['leicht',T_("Zu leicht")],['passend',T_("Passend")],['schwer',T_("Zu schwer")]],allgemein:()=>[['idee',T_("Idee")],['fehler',T_("Fehler")],['sonstiges',T_("Sonstiges")]]};
let FB=null,fbBusy=0,fbBad=null,fbDr={};
function fbQ(){try{const q=JSON.parse(localStorage.getItem(FBQ)||'[]');return Array.isArray(q)?q:[]}catch(e){return[]}}
/* Was außer Antwort und Text mitgeht */
function fbCtx(art){const x=art==='lauf'?(S.screen==='end'?S.end:meta.fbAsk):null,c={p_klasse:null,p_etage:null,p_ende:null,p_ver:RPT.v,p_spr:EN?'en':'de',p_geraet:pcOn()?'pc':'handy'};
 if(x){c.p_klasse=CLS[x.cls].name;c.p_etage=x.floor;c.p_ende=String(x.retreat?'Lebend zurück':x.recap&&x.recap.killer||'Unbekannt').slice(0,80)}return c}
function fbLine(c){return[c.p_klasse&&nmEN(c.p_klasse),c.p_etage!=null&&T_("Etage {0}",c.p_etage),c.p_ende&&(c.p_ende==='Lebend zurück'?T_("Lebend zurück"):c.p_ende==='Unbekannt'?T_("Unbekannt"):nmEN(c.p_ende)),T_("Version {0}{1}",c.p_ver,''),EN?'English':'Deutsch',c.p_geraet==='pc'?'PC':T_("Handy")].filter(Boolean).map(esc).join(' · ')}
const fbPill=x=>x.fb?`<span class="fbp ok">${T_("Danke")}</span>`:`<button class="fbp" onclick="fbOpen('lauf')">${T_("Feedback")}</button>`;
/* Bildschirmtastatur: Fenster in den sichtbaren Rest rücken, damit „Senden“ erreichbar bleibt */
function fbVv(){const e=$('#shp.fb'),v=window.visualViewport;if(!e||!v)return;e.style.top=v.offsetTop+'px';e.style.bottom=Math.max(0,innerHeight-v.height-v.offsetTop)+'px'}
function fbClose(){const e=$('#shp.fb');if(e)e.remove();FB=null}
function fbOpen(art){shareClose();const d=fbDr[art]||(fbDr[art]={w:null,t:''}),run=art==='lauf',c=fbCtx(art),e=document.createElement('div');FB={art,d,c};e.id='shp';e.className='fb';
 e.innerHTML=`<div class="shw" role="dialog" aria-label="${T_("Feedback")}"><p class="fbq">${run?T_("Wie war dieser Abstieg?"):T_("Worum geht es?")}</p><div class="fbo">${FBW[art]().map(([k,l])=>`<button data-w="${k}" aria-pressed="false">${l}</button>`).join('')}</div><textarea rows="4" maxlength="${FBMAX}" aria-label="${T_("Dein Text")}" placeholder="${run?T_("Was hat dich geärgert, was hat dir gefallen? (freiwillig)"):T_("Beschreib kurz, was dir aufgefallen ist.")}"></textarea><p class="small dim fbn"><span class="fbz"></span>${T_("Geht mit: {0}",fbLine(c))}<br>${T_("Bitte keine Namen oder E-Mail-Adressen hineinschreiben. Eine Antwort bekommst du hier nicht.")}</p><div class="shb"><button data-a="s">${T_("Senden")}</button><button data-a="x">${T_("Schließen")}</button></div></div>`;
 const ta=e.querySelector('textarea'),up=()=>{e.querySelectorAll('[data-w]').forEach(b=>{const on=b.dataset.w===d.w;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});e.querySelector('.fbz').textContent=`${ta.value.length}/${FBMAX}`;e.querySelector('[data-a=s]').disabled=!d.w||!run&&!ta.value.trim()};
 ta.value=d.t;ta.oninput=()=>{d.t=ta.value;up()};
 e.onclick=ev=>{const b=ev.target.closest('button');if(ev.target===e||b&&b.dataset.a==='x')return fbClose();if(!b||b.disabled)return;if(b.dataset.w){d.w=b.dataset.w;up()}else if(b.dataset.a==='s')fbSend()};
 document.body.appendChild(e);up();fbVv()}
async function fbSend(){const f=FB;if(!f)return;const m={p_id:uuid4(),p_art:f.art,p_wahl:f.d.w,p_txt:f.d.t.trim().slice(0,FBMAX),...f.c},w=$('#shp.fb .shw');
 const kept=lsPut(FBQ,()=>JSON.stringify(fbQ().concat(m).slice(-10)));if(!kept){const n=w.querySelector('.fbn');n.textContent=T_("Das ließ sich auf diesem Gerät nicht speichern. Versuch es noch einmal.");return}
 delete fbDr[f.art];if(f.art==='lauf'){if(S.end)S.end.fb=1;if(meta.fbAsk){delete meta.fbAsk;saveMeta()}}
 w.innerHTML=`<p class="fbq fbd" role="status">${T_("Wird gesendet …")}</p><div class="shb"><button data-a="x">${T_("Schließen")}</button></div>`;if(f.art==='lauf'&&(S.screen==='end'||S.screen==='hub'))render();
 await fbFlush();if(FB!==f)return;const p=$('#shp.fb .fbd');if(p)p.textContent=fbBad===m.p_id?T_("Das hat nicht geklappt. Die Nachricht kam nicht an."):fbQ().some(x=>x.p_id===m.p_id)?T_("Gemerkt. Das Spiel schickt es später los."):T_("Danke. Ist angekommen.")}
/* Schickt Wartendes los. Bleibt liegen bei Funkloch, Serverfehler oder erreichter Tagesgrenze (Antwort false); nur Unbrauchbares (HTTP 400) fliegt raus. */
async function fbFlush(){if(fbBusy)return;fbBusy=1;try{for(let q;(q=fbQ()).length;){const m=q[0];try{if(await gemCall('feedback_neu',m)!==true)break}catch(e){if(e.message!=='HTTP 400')break;fbBad=m.p_id}
 if(!lsPut(FBQ,()=>JSON.stringify(fbQ().filter(x=>x.p_id!==m.p_id))))break}}finally{fbBusy=0}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#shp.fb')){e.preventDefault();fbClose()}});
if(window.visualViewport)for(const n of ['resize','scroll'])visualViewport.addEventListener(n,fbVv);
addEventListener('online',()=>fbFlush());setTimeout(()=>fbFlush(),6000);

/* Brenn fragt einmal im Lager, nach dem zweiten Abstieg. meta.fbAsk hält die Angaben zum Abstieg, weil S.end das Neuladen nicht übersteht. */
const fbHubOn=()=>!!(meta.fbAsk&&meta.runs===2);
function fbPre(k){fbDr.lauf={w:k,t:(fbDr.lauf||{}).t||''};fbOpen('lauf')}
const fbRow=()=>fbHubOn()?`<div class="fbi"><span class="small dim">${T_("Brenn fragt, wie der letzte Abstieg war.")}</span><div>${FBW.lauf().map(([k,l])=>`<button onclick="fbPre('${k}')">${l}</button>`).join('')}</div></div>`:'';
