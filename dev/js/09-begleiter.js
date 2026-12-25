/* Begleiter: meta.pet = {sel, own:[ids], bond:{id:n}, rest:{id:1}}, im Lauf P.pet = {id, lv, called, blk}.
   Namen stehen nur hier (PETS.n), leicht zu tauschen. Bilder der Fundszenen: IMG pt1 bis pt3, ohne Bild läuft die Szene trotzdem. */
const PETS={
 ratte:{n:'Krume',g:'Grubenratte',s:'◐',img:'pt1',d:'Findet Gold und manchmal einen Wurfgegenstand · lenkt Angriffe ab',
  fnd:(c)=>T_("In einer Mauernische sitzt eine Grubenratte, mager, ein Ohr halb ab. Sie hockt auf ein paar Brotkrümeln und sieht dich an, als würde sie dich zählen. Dann schiebt sie dir etwas zu: einen Knopf, und er stammt von deinem eigenen Mantel."),
  ok:()=>T_("Eine Krume hinlegen"),ok2:()=>T_("Sie nimmt sie und klettert dir auf die Schulter."),
  av:()=>P.floor>=3&&P.floor<=14&&(meta.runs||0)>=3},
 hund:{n:'Docht',g:'Streuner',s:'◑',img:'pt2',d:'Beißt bei jedem Angriff mit · fängt manchmal einen Schlag ab',
  fnd:()=>T_("Hinter einer eingestürzten Mauer liegt ein Hund, räudig, ein Hinterlauf steif. Er knurrt nicht. Er hebt nur den Kopf und lässt ihn wieder sinken. Neben ihm liegt ein abgenagter Knochen, der nicht von ihm ist."),
  ok:()=>T_("Ihm etwas von deinem Proviant hinlegen"),ok2:()=>T_("Er frisst, steht auf und humpelt hinter dir her."),
  av:()=>P.floor>=10&&P.floor<=30&&(meta.best||0)>=15},
 rabe:{n:'Tinte',g:'Rabe',s:'◒',img:'pt3',d:'Stürzt sich auf Gegner, der erste Schlag geht oft fehl',
  fnd:()=>T_("Auf einem Balken sitzt ein Rabe. Hier unten gibt es keine Raben. Er hat Tinte an den Federn, schwarz auf schwarz, und im Schnabel einen Ring, den er fallen lässt, als du näher kommst."),
  ok:()=>T_("Den Ring aufheben"),ok2:()=>T_("Der Rabe flattert auf deine Schulter, als gehörte sie ihm."),
  av:()=>P.floor>=22&&P.floor<=60&&(meta.best||0)>=30}
};
const PETLV=[0,4,10];
function petM(){meta.pet=meta.pet||{sel:'',own:[],bond:{},rest:{}};return meta.pet}
const petLvOf=id=>{const b=(petM().bond||{})[id]||0;return b>=PETLV[2]?3:b>=PETLV[1]?2:1};
const petOwn=id=>petM().own.includes(id);
function petAvail(id){return !!P&&!P.tut&&!P.probe&&!P.daily&&!P.weekly&&!P.duel&&!P.rush&&!petOwn(id)&&PETS[id].av()}
function petFound(id){const p=PETS[id];room(p.fnd()+'',()=>[{l:p.ok(),sub:T_("{0} geht mit dir. Im Lager wählst du, wer dich begleitet.",p.n),cls:'rar2',fn:()=>{const m=petM();m.own.push(id);if(!m.sel)m.sel=id;saveMeta();log(p.ok2(),'good');sys(T_("Neuer Begleiter: {0}, {1}.",p.n,p.g));try{if(P.rl)P.rl.push(TD_("## Begleiter gefunden: {0}",p.n))}catch(x){}if(!P.pet&&m.sel===id&&!m.rest[id]){P.pet={id,lv:petLvOf(id),called:0,blk:0}}next()}},{l:T_("Weitergehen"),fn:next}])}
/* Fundszenen als Ereignisse (Bedingung = erscheint nur, solange der Begleiter noch fehlt) */
for(const id of Object.keys(PETS))addEv(()=>petAvail(id),()=>petFound(id),PETS[id].img);
function petStart(){if(P.tut||P.probe)return;const m=petM(),id=m.sel;if(!id||!petOwn(id))return;if(m.rest[id]){delete m.rest[id];saveMeta();log(T_("{0} ruht sich diesmal aus.",PETS[id].n),'dim');return}P.pet={id,lv:petLvOf(id),called:0,blk:0};log(T_("{0} ({1}) geht mit dir hinab.",PETS[id].n,PETS[id].g),'dim');try{if(P.rl)P.rl.push(TD_("## Begleiter: {0}, Stufe {1}",PETS[id].n,P.pet.lv))}catch(x){}}
function petEnd(retreat){if(!P||!P.pet||P.tut)return;const m=petM(),id=P.pet.id,l0=petLvOf(id);m.bond[id]=(m.bond[id]||0)+(retreat?2:1);if(!retreat&&R()<.25){m.rest[id]=1;P.petMsg=T_("{0} ist unten liegen geblieben und braucht den nächsten Abstieg zum Erholen.",PETS[id].n)}else if(petLvOf(id)>l0)P.petMsg=T_("{0} ist gewachsen: Stufe {1}.",PETS[id].n,petLvOf(id));saveMeta()}
function petFight(){const q=P.pet;if(!q)return;q.called=0;q.blk=0;if(q.id==='rabe'&&E){const bs=E.type==='boss';if(!bs||q.lv>=3||(q.lv>=2&&R()<.5)){E.blindN=Math.max(E.blindN||0,1);log(T_("{0} stürzt dem Gegner ins Gesicht. Sein erster Schlag geht ins Leere.",PETS.rabe.n),'good')}}}
function petBite(){const q=P.pet;if(!q||q.id!=='hund'||!E||E.hp<=0)return;const d=Math.max(1,Math.round(atk()*(.06+.03*q.lv)));E.hp-=d;log(T_("{0} beißt zu. {1} Schaden.",PETS.hund.n,d),'dim')}
function petBlock(){const q=P.pet;if(!q||q.id!=='hund'||q.blk||R()>=.2+.1*q.lv)return false;q.blk=1;log(T_("{0} wirft sich dazwischen und fängt den Schlag.",PETS.hund.n),'good');return true}
function petWin(e){const q=P.pet;if(!q||q.id!=='ratte'||e.type==='boss')return;const g=Math.max(1,goldAmt(.25*(1+.5*q.lv)));P.gold+=g;log(T_("{0} schleppt {1} Gold heran.",PETS.ratte.n,g),'goldt');if(R()<.06+.04*q.lv)thrGain()}
function petCallOpt(e){const q=P.pet;if(!q||q.called||!e||e.stun)return null;const p=PETS[q.id];if(q.id==='ratte')return e.type==='boss'||e.kam?null:{id:'pet',l:T_("{0} rufen",p.n),sub:T_("Einmal pro Kampf · der nächste Angriff geht ins Leere")};if(q.id==='hund')return{id:'pet',l:T_("{0} rufen",p.n),sub:T_("Einmal pro Kampf · ein kräftiger Biss")};return null}
function petCall(e){const q=P.pet;if(!q)return;q.called=1;const p=PETS[q.id];if(q.id==='ratte'){e.blindN=Math.max(e.blindN||0,1);log(T_("{0} huscht dem Gegner zwischen die Beine. Sein nächster Schlag geht ins Leere.",p.n),'good')}else if(q.id==='hund'){const d=Math.max(1,Math.round(atk()*(.3+.12*q.lv)));e.hp-=d;log(T_("{0} springt vor und beißt zu. {1} Schaden.",p.n,d),'crit')}}
/* Lager: Reiter „Begleiter“ unter Rüsten */
function petScreen(){const m=petM();let g=group(T_("Wer geht mit hinab?"));
 for(const id of Object.keys(PETS)){if(!m.own.includes(id))continue;const p=PETS[id],lv=petLvOf(id),b=m.bond[id]||0,nx=lv<3?PETLV[lv]:0,on=m.sel===id,rs=m.rest[id];
  btn(g,`${p.s} ${nmAll(p.n)}${on?' ✓':''} <span class="small dim">· ${nmAll(p.g)}</span>`,()=>{m.sel=on?'':id;saveMeta()},{sub:`${T_("Stufe {0}",lv)} · ${nmAll(p.d)}<br>${rs?T_("Ruht sich im nächsten Abstieg aus"):nx?T_("Bindung {0}/{1}",b,nx):T_("Bindung voll")}`,cls:on?'on':'',delay:40})}
 const rest=Object.keys(PETS).filter(id=>!m.own.includes(id)).length;if(rest)btn(g,T_("Draußen läuft noch mehr herum"),()=>{},{dis:true,sub:T_("Wer dir begegnet, entscheidet der Abgrund. Sie tauchen unterwegs auf.")});
 btn(g,T_("Ohne Begleiter"),()=>{m.sel='';saveMeta()},{cls:'info'+(!m.sel?' on':''),sub:T_("Ein Begleiter pro Abstieg. Er wächst mit jedem Abstieg, vor allem mit dem lebend beendeten. Bleibt er unten liegen, ruht er den nächsten Abstieg aus."),delay:40})}
