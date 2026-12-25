/* ---------- Raunächte: 22. Dezember bis 12. Januar, jedes Jahr, nach der Uhr des Geräts ---------- */
/* meta.rn={y Winter, n Lichter, d letzter Tag mit Gast, g Besuche je Gast, z Schlussszene gesehen}. P.rnS = Abstieg begann in den Raunächten (darf nach Mitternacht am 6. noch zu Ende leuchten), P.rnC Lichter in diesem Abstieg, P.rnF Etage des letzten.
   Bezahlt wird sofort beim 4., 8. und 12. Licht, danach bleibt also nichts offen. Bilder: rn0–rn4 (Gäste), rn5 (letzte Nacht), rn6 (Licht); ohne IMG-Eintrag zeigt die Szene das Lager. */
const RNZ=12,RNMAX=3;
function rnDay(){const d=new Date(),m=d.getMonth(),t=d.getDate();return m===11&&t>=22?t-22:m===0&&t<=12?t+9:-1}
const rnOn=()=>rnDay()>=0;
function rnYear(){const d=new Date();return d.getMonth()===0?d.getFullYear()-1:d.getFullYear()}
const rnGuestNo=()=>{const d=rnDay();return d>=21?5:d%5};
const rnNow=()=>!!meta.rn&&meta.rn.y===rnYear();
/* Gast am Feuer: jeden Tag ein anderer, ein Gespräch am Tag */
const rnGuest=()=>rnOn()&&rnNow()&&meta.rn.d!==rnDay();
const RNG=[
{n:()=>T_("Die Frau mit dem Besen"),l:()=>T_("Sie fegt um das Feuer herum. Gefragt hat sie keiner."),t:()=>[
 [T_("Eine alte Frau fegt den Schnee vom Platz um den Stein. Es schneit weiter. Sie fegt weiter."),T_("„Einmal im Jahr sehe ich nach, wer Ordnung hält“, sagt sie. Sie hebt deine Decke an, sieht darunter und lässt sie wieder fallen. „Na ja.“")],
 [T_("Die Frau mit dem Besen sitzt schon da. „Letztes Mal lag hier Asche“, sagt sie. „Heute liegt hier andere Asche.“"),T_("Sie nickt zum Seil hinüber. „Da unten habe ich auch gefegt, früher. Man wird nicht fertig.“")],
 [T_("Sie hat den Besen quer über die Knie gelegt. Die Borsten sind schwarz, bis hinauf zum Stiel."),T_("„Euer Platz ist sauber“, sagt sie. „Euer Loch nicht. Aber das wart ihr nicht.“")]]},
{n:()=>T_("Der Mann mit den Hunden"),l:()=>T_("Drei Hunde liegen am Feuer. Im Schnee ist keine Spur von ihnen."),t:()=>[
 [T_("Er setzt sich, ohne zu grüßen. Drei Hunde legen sich um ihn herum. Der Schnee unter ihnen schmilzt nicht."),T_("„Wir sind auf der Durchreise“, sagt er. „Wenn du nachts etwas über dem Lager hörst, sieh nicht hoch. Das ist keine Drohung. Es ist nur kein schöner Anblick.“")],
 [T_("Diesmal sind es vier Hunde. Du zählst noch einmal. Vier."),T_("„Der Neue ist zugelaufen“, sagt der Mann. „Er kam aus eurem Loch. Ich habe nicht gefragt.“")],
 [T_("Der Mann steht schon, als du kommst. Die Hunde sehen alle in dieselbe Richtung, zum Abgrund."),T_("„Sie wollen da nicht runter“, sagt er. „Sonst wollen sie überall hin.“ Er pfeift, und sie gehen. Du hörst sie nicht.")]]},
{n:()=>T_("Der Köhler"),l:()=>T_("Er hat eigene Kohle mitgebracht und legt sie in euer Feuer."),t:()=>[
 [T_("Der Köhler riecht nach Rauch und redet mit dem Feuer, nicht mit dir. „Zu nass“, sagt er zu einem Scheit."),T_("„In diesen Nächten muss einer wach bleiben“, sagt er. „Früher waren wir zu sechst. Da ging das reihum.“")],
 [T_("„Bei mir brennt der Meiler seit elf Tagen“, sagt der Köhler. „Wenn ich weggehe, geht er aus. Ich bin jetzt weg.“"),T_("Er wärmt sich die Hände und bleibt noch eine Stunde.")],
 [T_("Er hat ein Stück Kohle vor sich liegen, glatt wie ein Kiesel. „Von da unten“, sagt er. „Brennt nicht. Wird nur warm, wenn jemand lügt.“"),T_("Du fasst es an. Es ist kalt. „Du hast ja auch noch nichts gesagt“, sagt der Köhler.")]]},
{n:()=>T_("Die Wäscherin"),l:()=>T_("Sie nimmt die Leine zwischen den Zelten ab."),t:()=>[
 [T_("Eine Frau mit roten Händen nimmt eure Hemden von der Leine, steif gefroren, eins nach dem anderen."),T_("„Zwischen den Jahren hängt man nichts auf“, sagt sie. „Darin verfängt sich, was vorbeizieht. Und dann tragt ihr es.“")],
 [T_("Die Leine ist leer. Die Wäscherin sitzt trotzdem darunter und sieht hinauf."),T_("„Eins hing noch“, sagt sie. „Das gehörte keinem von euch. Ich habe es verbrannt. Es hat eine Weile gedauert.“")],
 [T_("Sie wäscht ihre Hände im Schnee. Das Wasser, das heruntertropft, ist grau."),T_("„Blut geht mit kaltem Wasser raus“, sagt sie. „Das andere von da unten geht gar nicht raus. Man gewöhnt sich an die Farbe.“")]]},
{n:()=>T_("Der Nachtwächter"),l:()=>T_("Er ruft die Stunde aus. Es ist die falsche."),t:()=>[
 [T_("Er trägt ein Horn am Gürtel und eine Laterne ohne Licht. „Elf Uhr und alles ruhig“, ruft er. Es ist Nachmittag."),T_("„Mein Dorf gibt es nicht mehr“, sagt er. „Aber einer muss ja sagen, wie spät es dort ist.“")],
 [T_("„Zwölf Uhr“, sagt der Nachtwächter leise, damit keiner aufwacht. „Um zwölf verstehen die Tiere, was man sagt. Und umgekehrt.“"),T_("„Und was sagen sie?“, fragst du. „Dass es kalt ist“, sagt er.")],
 [T_("Er hat das Horn abgelegt. „Eins durch“, sagt er. „Danach habe ich nie gewusst, was ich rufen soll. Um eins war meine Schicht zu Ende.“"),T_("Er sieht zum Abgrund. „Da unten ist immer eins durch.“")]]},
{n:()=>T_("Die letzte Nacht"),l:()=>T_("Heute sitzt niemand am Feuer. Fünf Schalen stehen da."),t:()=>[
 [T_("Fünf Schalen stehen um das Feuer, ausgespült und umgedreht. Der Platz ist gefegt. An der Leine hängt nichts."),T_("Neben der letzten Schale steht eine sechste, noch warm. Du trinkst sie aus. Es war wohl deine.")]]}];
const rnTxt=i=>{const T=RNG[i].t();return T[Math.min(T.length-1,((meta.rn&&meta.rn.g)||{})[i]||0)]};
RNG.forEach((G,i)=>{STORIES['rn_g'+i]={p:()=>rnTxt(i),end:()=>[{l:T_("Zurück ans Feuer"),sub:T_("+{0} Seelensplitter",rwS(8)),fn:()=>{const m=meta.rn=meta.rn||{y:rnYear(),n:0,g:{}},d=rnDay();if(m.gx!==rnYear()+'-'+i+'-'+d){m.gx=rnYear()+'-'+i+'-'+d;m.g=m.g||{};m.g[i]=(m.g[i]||0)+1;m.d=d;meta.essence+=rwS(8);saveMeta()}S.screen='hub'}}]}});
STORIES.rn_a={p:()=>[T_("Über Nacht ist Schnee gefallen. Er liegt auf den Zelten, auf dem Seil und auf allem, was keiner weggeräumt hat. Nur um den Stein herum ist der Boden nass und schwarz."),T_("„Raunächte“, sagt Varga. „Bis zum zwölften Januar. Da kommen Leute ans Feuer, die sonst nicht kommen. Gib ihnen was Warmes und frag nicht, woher sie sind.“"),T_("Sie stellt dir eine Kiste mit Kerzenstummeln hin. „Und wer runtergeht, lässt ein Licht stehen. Zwölf sollen es werden. Für die, die den Weg nicht mehr finden.“"),T_("„Hilft das?“, fragst du. „Bisher hat sich keiner beschwert“, sagt Varga.")],end:()=>[{l:T_("Ein paar Stummel einstecken"),sub:T_("Zwölf Lichter bis zum 12. Januar"),fn:()=>{meta.rn={y:rnYear(),n:0,g:{}};saveMeta();S.screen='hub'}}]};
STORIES.rn_b={p:()=>[T_("Abends stehst du mit Varga und Brenn am Seil und siehst hinunter. Ganz tief unten, wo sonst nichts ist, stehen kleine Lichter."),T_("Brenn zählt mit dem Finger. Er zählt noch einmal. „Dreizehn“, sagt er."),T_("„Zwölf“, sagst du. Brenn sieht dich an, dann wieder hinunter. „Dann hat einer zurückgeleuchtet“, sagt Varga und geht ans Feuer.")],end:()=>[{l:T_("Ins Lager"),fn:()=>{meta.rn.b=1;unlock('rn12');saveMeta();S.screen='hub'}}]};
STORIES.rn_z={p:()=>[T_("Der Schnee ist weg, von einem Tag auf den anderen. Am Feuer sitzen nur noch die, die immer da sitzen."),T_("Varga räumt die Kiste mit den Kerzen weg. „Das war's“, sagt sie. „Nächsten Winter wieder. Wenn wir dann noch hier sind.“")+(((meta.rn||{}).n||0)>=RNZ?'':' '+T_("Sie sieht hinein und macht den Deckel zu. „Den Rest leuchten sie sich selbst.“"))],end:()=>[{l:T_("Ins Lager"),fn:()=>{if(meta.rn)meta.rn.z=1;saveMeta();S.screen='hub'}}]};
LORE.rn12={get t(){return T_("Das dreizehnte Licht")},get x(){return T_("In den Raunächten hast du zwölf Kerzen in den Abgrund getragen. Vom Seil aus hat Brenn dreizehn gezählt. Er hat es nicht in sein Buch geschrieben.")}};
/* Lagerszene, die jetzt dran ist: Auftakt, dreizehntes Licht, Abschied. Der Auftakt wartet bei Neulingen auf den zweiten Abstieg. */
function rnScene(){if(!meta.tut||localStorage.getItem(RUNSAVE)||(meta.runs||0)<1)return null;const m=meta.rn;
 if(m&&!m.b&&m.n>=RNZ&&scOK())return'rn_b';
 if(m&&!m.z&&!(rnOn()&&rnNow()))return scOK()||rnOn()?'rn_z':null;
 return rnOn()&&!rnNow()&&(scOK()||meta.runs>=3)?'rn_a':null}
/* Nischen auf jeder dritten Etage (2, 5, 8 …), höchstens drei Lichter je Abstieg */
function rnNiche(){if(!P||P.tut||P.probe||P.koop||P.rush)return false;if(rnOn()&&rnNow()&&!P.rnS)P.rnS=meta.rn.y;
 return!!meta.rn&&P.rnS===meta.rn.y&&meta.rn.n<RNZ&&(P.rnC||0)<RNMAX&&P.floor>0&&P.floor%3===2&&P.rnF!==P.floor}
const RNL=()=>[T_("Du stellst den Stummel in die Nische. Die Flamme steht ganz gerade, als gäbe es hier keine Luft."),T_("Das Licht reicht genau bis zu deinen Füßen. Weiter muss es auch nicht."),T_("In der Nische ist schon Wachs. Es ist älter als du."),T_("Die Kerze brennt. Hinter dir hört etwas auf zu scharren."),T_("Jemand hat unter die Nische einen Namen geritzt und wieder ausgekratzt."),T_("Du wartest, ob etwas kommt. Es kommt nichts. Das ist vermutlich gut."),T_("Der Docht ist feucht. Beim vierten Versuch brennt er doch."),T_("Weit oben siehst du noch eins von deinen Lichtern. Du dachtest, das wäre längst aus."),T_("Als du weitergehst, wirft die Kerze zwei Schatten. Einer davon folgt dir nicht."),T_("Neben die Kerze hat jemand einen Knopf gelegt. Er lag eben noch nicht da."),T_("Die Flamme neigt sich nach unten, zum Grund hin, und bleibt so."),T_("Das letzte. Die Kiste ist leer. Es ist nicht heller geworden, aber man sieht jetzt, wie dunkel es ist.")];
function rnLight(){if(!rnNiche())return;const m=meta.rn;P.rnF=P.floor;P.rnC=(P.rnC||0)+1;log(RNL()[m.n]||'','goldt');m.n++;const r={4:15,8:30,12:60}[m.n];if(r)meta.essence+=rwS(r);saveMeta();if(r)sys(T_("Raunächte: {0} von {1} Lichtern stehen · +{2} ✧",m.n,RNZ,rwS(r)))}
/* Zeile unter Ziele */
function rnGoal(){const m=meta.rn;if(!rnOn()||!rnNow())return null;const nx=[4,8,12].find(x=>x>m.n);return{n:m.n,t:nx?T_("Stell unten Kerzen in die Nischen, höchstens drei je Abstieg. Beim {0}. Licht: +{1} ✧. Bis zum 12. Januar.",nx,rwS({4:15,8:30,12:60}[nx])):T_("Alle zwölf stehen.")}}
