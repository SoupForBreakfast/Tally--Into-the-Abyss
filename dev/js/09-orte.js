/* ---------- Orte mit eigenen Regeln ab Etage 51, je Gebiet einer ---------- */
/* P.ort={a Gebiet 5–9, i Runde, n Gefahr, it Beute, g Gold, m Material, w wach, …eigener Zustand}. Wie bei der Stille liegt die Beute bis zum Ausgang in P.ort und geht verloren, wenn du vor dem fliehst, was aufwacht. P.ortX merkt je Abstieg, welche Orte schon dran waren. */
const ORTM={5:5,6:3,7:3,8:9,9:3};
const ORTN={5:'Was an den Fäden zieht',6:'Der Hof ohne Gesicht',7:'Was das Licht gesehen hat',8:'Das Gewicht der Namen',9:'Die nächste Zahl'};
const ortL=()=>({5:T_("Nähe"),6:T_("Aufsehen"),7:T_("Blicke"),8:T_("Gewicht"),9:T_("Verzählt")});
const ortIn=()=>({
5:[T_("Vor dir ist der Gang mit Fäden verspannt. In den Fels hat etwas Dünnes geritzt: „Staub: niemand zieht daran. Hängt er durch: etwas hängt daran. Zittert er: lass ihn.“"),T_("Hineingehen"),T_("Dreimal drei Fäden. Einer gibt den Weg frei, an einem hängt etwas, und einer führt zu ihr.")],
6:[T_("Eine Tür ohne Haus. Dahinter ein Saal voller Höflinge, die sich gleichzeitig zu dir umdrehen. Keiner von ihnen hat ein Gesicht. Einer deutet auf den freien Platz in der Reihe."),T_("Dich in die Reihe stellen"),T_("Merk dir ihre Gesten und mach sie nach.")],
7:[T_("Der Steg vor dir hängt frei im Schacht. Der Wind drückt deine Fackel klein. Weiter unten drehen sich Lichter nach dir um."),T_("Auf den Steg treten"),T_("Vier Vorsprünge. Dein Licht reicht nicht für alle.")],
8:[T_("Eine Kammer voller Nischen. In jeder liegt etwas, das jemand zurückgelassen hat. Du hebst eine Münze auf, und sie wiegt so viel wie ein Stein."),T_("Hineingehen"),T_("Alles, was du trägst, wird mit jedem Schritt schwerer.")],
9:[T_("Die Dunkelheit zählt. Dann hört sie auf, mitten in der Reihe, und wartet. Du brauchst einen Moment, bis du verstehst, worauf."),T_("Weiterzählen"),T_("Drei Reihen. Sag jedes Mal die nächste Zahl.")]});
const ortWk=()=>({
5:T_("Alle Fäden spannen sich auf einmal. Am anderen Ende hat jemand aufgehört zu warten."),
6:T_("Der ganze Hof hört auf, sich zu bewegen. Dann setzen alle denselben Fuß vor, in deine Richtung."),
7:T_("Unter dir gehen die Lichter aus, eins nach dem anderen, von unten nach oben. Etwas kommt herauf."),
8:T_("Der Boden gibt nach, nur einen Fingerbreit. Dann drückt etwas von unten zurück."),
9:T_("„Falsch“, sagt die Dunkelheit. Es ist das erste Wort, das keine Zahl ist.")});
const ortOut=()=>({
5:T_("Der letzte Faden fällt. Hinter dir knüpft ihn schon jemand wieder an."),
6:T_("Der Hof verbeugt sich vor dir. Du verbeugst dich auch. Es wirkt, als hättest du bestanden."),
7:T_("Fester Fels unter den Stiefeln. Deine Fackel wird wieder größer, als wäre nichts gewesen."),
8:T_("Hinter der Tür wiegt alles wieder, was es wiegen soll."),
9:T_("Die Dunkelheit zählt weiter, bei der Zahl nach deiner. Es klingt fast zufrieden.")});
const oBar=(l,n,m)=>`<div class="lrm"><span>${l}</span>${Array.from({length:m},(x,i)=>`<i class="${i<n?(n>=m-1?'hot':'on'):''}" style="height:10px"></i>`).join('')}</div>`;
const ortBar=()=>oBar(ortL()[P.ort.a],P.ort.n,ORTM[P.ort.a]);
const ortOk=()=>P.floor>50&&aIdx()>=5&&P.floor%5!==0&&!P.tut&&!P.probe&&!P.koop&&!(P.ortX||[]).includes(aIdx());
function ortEv(){if(!ortOk()||R()>=.45)return false;P.ortX=[...(P.ortX||[]),aIdx()];P.ort=null;roomOrt();return true}
const ortNew=a=>Object.assign({a,i:0,n:0,it:[],g:0,m:0,w:0},a===7?{l:5}:a===8?{c:[]}:{});
function roomOrt(){const D=P.ort,a=D?D.a:aIdx();if(!ortIn()[a])return room(T_("Der Raum ist leer. Du gehst weiter."),()=>[{l:T_("Weitergehen"),fn:next}],'ort');
 if(D)return D.w?ortWake():ortGo();const T=ortIn()[a];
 room(T[0],()=>[{l:T[1],sub:T[2],fn:()=>{P.ort=ortNew(a);ortGo()}},{l:T_("Einen anderen Weg suchen"),sub:T_("Der normale Weg, ohne Folgen"),fn:next}],'ort')}
function ortGo(){const D=P.ort;if(D.i>=(D.a===7||D.a===8?4:3))return D.a===8&&D.c.length&&!D.fr?ortLeave():ortEnd1();({5:ortWeb,6:ortHof,7:ortLicht,8:ortLast,9:ortZahl})[D.a]()}
/* Gefahr erhöhen; true = es ist aufgewacht */
function ortUp(n){const D=P.ort;D.n=Math.min(ORTM[D.a],D.n+n);if(D.n<ORTM[D.a])return false;D.w=1;ortWake();return true}
const ortItem=()=>{const it=genItem(4,R()<.4?3:2);it.src='einem Ort mit eigenen Regeln';return it};
function ortEnd1(){room(ortOut()[P.ort.a],()=>[{l:T_("Weitergehen"),fn:()=>{ortPay();next()}}],'ort')}
function ortPay(){const D=P.ort;if(!D)return;P.ort=null;const g=D.g+goldAmt(1.5);P.gold+=g;P.ess+=15;for(const it of D.it)S.queue.push({k:'loot',it});if(D.m)addMat('glied',D.m);if(D.p)gainPot(D.p);log(T_("Mitgenommen: +{0} Gold · +15 Seelensplitter",g),'goldt')}
function ortWake(){const a=P.ort.a;room(ortBar()+ortWk()[a],()=>[
 {l:T_("Alles fallen lassen und rennen"),sub:T_("Die Beute von hier ist weg · −15 % LP"),fn:()=>{P.hp=Math.max(1,P.hp-stHp(15));next()}},
 {l:T_("Kämpfen"),cls:'danger',sub:T_("Unglaublich stark · kaum zu schlagen"),fn:()=>{riesig(ORTN[a],aKey(P.floor),{ort:a});log(T_("Es hat dich gefunden."),'bad')}}],'ort')}
function ortWin(e){log(T_("Es zieht sich zurück, langsamer, als es gekommen ist. Besiegt ist es nicht. Aber es merkt sich dich."),'good');if(P.ort)ortPay();const it=genItem(8,3);it.src='einem Ort mit eigenen Regeln';S.queue.unshift({k:'loot',it});addMat('glied',2);addMat('kern',3);if(!P.tut){meta.ortK=(meta.ortK||0)+1;saveMeta()}}
/* Wer flieht, egal wie, lässt die Beute zurück (Aufruf in goDoors) */
function ortFlee(){if(!P||!P.ort)return;const D=P.ort;P.ort=null;if(D.w)log(D.it.length||D.g?T_("Was du dort gefunden hast, bleibt dort."):T_("Hinter dir wird es wieder ruhig."),'dim')}
/* Gewebe: drei Fäden, einer gibt den Weg frei (0), an einem hängt Beute (1), einer führt zu ihr (2). Ein Hinweis je Raum, Zupfen verrät mehr und macht sie aufmerksam. */
function ortWeb(){const D=P.ort;if(!D.f)Object.assign(D,{f:mix([0,1,2]),s:[ri(0,2)],x:[]});
 const N=[T_("Der linke Faden"),T_("Der mittlere Faden"),T_("Der rechte Faden")],H=[T_("ist voller Staub"),T_("hängt durch"),T_("zittert, obwohl kein Wind geht")];
 const cut=i=>{const t=D.f[i];D.x.push(i);if(t===0){log(T_("Der Faden fällt lautlos. Der Weg ist frei."),'dim');D.i++;D.f=null;return ortGo()}
  if(t===1){D.it.push(ortItem());log(T_("Etwas fällt dir vor die Füße, sauber eingewickelt. Weiter hinten im Gewebe bewegt sich jemand."),'good');return ortUp(1)||ortGo()}
  log(T_("Der Faden reißt, und jemand am anderen Ende zieht nach."),'bad');return ortUp(3)||ortGo()};
 room(ortBar()+T_("Drei Fäden quer über dem Gang.")+' '+D.s.filter(i=>!D.x.includes(i)).map(i=>N[i]+' '+H[D.f[i]]+'.').join(' '),()=>{const L=[0,1,2].filter(i=>!D.x.includes(i));return[...L.map(i=>({l:N[i],sub:T_("Durchschneiden"),fn:()=>cut(i)})),...L.filter(i=>!D.s.includes(i)).map(i=>({l:T_("Daran zupfen"),sub:`${N[i]} · ${T_("Nähe +1")}`,fn:()=>{D.s.push(i);ortUp(1)||ortGo()}}))]},'ort')}
/* Vergessenes Reich: Gesten merken und nachmachen, in Runde 2 rückwärts */
const ORTG=()=>[T_("Verbeugen"),T_("Hand aufs Herz"),T_("Wegsehen"),T_("In die Hände klatschen"),T_("Auf die Knie gehen")];
function ortHof(){const D=P.ort,G=ORTG();if(!D.q)Object.assign(D,{q:Array.from({length:D.i===2?5:3+D.i},()=>ri(0,4)),e:[],v:1});const back=D.i===1;
 if(D.v)return room(ortBar()+T_("Der Hof macht es dir vor:")+`<br><b>${D.q.map(i=>G[i]).join(' · ')}</b><br>`+(back?T_("Dann zeigen alle auf den Letzten in der Reihe. Diesmal beginnt es mit dem Ende."):T_("Dann warten alle auf dich.")),()=>[{l:T_("Du bist dran"),sub:T_("Die Gesten siehst du dann nicht mehr"),fn:()=>{D.v=0;ortGo()}}],'ort');
 const z=back?D.q.slice().reverse():D.q;
 room(ortBar()+(back?T_("Der Hof wartet. Rückwärts."):T_("Der Hof wartet."))+` <span class="dim">${D.e.length}/${z.length}</span>`,()=>G.map((l,i)=>({l,fn:()=>{D.e.push(i);if(z[D.e.length-1]!==i){D.q=null;log(T_("Ein Rascheln geht durch die Reihen. Das war falsch."),'bad');return ortUp(1)||ortGo()}
  if(D.e.length===z.length){D.q=null;D.i++;if(D.i===2)D.g+=goldAmt(4);else D.it.push(ortItem());log(T_("Der Hof nickt, alle im selben Moment. Jemand steckt dir etwas zu."),'good')}ortGo()}})),'ort')}
/* Sternenschacht: Licht l geht zur Neige, helles Licht zeigt mehr und zieht Blicke an */
function ortLicht(){const D=P.ort,T=[T_("Auf dem ersten Vorsprung glitzert etwas unter altem Tuch."),T_("Hier hat jemand Laternen aufgereiht. Alle sind aus."),T_("Der Steg ist an dieser Stelle gebrochen. In der Lücke steckt ein Bündel."),T_("Der letzte Vorsprung. Dahinter siehst du die andere Seite, oder du glaubst es.")];
 const go=(c,n)=>{D.l-=c;D.i++;if(D.l<=0&&D.i<4){D.w=1;log(T_("Deine Fackel geht aus."),'bad');return ortWake()}return n?ortUp(n)||ortGo():ortGo()};
 room(oBar(T_("Licht"),D.l,6).replace(/hot/g,'on')+ortBar()+T[D.i],()=>[
 {l:T_("Die Fackel hochhalten"),sub:T_("Beute und Gold · Licht −2 · Blicke +1"),dis:D.l<2,fn:()=>{D.it.push(ortItem());D.g+=goldAmt(1.5);log(T_("Du siehst alles, was hier liegt. Alles andere sieht dich auch."),'warn');go(2,1)}},
 {l:T_("Die Flamme klein halten"),sub:T_("Etwas Gold · Licht −1"),fn:()=>{D.g+=goldAmt(1.5);log(T_("Das Licht reicht gerade bis zu deinen Händen. Sie finden ein paar Münzen."),'dim');go(1,0)}},
 {l:T_("Die Flamme abdecken und tasten"),sub:`−9 % ${T_("LP")}`,dis:P.hp<=stHp(9),fn:()=>{P.hp-=stHp(9);log(T_("Du tastest dich am Fels entlang. Er ist schärfer, als er aussah."),'dim');go(0,0)}},
 {l:T_("Zunder nachlegen"),sub:T_("Licht +2 · du hast {0}",P.kindling||0),dis:!(P.kindling>0)||D.l>=6,fn:()=>{P.kindling--;D.l=Math.min(6,D.l+2);ortGo()}}],'ort')}
/* Ankerkammer: jedes Stück wiegt etwas und wird mit jedem Schritt um 1 schwerer. Am Ausgang bleibt eines zurück. */
const ORTK=()=>({it:[T_("Ein eingewickeltes Ausrüstungsteil"),2],g:[T_("Ein Beutel Gold"),1],m:[T_("Ein schwarzes Kettenglied"),3],p:[T_("Ein Heiltrank"),1]});
const ortSum=()=>{const D=P.ort;D.n=Math.min(ORTM[8],D.c.reduce((a,x)=>a+x.w,0));return D.n};
function ortStep(){const D=P.ort;D.i++;D.o=null;if(D.i<4){for(const x of D.c)x.w++;if(ortSum()>=ORTM[8]){D.w=1;return ortWake()}}ortGo()}
function ortLast(){const D=P.ort,K=ORTK();if(!D.o)D.o=mix(['it','it','g','m','p']).slice(0,2);ortSum();
 room(ortBar()+T_("Zwei Nischen. Mit dem nächsten Schritt wird alles, was du trägst, um eins schwerer. Bei {0} gibt der Boden nach.",ORTM[8])+(D.c.length?'<br><span class="small dim">'+T_("Du trägst: {0}",D.c.map(x=>K[x.k][0]+' ('+x.w+')').join(', '))+'</span>':''),()=>[
 ...D.o.map((k,j)=>({l:K[k][0],sub:T_("Mitnehmen · Gewicht {0}",K[k][1]),dis:D.n+K[k][1]>=ORTM[8],fn:()=>{D.c.push({k,w:K[k][1]});D.o.splice(j,1);ortGo()}})),
 ...(D.c.length?[{l:T_("Das Schwerste ablegen"),sub:(x=>K[x.k][0]+' ('+x.w+')')(D.c.reduce((a,x)=>x.w>a.w?x:a)),fn:()=>{const x=D.c.reduce((a,x)=>x.w>a.w?x:a);D.c.splice(D.c.indexOf(x),1);ortGo()}}]:[]),
 {l:T_("Weiter"),sub:D.c.length?T_("Danach trägst du {0} von {1}",D.n+(D.i<3?D.c.length:0),ORTM[8]):T_("Du trägst nichts"),cls:D.i<3&&D.n+D.c.length>=ORTM[8]?'danger':'',fn:ortStep}],'ort')}
function ortLeave(){const D=P.ort,K=ORTK();room(T_("Vor der Tür ist eine letzte Nische, und sie ist leer. Die Tür bleibt zu, bis etwas darin liegt."),()=>D.c.map((x,j)=>({l:K[x.k][0],sub:T_("Zurücklassen"),fn:()=>{D.c.splice(j,1);D.fr=1;for(const y of D.c){if(y.k==='it')D.it.push(ortItem());else if(y.k==='g')D.g+=goldAmt(3);else if(y.k==='m')D.m++;else D.p=(D.p||0)+1}D.c=[];ortGo()}})),'ort')}
/* Ursprung: Zahlenreihen fortsetzen. Drei Arten, jede Runde eine andere: wachsende Schritte, hin und her, jede Fünfte verschwiegen. */
function ortRow(k){const a=ri(2,9);let z=[];if(k===0){let v=a,d=ri(1,3);for(let i=0;i<6;i++){z.push(v);v+=d++}}else if(k===1){const u=ri(4,7),d=ri(1,3);let v=a;for(let i=0;i<6;i++){z.push(v);v+=i%2?-d:u}}else{const m=ri(1,3)*5+1;for(let v=m;z.length<9;v++)if(v%5)z.push(v)}
 const r=z.pop();const o=[r];for(const x of mix([r-2,r-1,r+1,r+2,r+3]))if(o.length<4&&x>0)o.push(x);return{z,r,o:o.sort((x,y)=>x-y)}}
function ortZahl(){const D=P.ort;if(!D.k)D.k=mix([0,1,2]);if(!D.q)D.q=ortRow(D.k[D.i]);const Q=D.q;
 room(ortBar()+T_("Die Dunkelheit zählt:")+`<br><b>${Q.z.join(' … ')} …</b>`,()=>Q.o.map(x=>({l:String(x),fn:()=>{D.q=null;if(x===Q.r){D.i++;if(D.i===2)D.g+=goldAmt(4);else D.it.push(ortItem());log(T_("Du sagst die Zahl. Etwas legt dir die Antwort vor die Füße."),'good');return ortGo()}log(T_("Stille. Dann fängt es von vorn an, mit einer anderen Reihe."),'bad');ortUp(1)||ortGo()}})),'ort')}
/* Etwas, das viel zu stark ist (Stille und Orte): kein Torwächter, kaum zu schlagen */
function riesig(nm,img,o){startCombat('elite',{noAdapt:1,pure:1});Object.assign(E,{name:nm,base:nm,weak:null,wpn:null,mechs:['freeze','heavy','warcry','heavy'],mechEvery:2,mi:0,heavyEvery:0,evade:0,vox:['brut',.5],sImm:99,imgK:img},o);
 E.maxHp=E.hp=Math.max(Math.round(E.maxHp*12),500*P.floor,Math.round(bossFloorHp()*25/3.5));E.atk=Math.max(Math.round(E.atk*2.5),7*P.floor+30,Math.round(maxHp()*.5));E.def+=12;E.regen=.02;E.gm*=8;E.ess*=8;E.xp*=5;
 const f=logs.findIndex(l=>/stellt sich dir in den Weg|blocks your way/.test(l.t));if(f>=0&&f<4)logs.splice(f,1);
 if(P.rl)for(let j=P.rl.length-1;j>=0;j--)if(P.rl[j].startsWith('>> Kampf')){P.rl[j]=`>> Kampf (elite) gegen ${nm}: LP ${E.maxHp}, Angriff ${E.atk}, Vert. ${E.def} · deine LP ${P.hp}/${maxHp()}`;break}}
/* ---------- Die Waage: unter Etage 50 handelt niemand mehr, die Ware ist umsonst und wird angeschrieben ---------- */
/* P.wg = Schulden 0–WGM, gelten für den ganzen Abstieg. P.wgS={f, its Ware, got, sup, fall}. Schlägt die Schale auf, kommt der Hausierer und treibt ein. */
const WGM=10,wgW=it=>1+Math.max(1,it.r||0);
const wgGold=()=>Math.round((30+P.floor*4)*rm('price',1));
const wgBest=()=>['weapon','armor','helm','gloves','jewel'].map(k=>[k,P[k]]).filter(([,b])=>b&&!b.soul&&!b.curse).concat(P.bag.filter(b=>!b.soul).map(b=>[null,b])).sort((a,b)=>(b[1].r-a[1].r)||(iValue(b[1])-iValue(a[1]))||((b[1].atk||0)+(b[1].def||0)+(b[1].hp||0)-(a[1].atk||0)-(a[1].def||0)-(a[1].hp||0)))[0]||null;
const wgBar=()=>oBar(T_("Schulden"),P.wg||0,WGM);
function wgTake(n,f){f();P.wg=Math.min(WGM,(P.wg||0)+n);if(P.wg>=WGM){P.wgS.fall=1;return wgFall()}roomWaage()}
function wgPay(n){P.wg=Math.max(0,(P.wg||0)-n);roomWaage()}
function roomWaage(){const f=P.floor,oT=S.roomKey==='haendler'&&S.room&&S.room.tab;if(!P.wgS||P.wgS.f!==f){if(P.wg>0)P.wg=Math.min(WGM-1,P.wg+1);P.wgS={f,its:shopGen(f).slice(0,4),got:[],sup:{},old:P.wg>0}}
 const W=P.wgS;if(W.fall)return wgFall();const D=P.wg||0,gp=wgGold(),full=P.bag.length>=BAG,gl=(P.mats||{}).glied||0,blA=(P.blessA||[]).includes(areaOf(f).name),cur=['weapon','armor','helm','gloves','jewel'].filter(k=>P[k]&&P[k].curse);
 const wt_=n=>T_("Schulden +{0}",n)+(D+n>=WGM?' · <span class="bad">'+T_("dann schlägt sie auf")+'</span>':'');
 const sup=(k,l,n,dis,why,fn)=>({tab:'v',l,sub:W.sup[k]?T_("Schon genommen"):dis?why:wt_(n),dis:!!W.sup[k]||dis,fn:()=>wgTake(n,()=>{W.sup[k]=1;fn()})});
 room(wgBar()+(W.old?T_("Dieselbe Waage. Sie hängt schon schief, als du kommst, und ein wenig tiefer als beim letzten Mal."):T_("An einer schwarzen Kette hängt eine Waage, so groß wie ein Karren. Auf der einen Schale liegt Ware, die andere ist leer. Niemand passt auf.")),()=>[
 ...W.its.flatMap((x,i)=>{const id=i+'@'+f,op=S.shopO===id,hd=`<span class="irw"><span style="color:${RAR[x.r].c}">${esc(x.name)}</span>${vdB(x)}</span>`;if(W.got.includes(i))return[{tab:'g',head:`<span style="color:${RAR[x.r].c}">${esc(x.name)}</span> · ${T_("genommen")}`}];const n=wgW(x),r={tab:'g',l:hd,sub:`${rarN(x)} ${slotN(x)} · ${wt_(n)}`,cls:'row1 exp'+(op?' open':''),fn:()=>{S.shopO=op?null:id;roomWaage()}};if(!op)return[r];const cu=P[SK[x.slot]];
  return[Object.assign(r,{head:' '}),{tab:'g',card:cmpCard(x)},{tab:'g',l:T_("Nehmen und anlegen"),sub:cu&&cu.curse?T_("Dein verfluchtes Teil lässt sich nicht ablegen"):wt_(n),dis:!!(cu&&cu.curse),fn:()=>wgTake(n,()=>{W.got.push(i);equip(x)})},{tab:'g',l:T_("Nehmen und einpacken"),sub:full?T_("Rucksack voll"):wt_(n),dis:full,fn:()=>wgTake(n,()=>{W.got.push(i);P.bag.push(x)})}]}),
 {tab:'v',head:T_("Auf der Schale")},
 sup('pot',T_("Heiltrank"),1,P.potions>=potMax(),T_("Deine Tasche ist voll"),()=>gainPot()),
 sup('fire',T_("Zunder"),1,P.kindling>=3,T_("Du trägst schon 3, mehr passt nicht"),()=>P.kindling++),
 sup('glied',T_("Kettenglied"),3,false,'',()=>addMat('glied',1)),
 {tab:'v',head:T_("Dich selbst daraufstellen")},
 sup('heal',T_("Dich heilen lassen"),2,P.hp>=maxHp(),T_("Du bist unverletzt"),()=>{heal(maxHp());log(T_("Die Schale trägt dich. Als du heruntersteigst, tut nichts mehr weh."),'good')}),
 sup('bless',T_("Dich wiegen lassen"),2,blA,T_("In diesem Gebiet warst du schon darauf"),()=>{const v=Math.round(15+f*1.2);P.blessA=(P.blessA||[]).concat(areaOf(f).name);P.bonus.hp+=v;P.hp+=v;log(T_("Sie findet dich schwerer, als du dachtest. +{0} max. LP",v),'good')}),
 ...(cur.length?[sup('curse',T_("Den Fluch abwiegen lassen"),2,false,'',()=>{for(const k of cur){P[k].curse=null;P[k].name=P[k].name.replace(' (verflucht)','')}log(T_("Der Fluch bleibt auf der Schale liegen."),'good')})]:[]),
 ...(gl>0?[{tab:'v',head:T_("Kettenglied einarbeiten · du hast {0}",gl)}]:[]),
 ...(gl>0?Object.entries(SK).filter(([,k])=>P[k]).map(([,k])=>{const b=P[k],n=b.gl||0;return{tab:'v',l:T_("⛓ In {0} einarbeiten",esc(b.name)),sub:n>=glMax(b)?T_("Mehr Glieder hält das Teil nicht"):T_("+15 % auf alle Werte · {0}/{1}",n,glMax(b)),dis:n>=glMax(b),fn:()=>{P.mats.glied--;gliedUp(b);log(T_("Du legst Glied und Teil auf die Schale. Als du sie herunternimmst, sind sie eins."),'good');roomWaage()}}}):[]),
 {tab:'s',l:T_("Gold in die leere Schale legen"),sub:`<span class="c-gold">${gp} Gold</span> · ${T_("Schulden −1")}`,dis:P.gold<gp||D<1,fn:()=>{P.gold-=gp;wgPay(1)}},
 ...(D>1&&P.gold>=gp*2?[{tab:'s',l:T_("Mehr Gold dazulegen"),sub:(n=>`<span class="c-gold">${gp*n} Gold</span> · ${T_("Schulden −{0}",n)}`)(Math.min(D,Math.floor(P.gold/gp))),fn:()=>{const n=Math.min(D,Math.floor(P.gold/gp));P.gold-=gp*n;wgPay(n)}}]:[]),
 {tab:'s',head:P.bag.some(b=>!b.soul&&!b.lock)?T_("Aus dem Rucksack"):T_("Nichts zum Dagegenlegen im Rucksack")},
 ...P.bag.flatMap((b,i)=>{if(b.soul||b.lock)return[];const n=b.r>=3?2:1;return[{tab:'s',l:`<span class="irw"><span style="color:${RAR[b.r].c}">${esc(b.name)}</span>${vdB(b)}</span>`,sub:`${rarN(b)} ${slotN(b)} · ${T_("Schulden −{0}",n)}`,cls:'row1',dis:D<1,fn:()=>{P.bag.splice(i,1);wgPay(n)}}]}),
 {l:T_("Weitergehen"),fn:()=>{if((P.wg||0)>=7)log(T_("Hinter dir knarrt die Kette. Weit unten klingelt ein Glöckchen, einmal."),'warn');next()}}],'haendler');
 S.room.tab=oT||'g';S.room.tabs=()=>[['g',T_("Ware ({0})",W.its.length-W.got.length)],['v',T_("Vorräte")],['s',T_("Begleichen")]];S.room.gold=1}
/* Die Schale schlägt auf: zahlen, das beste Teil hergeben oder kämpfen */
function wgFall(){const all=wgGold()*WGM,B=wgBest();room(wgBar()+T_("Die Schale schlägt auf den Boden, und der ganze Gang hört es. Im Dunkeln knarren Räder. Ein Karren ohne Zugtier hält vor dir, und unter der Hutkrempe ist kein Gesicht. „So viel“, flüstert der Hausierer. „Und nie gefragt, wem es gehört.“"),()=>[
 {l:T_("Alles bezahlen"),sub:P.gold<all?T_("{0} Gold · du hast nur {1}",all,P.gold):`<span class="c-gold">${all} Gold</span>`,dis:P.gold<all,fn:()=>{P.gold-=all;wgClear(T_("Er zählt nach, zweimal. Dann hebt sich die Schale."))}},
 {l:T_("Ihn nehmen lassen, was er will"),sub:B?T_("Er nimmt dein bestes Teil: {0}",esc(B[1].name)):T_("Du hast nichts, was er will"),dis:!B,fn:()=>{if(B[0])P[B[0]]=null;else P.bag.splice(P.bag.indexOf(B[1]),1);if(P.hp>maxHp())P.hp=maxHp();wgClear(T_("Er legt {0} auf seinen Karren, ganz vorsichtig. „Beglichen.“",B[1].name))}},
 {l:T_("Kämpfen"),cls:'danger',sub:T_("Unglaublich stark · wer ihn schlägt, ist schuldenfrei"),fn:()=>schemenFight()}],'haendler')}
function wgClear(t){P.wg=0;P.wgS.fall=0;log(t,'warn');next()}
/* Flucht vor dem Eintreiber: Die Schulden bleiben fast ganz (Aufruf in goDoors) */
function wgFlee(){if(P&&P.wgS&&P.wgS.fall){P.wgS.fall=0;P.wg=WGM-2;log(T_("Du hörst den Karren noch lange hinter dir. Die Schulden hat er nicht vergessen."),'warn')}}
