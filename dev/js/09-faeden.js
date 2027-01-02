/* Offene Fäden (25.12.): Wächter erkennen dich wieder, Begleiter-Szenen, Vargas Sätze nach Etage 50 und nach dem Ausgang, sieben Becher.
   Merker in meta: bKill (Wächter hat dich getötet), petS (gesehene Begleiter-Szenen), vE (Frage nach dem Grund gestellt), becher, gbY, kHint. */

/* 1 · Wiedersehen mit dem Mörder. Merker setzt endRun, startCombat holt die Zeile einmal. */
function wiedLine(e){const n=String(e.base||e.name||'');
 if(/^Brakk/.test(n))return T_("Er sieht erst dich an, dann die Wand. Dort ist ein Strich mehr als beim letzten Mal.");
 if(/Krag/.test(n))return T_("Er zählt etwas an den Fingern ab. Er kommt auf dein Gold vom letzten Mal.");
 if(/^Morvane/.test(n))return T_("Eins der Gräber ist frisch. Die Blume darauf auch. Es ist deins.");
 if(/Knochenkönig/.test(n))return T_("Er nickt, als wärst du pünktlich.");
 if(/Aschenbrut/.test(n))return T_("In der Asche ist noch dein Umriss zu sehen.");
 if(/^Ignaroth/.test(n))return T_("Er schiebt dein altes Eisen in die Glut. Viel war es nicht.");
 if(/^Skadi, /.test(n))return T_("Vor ihr ist noch Platz im Eis. Etwa deine Größe.");
 if(/ und /.test(n))return T_("Sie kennen dich noch.");
 if(/^Das /.test(n))return T_("Es kennt dich noch.");
 if(/^(Die |Grinna|Ossa|Kaldra|Ysolde|Skadi|Morvane)/.test(n))return T_("Sie kennt dich noch.");
 return T_("Er kennt dich noch.")}
/* Merker setzen: Tod an einem Wächter (nicht Tutorial, Probelauf, Tages- und Wochenriss, Kammern) */
function wiedMark(retreat){try{if(retreat||!P||!E||E.type!=='boss'||E.kam||P.tut||P.probe||P.daily||P.weekly)return;const k=E.base||E.name;(meta.bKill=meta.bKill||{})[k]=1}catch(x){}}
/* Beim Kampfbeginn: Zeile holen, Merker löschen (einmal je Niederlage) */
function wiedTake(e,k){try{const b=meta.bKill;if(!b||!b[k]||P.probe||P.daily||P.weekly||e.kam)return;delete b[k];saveMeta();e.tcM=wiedLine(e);log(e.tcM,'bad')}catch(x){}}

/* 3 · Varga nach Etage 50 und nach dem Ausgang */
function vargaEnde(){
 if(!meta.vE){meta.vE=1;saveMeta();return '„Du warst am Grund. Und du bist trotzdem zurückgekommen. Was hast du da unten gesehen?“'}
 const L=[T_("„Die Neuen fragen mich, ob es stimmt. Ich sag, sie sollen dich fragen. Das traut sich keiner.“"),T_("„Tiefer geht immer. Das ist ja das Problem.“"),T_("„Früher hatte ich Angst, du kommst nicht zurück. Jetzt kommst du zurück und willst gleich wieder runter.“"),T_("„Iss was. Der Grund macht auch nicht satt.“"),T_("„Brenn hat gefragt, wie es da unten aussieht. Ich hab gesagt, dunkel. Er hat es aufgeschrieben.“")];
 if(!(meta.gwin||[]).includes(90))L.push(T_("„Ich schlaf nicht, das weißt du. Aber ich sitz jetzt bequemer.“"));
 if((meta.lore||[]).includes('epilog'))L.push(T_("„Die Narbe zieht nicht mehr. Ich fass trotzdem jeden Morgen hin.“"),T_("„Du warst draußen. Und dann kommst du hierher zurück, freiwillig. Ich frag nicht.“"),T_("„Brenn hat den Kreis geübt, drei Seiten voll. Sag ihm nicht, dass ich es gesehen hab.“"),T_("„Haken, kein Strich. Kreis geht auch.“"));
 return pick(L)}
/* Lagerzeilen: nach dem Epilog fallen zwei weg (Narbe zieht, Neue schlafen schlecht), zwei kommen dazu. Listen bleiben unverändert (Englisch zählt Stellen). */
function hubPick(L){if(!(meta.lore||[]).includes('epilog'))return pick(L);let l=L.filter((x,i)=>!((L===HUBW||L===HUBL)&&i===2));if(L===HUBL)l=l.concat([T_("Die Neuen fragen nicht mehr, wie tief es geht. Sie fragen, wo es rausgeht."),T_("Vor dem Stein ist ein Platz frei. Früher hat dort immer einer gesessen und gehorcht.")]);return pick(l)}

/* 2 · Begleiter-Szenen (Stufe 2 und 3), 4 · sieben Becher */
const PETSC={
 ratte_2:[T_("Unter deinem Schlafplatz hat Krume ein Nest gebaut. Darin liegen Knöpfe. Alle von demselben Mantel.")],
 ratte_3:[T_("Brenn zählt die Knöpfe. Dann zählt er die Striche hinter deinem Namen. „Stimmt“, sagt er und legt sie zurück.")],
 hund_2:[T_("Torvik hört auf zu schnitzen, als Docht vorbeihumpelt. „So einer lief damals bei uns mit. Immer dicht an der Laterne.“ Er rechnet kurz. „Das ist zwanzig Jahre her. Kann nicht sein.“")],
 hund_3:[T_("Nachts liegt Docht bei Torvik. Neben ihm der Knochen. „Ich hab ihn gefragt, von wem der ist“, sagt Torvik. „Er hat ihn mir gegeben. Mehr wollte ich nicht wissen.“")],
 rabe_2:[T_("Auf Brenns Buch sitzt der Rabe. Brenn wischt über die Federn und sieht seinen Daumen an. „Das ist nicht meine Tinte. Meine ist braun.“")],
 rabe_3:[T_("Du hältst den Ring ans Feuer. Innen steht ein Name: Ina. Brenn nimmt ihn, zieht den Mantel an und geht in die Stadt.")]};
for(const k in PETSC)STORIES['pt_'+k]={p:()=>PETSC[k],end:()=>[{l:T_("Ins Lager"),fn:()=>{(meta.petS=meta.petS||{})[k]=1;saveMeta();S.screen='hub'}}]};
/* Nächste fällige Szene: Stufe 2 vor 3, Docht wartet auf Torvik, Tintes Ring auf Brenns Szene zu Krags Brief (gb_10). Wer schon Stufe 2 oder 3 hat, bekommt sie nachgeliefert. */
function petSceneNext(){if(!meta.tut||!meta.pet||!scOK()||localStorage.getItem(RUNSAVE))return null;const d=meta.petS=meta.petS||{};
 const gate={hund:()=>!!meta.torvik,rabe:()=>true};
 for(const id of Object.keys(PETS)){if(!petOwn(id))continue;for(const lv of [2,3]){const k=id+'_'+lv;if(d[k])continue;if(petLvOf(id)<lv||(gate[id]&&!gate[id]()))break;if(k==='rabe_3'&&(!(meta.gwin||[]).includes(10)||(meta.gbPend||[]).includes(10)))break;return k}}return null}
function petScenePlay(k){scMark();storyPages('pt_'+k)}
STORIES.becher={p:()=>[T_("Am Feuer stehen sieben Becher. Es ist nicht der Tag dafür. Varga geht mit dem Kessel herum. „Morvane. Skadi. Orm. Ysolde. Kaelen. Edrik.“ Bei jedem Namen schenkt sie ein."),T_("„Bisher hab ich sie leer hingestellt“, sagt sie. „Ich wusste ja nicht, wo sie sind.“ Den siebten schiebt sie dir hin. „Meiner. Ich mag gar keinen Tee.“\nBrenn setzt sich dazu. Er hat seinen eigenen mitgebracht.")],end:()=>[{l:T_("Ins Lager"),fn:()=>{meta.becher=1;saveMeta();S.screen='hub'}}]};
function becherOk(){if(meta.becher||!meta.tut||!scOK()||localStorage.getItem(RUNSAVE))return false;const w=meta.gwin||[];if(![15,35,60,70].every(f=>w.includes(f))||(meta.vq||0)<4||!(meta.lore||[]).includes('pruefer'))return false;return ![15,35,60,70].some(f=>(meta.gbPend||[]).includes(f))}

/* Zeile aus einer Liste, die zum Stand passt (ok nach Stelle) und nicht dieselbe wie zuletzt ist */
function pickN(k,L,ok){const m=meta.lastL=meta.lastL||{},a=L.map((x,i)=>i).filter(i=>ok(i)),b=a.filter(i=>i!==m[k]),i=pick(b.length?b:a);m[k]=i;return L[i]}
/* Der Brief an Brenn (Fund n4) kommt an. Mit der Seite aus Brenns Buch (n10) ein anderer Schluss */
STORIES.brief4={p:()=>[T_("Du legst Brenn den Brief hin. Er liest ihn im Stehen. „Alter Sturkopf“, sagt er. „Selber.“"),T_("Er blättert zurück, bis zu einem ausgefransten Rand. Dort fehlt eine Seite. „Den Haken hatte ich längst gemacht. Jeden Abend noch mal drüber, damit er nicht verblasst. Eines Morgens war die Seite weg.“"),(meta.lore||[]).includes('n10')?T_("Du legst die Seite daneben, die du unten gefunden hast. Brenn streicht sie glatt und schiebt sie an ihren Platz. Dann zieht er den Haken noch einmal nach, ganz leicht."):T_("Er legt den Brief an die Stelle, wo die Seite war, und klappt das Buch zu. „So lange geht es so.“")],end:()=>[{l:T_("Ins Lager"),fn:()=>{meta.n4B=1;saveMeta();S.screen='hub'}}]};
