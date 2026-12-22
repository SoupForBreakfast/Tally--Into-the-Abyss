/* ---------- Die Stille: ein Abschnitt der Frostgruft, in dem nur zählt, wie laut du bist ---------- */
/* P.still={l Lärm 0–5, i Raum 0–2, z Reihenfolge der Räume, it Beute, g Gold, w wach}. Die Beute liegt bis zum Ausgang in P.still und geht verloren, wenn du vor dem fliehst, was aufwacht. */
const STM=5;
const STL=()=>[
{t:T_("Eine Kiste, halb im Eis. Der Deckel ist festgefroren. Unter dir atmet etwas, langsam und gleichmäßig."),o:[
 {l:T_("Den Deckel aufbrechen"),n:2,b:'it',m:T_("Der Deckel splittert. Du zuckst mehr zusammen als er.")},
 {l:T_("Das Eis mit der Hand auftauen"),n:0,h:8,b:'it',m:T_("Es dauert. Als der Deckel nachgibt, spürst du deine Finger nicht mehr.")},
 {l:T_("Weiterschleichen"),n:0,m:T_("Du lässt die Kiste, wo sie ist.")}]},
{t:T_("Vor dir hängen Glöckchen an einer Schnur, quer über den Gang, vom Reif weiß. Jemand hatte hier Angst, dass etwas herauskommt."),o:[
 {l:T_("Drunter durchkriechen"),n:0,h:6,m:T_("Du kriechst auf dem Bauch durch den Schnee. Kein Glöckchen rührt sich.")},
 {l:T_("Schnell drübersteigen"),n:1,m:T_("Eins klingelt doch. Ganz kurz.")},
 {l:T_("Die Schnur mitnehmen, sie ist aus Silber"),n:2,b:'g',m:T_("Du hältst alle Glöckchen fest. Fast alle.")}]},
{t:T_("Ein Ankerträger lehnt an der Wand, vom Eis überzogen, einen Finger vor den Lippen. An seinem Gürtel hängt ein Beutel."),o:[
 {l:T_("Den Beutel abreißen"),n:2,b:'g',m:T_("Der Riemen reißt, und mit ihm ein Stück Eis. Es fällt sehr lange.")},
 {l:T_("Den Knoten lösen, ohne Handschuhe"),n:0,h:7,b:'g',m:T_("Der Knoten geht auf. Du nickst ihm zu und fühlst dich seltsam dabei.")},
 {l:T_("Dich an den Rat halten und weiter"),n:0,m:T_("Du legst auch einen Finger vor die Lippen und gehst vorbei.")}]},
{t:T_("Der Gang ist voller Eisnadeln, dünn wie Glas. Es gibt keinen Weg daran vorbei, nur hindurch."),o:[
 {l:T_("Losrennen"),n:2,m:T_("Es klingt, als würdest du durch ein Fenster laufen. Durch viele.")},
 {l:T_("Schritt für Schritt"),n:1,m:T_("Eine Nadel bricht. Du wartest. Das Atmen geht weiter.")},
 {l:T_("Sie mit den Händen abdecken"),n:0,h:9,m:T_("Sie brechen leise in deinen Händen. Das Blut tropft in den Schnee, und das hört man nicht.")}]},
{t:T_("In einer Nische steckt eine Waffe im Eis, bis zum Griff. Die Wand darum knackt schon, wenn du nur hinsiehst."),o:[
 {l:T_("Mit einem Ruck herausziehen"),n:3,b:'it',m:T_("Der Knall läuft durch die ganze Gruft und kommt zurück.")},
 {l:T_("Den Griff anhauchen und warten"),n:0,h:10,b:'it',m:T_("Du hauchst, bis dir schwindlig wird. Dann gleitet sie heraus.")},
 {l:T_("Stecken lassen"),n:0,m:T_("Die Wand knackt trotzdem noch einmal. Aus Prinzip.")}]}];
const stBar=n=>`<div class="lrm"><span>${T_("Lärm")}</span>${[1,2,3,4,5].map(i=>`<i class="${i<=n?(n>=STM-1?'hot':'on'):''}" style="height:${4+i*3}px"></i>`).join('')}</div>`;
const stHp=p=>Math.max(1,Math.round(maxHp()*p/100));
const stOk=()=>P.floor>=31&&P.floor<=39&&!P.tut&&!P.probe&&!P.koop&&!P.stX;
function stillEv(){if(!stOk()||R()>=.35)return false;P.stX=1;P.still=null;roomStill();return true}
function roomStill(){const D=P.still;if(D&&D.w)return stillWake();if(D)return stillRoom();
 room(T_("Der Gang wird schmal. Das Eis trägt jedes Geräusch weiter, als dir lieb ist. An der Wand steht: „Sei nicht zu laut.“ Darunter hat jemand ergänzt: „Ernsthaft.“"),()=>[
 {l:T_("Leise hinein"),sub:T_("Drei Räume. Hier zählt nur, wie laut du bist."),fn:()=>{P.still={l:1,i:0,z:mix([0,1,2,3,4]).slice(0,3),it:[],g:0,w:0};stillRoom()}},
 {l:T_("Den Umweg nehmen"),sub:T_("Der normale Weg, ohne Folgen"),fn:next}],'still')}
function stillRoom(){const D=P.still;if(D.i>=3)return stillOut();const Q=STL()[D.z[D.i]];
 const sub=o=>[o.b==='it'?T_("Beute"):o.b==='g'?T_("Gold"):'',T_("Lärm +{0}",o.n),o.h?`−${o.h} % ${T_("LP")}`:'',D.l+o.n>=STM?T_("zu laut"):''].filter(Boolean).join(' · ');
 room(stBar(D.l)+Q.t,()=>[...Q.o.map(o=>({l:o.l,sub:sub(o),dis:!!o.h&&P.hp<=stHp(o.h),fn:()=>{if(o.h)P.hp-=stHp(o.h);D.l=Math.min(STM,D.l+o.n);if(o.b==='it'){const it=genItem(3,R()<.35?3:2);it.src='dem stillen Gang';D.it.push(it)}if(o.b==='g')D.g+=goldAmt(3);log(o.m,o.n>1?'warn':'dim');if(D.l>=STM){D.w=1;return stillWake()}D.i++;stillRoom()}})),
 {l:T_("Stillstehen und warten"),sub:`${T_("Lärm −1")} · −5 % ${T_("LP")}`,dis:D.l<1||P.hp<=stHp(5),fn:()=>{P.hp-=stHp(5);D.l--;log(T_("Du wartest. Die Kälte kriecht dir in die Stiefel. Das Atmen unter dir wird wieder langsamer."),'dim');stillRoom()}}],'still')}
function stillOut(){const D=P.still,g=D.g+goldAmt(1.5);room(T_("Der Gang wird wieder breiter. Hinter dir atmet es weiter, als wärst du nie da gewesen."),()=>[{l:T_("Ausatmen"),fn:()=>{stillPay(g);next()}}],'still')}
/* Beute aus der Stille auszahlen (Ausgang oder Sieg) */
function stillPay(g){const D=P.still;if(!D)return;P.still=null;P.gold+=g;P.ess+=10;for(const it of D.it)S.queue.push({k:'loot',it});log(T_("Aus der Stille mitgenommen: +{0} Gold · +10 Seelensplitter",g),'goldt')}
function stillWake(){const k=hrimT();room(stBar(STM)+(k?T_("Das Atmen hört auf. Dann bricht das Eis unter dir, von einer Wand zur anderen, und schwarzes Wasser drückt herauf. Darin öffnet sich ein Auge, größer als du."):T_("Das Atmen hört auf. Einen Moment lang ist es wirklich still. Dann hebt sich unter dir der Boden, und was du für die Wand gehalten hast, öffnet ein Auge.")),()=>[
 {l:T_("Alles fallen lassen und rennen"),sub:T_("Die Beute aus der Stille ist weg · −15 % LP"),fn:()=>{P.hp=Math.max(1,P.hp-stHp(15));next()}},
 {l:T_("Kämpfen"),cls:'danger',sub:T_("Unglaublich stark · kaum zu schlagen"),fn:()=>stillFight(k)}],'still')}
function stillFight(k){startCombat('elite',{noAdapt:1,pure:1});const nm=k?KALDRA:'Der Schläfer unter dem Eis';Object.assign(E,{name:nm,base:nm,schlaf:k?2:1,weak:null,wpn:null,mechs:['freeze','heavy','warcry','heavy'],mechEvery:2,mi:0,heavyEvery:0,evade:0,vox:['brut',.5],sImm:99,imgK:(k||(meta.best||0)>=40)&&IMG[foeKey({name:k?KALDRA:AREAS[3].boss,base:k?KALDRA:AREAS[3].boss,type:'boss'})]?foeKey({name:k?KALDRA:AREAS[3].boss,base:k?KALDRA:AREAS[3].boss,type:'boss'}):aKey(P.floor)});
 E.maxHp=E.hp=Math.max(Math.round(E.maxHp*12),500*P.floor,Math.round(bossFloorHp()*25/3.5));E.atk=Math.max(Math.round(E.atk*2.5),7*P.floor+30,Math.round(maxHp()*.5));E.def+=12;E.regen=.02;E.gm*=8;E.ess*=8;E.xp*=5;
 const f=logs.findIndex(l=>/stellt sich dir in den Weg|blocks your way/.test(l.t));if(f>=0&&f<4)logs.splice(f,1);
 if(P.rl)for(let j=P.rl.length-1;j>=0;j--)if(P.rl[j].startsWith('>> Kampf')){P.rl[j]=`>> Kampf (elite) gegen ${nm}: LP ${E.maxHp}, Angriff ${E.atk}, Vert. ${E.def} · deine LP ${P.hp}/${maxHp()}`;break}
 log(T_("Es ist wach. Und es hat dich gehört."),'bad')}
/* Sieg: Es stirbt nicht, es zieht sich zurück. Auf Etage 40 wartet der Wächter deshalb wie gewohnt. */
function stillWin(e){log(e.schlaf===2?T_("Kaldra sinkt zurück ins schwarze Wasser, und das Eis schließt sich über ihr. Besiegt ist sie nicht. Sie hat nur genug von dir."):T_("Verletzt zieht es sich tiefer unter das Eis zurück. Besiegt ist es nicht. Aber heute steht es nicht noch einmal auf."),'good');
 if(P.still)stillPay(P.still.g);const own=meta.soulOwn||[];if(!own.includes('ewigeis')){const it=makeUnique('ewigeis',P.floor);it.soul=1;it.src='dem stillen Gang';meta.soulOwn=[...own,'ewigeis'];S.queue.unshift({k:'loot',it});sys(T_("Wo sein Atem die Wand traf, steckt Eis, das nicht taut. Es passt in deine Hand. Seelengebunden: Es kehrt nach jedem Abstieg in die Waffenkammer zurück."))}else addMat('m3',8);meta.stillK=(meta.stillK||0)+1;saveMeta()}
/* Wer flieht, egal wie, lässt die Beute zurück (Aufruf in goDoors) */
function stillEnd(){if(!P||!P.still)return;const w=P.still.w,n=P.still.it.length||P.still.g;P.still=null;if(w)log(n?T_("Die Beute aus der Stille liegt irgendwo hinter dir. Dort bleibt sie auch."):T_("Hinter dir wird es wieder still."),'dim')}
