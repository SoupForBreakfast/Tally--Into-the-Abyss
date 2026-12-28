/* ---------- Ruhige Ereignisse ab Etage 41, der Mann ohne Namen, Figuren reagieren auf den Rang ---------- */
const tHeal=f=>heal(Math.round(maxHp()*f)),tEss=(t,n)=>{P.ess+=n;log(t,'good');sys(T_("+{0} Seelensplitter",n));next()},tDim=t=>()=>{log(t,'dim');next()};
const tKey=t=>{P.keys++;log(t,'goldt');next()},tHp=(t,f)=>{const h=tHeal(f);log(t+' '+T_("+{0} LP",h),'good');next()};
/* Ab Etage 11 kommen Ereignisse des eigenen Gebiets öfter dran als die allgemeinen, ab 41 noch öfter */
const evPool=p=>{if(P.floor<=10)return p;const o=p.filter(i=>EVC[i]&&EVC[i].a);return o.length&&R()<(P.floor<=40?.4:.6)?o:p};
/* Die Leere */
addEv(inA(4),()=>room(T_("Im Dunkeln steht eine Tür ohne Wand. Sie ist abgeschlossen. Du kannst einmal um sie herumgehen."),()=>[
 {l:T_("Anklopfen"),fn:()=>{if(R()<.6)tKey(T_("Es klopft zurück, einmal. Dann entfernen sich Schritte. Unter der Tür liegt ein Schlüssel. +1 Schlüssel"));else tDim(T_("Nichts. Du kommst dir albern vor."))()}},
 {l:T_("Drum herumgehen"),fn:tDim(T_("Als du dich umdrehst, steht sie offen. Dahinter ist es genauso dunkel wie davor."))}]));
addEv(inA(4),()=>room(T_("Deine Schritte machen kein Geräusch mehr, dein Atem auch nicht. Am Boden liegt eine Kinderrassel aus Holz."),()=>[
 {l:T_("Schütteln"),fn:()=>tEss(T_("Es ist das Lauteste, was du seit Etagen gehört hast. Neben dir weicht etwas Großes zurück. Du hattest es nicht bemerkt."),8)},
 {l:T_("Liegen lassen"),fn:tDim(T_("Nach ein paar Schritten hörst du dich wieder. Die Rassel hörst du auch."))}]));
addEv(inA(4),()=>room(T_("Neben dir geht jemand. Seit wann, weißt du nicht. „Nicht hinsehen“, sagt er. „Dann bleibt es beim Gehen.“"),()=>[
 {l:T_("Weitergehen und nicht hinsehen"),fn:()=>tHp(T_("Ihr geht ein gutes Stück. Er kennt den Weg. Irgendwann gehst du allein und bist weniger müde als vorher."),.25)},
 {l:T_("Hinsehen"),fn:tDim(T_("Da ist niemand. Nur im Staub laufen zwei Spuren nebeneinander, und eine hört hier auf."))}]));
/* Das Gewebe */
addEv(inA(5),()=>room(T_("Zwischen zwei Fäden hängt ein Brief. Das Wachs ist unversehrt. „An den, der das hier findet.“"),()=>[
 {l:T_("Öffnen"),fn:()=>tEss(T_("„Sag ihnen, es hat nicht wehgetan.“ Darunter steht kein Name. Auch nicht, wem du es sagen sollst."),8)},
 {l:T_("Hängen lassen"),fn:tDim(T_("Vielleicht findet ihn jemand, der weiß, was er damit soll."))}]));
addEv(inA(5),()=>room(T_("Ein Webstuhl, so hoch wie die Halle im Lager. Das Tuch zeigt den Gang, durch den du gerade gekommen bist. Dich auch."),()=>[
 {l:T_("Nachsehen, wie es weitergeht"),fn:()=>{P.bonus.def+=4;log(T_("Auf dem nächsten Stück hebst du den Schild, bevor etwas da ist. Du merkst dir, wo. +4 Verteidigung"),'good');next()}},
 {l:T_("Dich aus dem Tuch lösen"),fn:tDim(T_("Du ziehst den Faden heraus, bis der Gang leer ist. Es fühlt sich richtig an. Danach frierst du eine Weile."))}]));
addEv(inA(5),()=>room(T_("Etwas mit zu vielen Beinen hat sich im eigenen Netz verfangen. Es sieht dich an und hört auf zu zappeln."),()=>[
 {l:T_("Losschneiden"),fn:()=>{const g=goldAmt(2.5);P.gold+=g;log(T_("Es verschwindet nach oben, ohne Dank. Wo es hing, klemmt ein alter Beutel im Netz. +{0} Gold",g),'goldt');next()}},
 {l:T_("Weitergehen"),fn:tDim(T_("Hinter dir fängt das Zappeln wieder an."))}]));
/* Das Vergessene Reich */
addEv(inA(6),()=>room(T_("Ein Brunnen mitten auf dem Platz. Auf dem Grund liegen keine Münzen, sondern Namensschilder."),()=>[
 {l:T_("Eines herausfischen"),fn:()=>tEss(T_("Das Schild ist blank. Du drehst es um. Die andere Seite auch. Trotzdem legst du es vorsichtig zurück."),8)},
 {l:T_("Vom Wasser trinken"),fn:()=>tHp(T_("Kalt und klar. Für einen Moment weißt du nicht, wie du hergekommen bist. Dann doch."),.3)},
 {l:T_("Weitergehen"),fn:next}]));
addEv(inA(6),()=>room(T_("Zwölf kleine Bänke, vorn eine Tafel. Darauf steht eine Rechnung, sauber mit Kreide. Das Ergebnis fehlt."),()=>[
 {l:T_("Ausrechnen"),fn:()=>tEss(T_("Du schreibst die Zahl hin. Aus den leeren Bänken klopft es leise, wie von kleinen Fingerknöcheln."),10)},
 {l:T_("Abwischen"),fn:tDim(T_("Darunter steht dieselbe Rechnung noch einmal, in einer anderen Schrift."))}]));
addEv(inA(6),()=>room(T_("Eine Gestalt ohne Gesicht verbeugt sich vor dir und bleibt so. Sie scheint auf etwas zu warten."),()=>[
 {l:T_("Dich auch verbeugen"),fn:()=>{gainPot();log(T_("Sie richtet sich auf und hält dir eine Tür auf, die vorher nicht da war. Dahinter steht ein Heiltrank auf einem Tablett."),'good');next()}},
 {l:T_("Vorbeigehen"),fn:tDim(T_("Am Ende der Straße drehst du dich um. Sie steht noch immer so da."))}]));
/* Der Sternenschacht */
addEv(inA(7),()=>room(T_("Unter dir sind Lichter, über dir auch. Eins davon blinkt. Dreimal kurz, dann Pause."),()=>[
 {l:T_("Mit der Fackel antworten"),fn:()=>tHp(T_("Es blinkt zurück. Dann antworten andere, bis der halbe Schacht blinkt. Du bleibst, bis es wieder ruhig ist."),.3)},
 {l:T_("Die Fackel abdecken"),fn:tDim(T_("Das Blinken hört auf. Du hast das Gefühl, jemanden enttäuscht zu haben."))}]));
addEv(inA(7),()=>room(T_("Auf einem Sims stehen Laternen, ordentlich nach Größe. Die kleinste passt in deine Faust. In ihr ist noch Öl."),()=>[
 {l:T_("Das Öl mitnehmen"),fn:()=>{P.kindling++;log(T_("Es reicht für ein Feuer. Du stellst die Laterne zurück an ihren Platz. +1 Zunder"),'goldt');next()}},
 {l:T_("Sie anzünden"),fn:()=>tEss(T_("Sie brennt klein und ruhig. Neben ihr ist eine Lücke in der Reihe. Die ist dir vorher nicht aufgefallen."),10)}]));
addEv(inA(7),()=>room(T_("Ein Kind aus Splittern sitzt am Rand und lässt die Beine baumeln. „Wie heißt das ganz oben? Das Blaue?“"),()=>[
 {l:T_("Ihm vom Himmel erzählen"),fn:()=>tEss(T_("Es hört bis zum Schluss zu. „Und das fällt nicht runter?“ Du sagst, bis jetzt nicht."),12)},
 {l:T_("„Da oben ist nichts.“"),fn:tDim(T_("Es nickt, als hätte es das schon oft gehört. Dann sieht es trotzdem wieder hoch."))}]));
/* Die Ankerkammer */
addEv(inA(8),()=>room(T_("Aus dem schwarzen Stein ragt ein Seil, als wäre er darum herumgewachsen. Es ist gespannt."),()=>[
 {l:T_("Zweimal ziehen"),fn:()=>tHp(T_("Lange passiert nichts. Dann zieht jemand zweimal zurück. Mehr brauchst du gerade nicht."),.35)},
 {l:T_("Weitergehen"),fn:next}]));
addEv(inA(8),()=>room(T_("Der Stein ist hier glatt wie ein Spiegel. Deine Narbe leuchtet darin. Sie sitzt auf der falschen Hand."),()=>[
 {l:T_("Die Hand auflegen"),fn:()=>{P.bonus.hpP=(P.bonus.hpP||0)+6;log(T_("Die andere Hand ist warm und drückt kurz zurück. +6 % max. LP für diesen Abstieg"),'good');next()}},
 {l:T_("Weitergehen"),fn:tDim(T_("Dein Spiegelbild bleibt noch einen Moment stehen."))}]));
addEv(inA(8),()=>room(T_("Namen, so dicht, dass kein Platz mehr ist. Nur in Kniehöhe ist eine Stelle frei, so breit wie eine Hand."),()=>[
 {l:T_("Einen Namen hineinritzen, nicht deinen"),fn:()=>tEss(T_("Du überlegst kurz, wer es verdient hat. Dann ritzt du. Der Stein wird an der Stelle ein wenig heller."),10)},
 {l:T_("Die Stelle frei lassen"),fn:tDim(T_("Vielleicht hält sie jemand für jemanden frei."))}]));
/* Der Ursprung */
addEv(inA(9),()=>room(T_("Vor dir im Staub ist deine eigene Fußspur. Sie kommt dir entgegen."),()=>[
 {l:T_("In die Spur treten"),fn:()=>{P.bonus.dodge=(P.bonus.dodge||0)+5;log(T_("Sie passt. Jeder Schritt geht leichter, als wärst du ihn schon einmal gegangen. +5 % Ausweichen für diesen Abstieg"),'good');next()}},
 {l:T_("Daneben gehen"),fn:tDim(T_("Nach zehn Schritten hört die andere Spur auf. Deine nicht."))}]));
addEv(inA(9),()=>room(T_("Jemand hat hier gerastet. Neben der kalten Asche stehen zwei Becher. Einer ist noch voll."),()=>[
 {l:T_("Austrinken"),fn:()=>tHp(T_("Tee, noch warm. Du stellst den Becher zurück neben den anderen. So sieht es richtig aus."),.35)},
 {l:T_("Stehen lassen"),fn:tDim(T_("Es ist nicht deiner. Wer immer ihn eingeschenkt hat, hat auf jemanden gewartet."))}]));
addEv(inA(9),()=>room(T_("Das Zählen setzt aus. Zum ersten Mal, seit du hier unten bist, ist es ganz still."),()=>[
 {l:T_("Selbst weiterzählen"),fn:()=>tEss(T_("Du sagst die nächste Zahl. Lange passiert nichts. Dann zählt die Stimme weiter, bei der übernächsten."),12)},
 {l:T_("Die Stille nutzen"),fn:()=>tHp(T_("Du setzt dich hin und tust nichts. Das hast du lange nicht mehr getan."),.25)}]));
/* Der Mann, der seinen Namen sucht. meta.npc.mann: n Treffen, on angenommen, f gefundene Buchstaben, g gesagte, end 'name' oder 'ohne'. Was du weißt, bleibt nach dem Tod. */
const MANL=['V','A','I'],mannM=()=>(meta.npc||{}).mann||{},mannSolo=()=>P.floor>40&&!P.tut&&!P.probe&&!P.daily&&!P.weekly&&!P.koop&&!P.rush;
const mannOk=()=>mannSolo()&&!P.mannX&&mannM().end!=='name',mannLOk=()=>mannSolo()&&!P.mannL&&!!mannM().on&&(mannM().f||0)<3&&(mannM().f||0)<=(mannM().g||0);
const EV_MANN=EVENTS.length;addEv(mannOk,()=>{const m=npcM('mann');if(!S.rdRe)m.n++;P.mannX=1;saveMeta();
 const bye={l:T_("Weitergehen"),fn:next},gift=()=>{if(P.mannT)return;P.mannT=1;gainPot()};
 if(m.end==='ohne')return room(T_("Der Mann ohne Namen hat das Feuer diesmal anbekommen. „Setz dich. Ich hab dir einen Platz freigehalten. Dir oder einem anderen.“"),()=>[
  {l:T_("Dich zu ihm setzen"),fn:()=>{gift();tHp(T_("Er fragt, wie du heißt. Du sagst es ihm. „Schön“, sagt er. „Pass gut darauf auf.“ Er gibt dir einen Heiltrank mit."),.5)}},bye]);
 if((m.f||0)>=3&&(m.g||0)>=2)return room(T_("Der Mann sieht auf, bevor du etwas sagst. „Du weißt ihn.“ Er klingt nicht froh darüber."),()=>[
  {l:T_("„Ivar.“"),sub:T_("Endgültig · Er wird sich an alles erinnern"),fn:()=>{m.end='name';meta.mannPend=1;saveMeta();const it=genItem(5,3);it.src='Ivar';S.queue.unshift({k:'loot',it});log(T_("Eine Weile sagt er nichts. „Mein Bruder ist oben angekommen. Das hatte ich vergessen. Dass es sich gelohnt hat.“ Er legt dir hin, was er noch bei sich trägt, steht auf und geht. Nach ein paar Schritten ist er nicht mehr da."),'goldt');next()}},
  {l:T_("Ihm den Schuldschein geben, ohne ihn auszusprechen"),sub:T_("Endgültig · Er entscheidet selbst"),fn:()=>{m.end='ohne';saveMeta();log(T_("Er liest lange. Dann faltet er den Schein zusammen und gibt ihn dir zurück. „Wer so etwas bezahlt, soll es nicht zurückfordern.“ Er rückt zur Seite. „Setz dich. Ich heiße nicht. Und du?“"),'good');tHp(T_("Das Feuer ist aus. Warm ist es trotzdem."),.5)}},
  {l:T_("Noch nichts sagen"),fn:tDim(T_("„Danke“, sagt er. „Morgen vielleicht.“"))}]);
 if((m.f||0)>(m.g||0)){const L=MANL[m.g||0];return room(T_("„Kennen wir uns?“ Der Mann rückt zur Seite, damit du ans Feuer kannst. Es brennt nicht."),()=>[
  {l:T_("Ihm den Buchstaben sagen: {0}",L),fn:()=>{m.g=(m.g||0)+1;saveMeta();gift();if(L==='V')log(T_("Er sagt ihn ein paar Mal leise vor sich hin. „Der gehört in die Mitte. Meine Mutter hat ihn immer zu lang gesprochen.“ Er gibt dir einen Heiltrank. Auf dem Etikett stand einmal ein Name."),'good');else log(T_("„A“, sagt er. „Ja. Da macht man den Mund auf.“ Er lacht und sieht dabei aus, als hätte er vergessen, wie das geht. Dann gibt er dir einen Heiltrank."),'good');next()}},bye])}
 if(m.on)return room(T_("„Kennen wir uns?“ Der Mann rückt zur Seite, damit du ans Feuer kannst. Es brennt nicht."),()=>[
  {l:T_("„Ich suche noch deinen Namen.“"),fn:()=>{gift();log(T_("„Macht nichts. Er läuft ja nicht weg.“ Er überlegt. „Doch. Genau das hat er gemacht.“ Er gibt dir einen Heiltrank."),'good');next()}},bye]);
 room(T_("An einer kalten Feuerstelle sitzt ein Mann und bewegt die Lippen, als würde er etwas üben. „Entschuldige. Weißt du, wie ich heiße? Ich hatte ihn eben noch. Er war kurz. Mit einem R am Ende, glaube ich.“"),()=>[
  {l:T_("„Ich halte die Augen offen.“"),fn:()=>{m.on=1;saveMeta();gift();log(T_("„Das sagst du jedes Mal“, sagt er. Dann überlegt er. „Oder das war ein anderer.“ Er gibt dir einen Heiltrank. Auf dem Etikett stand einmal ein Name. Er ist verwischt."),'good');next()}},
  {l:T_("„Nein.“"),fn:tDim(T_("„Macht nichts. Ich warte hier.“"))}])});
const EV_MANNL=EVENTS.length;addEv(mannLOk,()=>{const m=npcM('mann');if(!S.rdRe)P.mannL=(m.f||0)+1;const i=Math.min(2,(P.mannL||1)-1);
 room([T_("An einem Haken hängt ein Mantel, steif vor Staub. Im Kragen ist etwas eingestickt, wie Mütter es tun, damit Kinder ihre Sachen wiederfinden. Lesbar ist nur noch ein Buchstabe: ein V."),T_("Eine Bergmannsmarke, halb in den Boden getreten. Die Nummer ist weg. Vom Namen ist ein A geblieben, der Rest ist sehr gründlich weggekratzt."),T_("Unter einem Stein klemmt ein Schuldschein. „Ein Platz im Korb nach oben, für meinen Bruder.“ Unter „Preis“ steht nur: „Mein Name.“ Die Unterschrift verblasst, während du hinsiehst. Den ersten Buchstaben erkennst du noch: ein I.")][i],()=>[
 {l:i===2?T_("Den Schuldschein mitnehmen"):T_("Dir den Buchstaben merken"),fn:()=>{m.f=Math.max(m.f||0,i+1);saveMeta();log(T_("Das weißt du jetzt. Das nimmt dir auch der Stein nicht mehr weg."),'sys');next()}}])});
/* Vorrang vor den übrigen Ereignissen; true = Raum steht */
function mannEv(){const i=mannLOk()&&R()<.45?EV_MANNL:mannOk()&&R()<.3?EV_MANN:-1;if(i<0)return false;EVENTS[i]();S.roomKey='ev'+i;return true}
/* ---------- Figuren reagieren auf den Rang ---------- */
/* Pro Figur und Rang einmal (meta.rkS), im Abstieg auf der Etage stabil (P.rkT). Reihenfolge: Geselle bis Grundläufer. */
const RKT={
mott:()=>[T_("Sein Blick bleibt an deiner Narbe hängen. „Geselle. So hat es bei mir auch angefangen.“"),T_("„Pfadgänger, was? Dann bist du schuld, wenn die Zeichen an der Wand nicht stimmen.“"),T_("Er sieht den Anhänger aus Grabsilber. „Tiefengänger. Die meisten, die so was trugen, haben jetzt einen Schrein.“"),T_("„Ankermeister.“ Er lacht leise. „Und hockst hier bei mir und riechst nach Ratte.“"),T_("„Grundläufer“, sagt er und probiert das Wort aus. „Und? Hat es sich gelohnt?“ Die Antwort wartet er nicht ab.")],
sammlerin:()=>[T_("Sie tippt auf das Zeichen in deiner Narbe. „Geselle. Das ritze ich nicht dazu. Titel werden mir zu lang.“"),T_("„Pfadgänger. Ein paar von denen hab ich hier.“ Sie zeigt auf eine Reihe. „Den Weg kannten sie alle.“"),T_("Sie berührt deinen Anhänger. „Grabsilber. Dein Orden denkt voraus.“"),T_("„Dein Name steht oben im Stein, flüstern sie. Pass auf. Erst dort, dann hier.“"),T_("„Grundläufer.“ Sie legt den Griffel kurz weg. „Für dich hatte ich den Platz schon ausgemessen.“")],
handel:()=>[T_("Ein Blick auf das Zeichen in deiner Narbe. „Geselle. Also jemand, der wiederkommt. Das ist mir die liebste Kundschaft.“"),T_("Ein Blick auf den Eisenring an deinem Handgelenk. „Hilds Arbeit. Den kaufe ich nicht an, frag gar nicht erst.“"),T_("Ein Blick auf den Anhänger. „Tiefengänger. Dann spar ich mir den Satz mit den Neuen und den Stiefeln.“"),T_("„Ankermeister. Bezahlen musst du trotzdem.“"),T_("„Ein Grundläufer. Ich dachte, das erzählt man nur den Neuen.“")],
jung:()=>[T_("„Geselle bist du schon? Ich hab noch nicht mal einen eigenen Löffel.“"),T_("„Die Zeichen an der Wand, sind die von dir? Eins hat mir gestern den Hals gerettet.“"),T_("„Tiefengänger. Stimmt es, dass die Schreine antworten?“"),T_("„Dein Name steht im Stein. Ich hab ihn gestern abgemalt, zum Üben.“"),T_("„Grundläufer.“ Er rückt ein Stück weg, dann wieder heran. „Darf ich erzählen, dass ich neben dir gesessen habe?“")],
alt:()=>[T_("„Geselle. Das war ich auch mal. Länger, als ich wollte.“"),T_("„Ein Eisenring. Zu meiner Zeit gab es dafür nur einen Händedruck.“"),T_("„Grabsilber. Ich kannte einige, die das getragen haben.“"),T_("„Die erste Expedition steht im Stein direkt über dir. Benimm dich danach.“"),T_("„Grundläufer. So lange hab ich darauf gewartet, dass das einer wird. Jetzt fällt mir nichts ein.“")]};
const rkR=()=>Math.min(5,(meta.rank||0));
function rkLine(k){try{if(!P||P.tut||!RKT[k])return'';const r=rkR();if(P.rkT&&P.rkT.f===P.floor&&P.rkT.k===k)return'<br><br>'+RKT[k]()[P.rkT.r-1];if(r<1||(meta.rkS||{})[k]===r)return'';meta.rkS=Object.assign({},meta.rkS,{[k]:r});saveMeta();P.rkT={f:P.floor,k,r};return'<br><br>'+RKT[k]()[r-1]}catch(e){return''}}
/* Im Lager: beim ersten Mal nach einem Aufstieg sicher, danach gelegentlich */
const RKC=()=>[
[T_("Hild mustert das Zeichen in deiner Narbe. „Geselle also. Bild dir nichts ein. Meine Gesellen fegen die Werkstatt.“"),T_("Brenn schreibt „Geselle“ hinter deinen Namen. Mit Kohle. „Tinte gibt es später.“")],
[T_("Hild klopft auf den Eisenring an deinem Handgelenk und horcht. „Sitzt. Wenn er nicht mehr klingt, komm zu mir.“"),T_("Zwei Neue streiten, ob ein Zeichen in den Höhlen von dir stammt. Du lässt sie streiten.")],
[T_("Torvik sieht den Anhänger und legt das Schnitzmesser weg. „Grabsilber“, sagt er. Mehr sagt er nicht. Er schenkt dir ein."),T_("Brenn blättert weit zurück. „Tiefengänger. Ich hab die anderen nachgezählt.“ Er klappt das Buch zu. „Frag nicht.“")],
[T_("Am Stein steht ein Neuer und liest deinen Namen. Als er dich erkennt, grüßt er mit der falschen Hand."),T_("„Ankermeister“, sagt Hild. „Vor denen hat mein Vater den Hut gezogen. Ich hab keinen Hut.“")],
[T_("Brenn hat deinen Namen mit Tinte nachgezogen. „Grundläufer. Für das Wort gab es im ganzen Buch noch keine Zeile.“"),T_("Am Feuer wird es still, als du dich setzt. Dann schiebt dir jemand die Schüssel hin, und alle reden weiter.")]];
function campExtra(){try{if(S.hubNpc||!meta.tut)return null;if(meta.mannPend){meta.mannPend=0;saveMeta();return T_("Brenn schlägt ein fremdes Buch auf, älter als seins, mit dem Stempel vom Bergwerk. „Ivar. Hier. Zwei Brüder, eine Schicht. Einer kam mit dem Korb hoch und hat nie erfahren, wer für ihn bezahlt hat.“ Er macht einen Haken neben den Namen.")}
 const r=rkR();if(r<1||meta.rankPend)return null;const L=RKC()[r-1];if((meta.rkS||{}).camp!==r){meta.rkS=Object.assign({},meta.rkS,{camp:r});saveMeta();return L[0]}return R()<.12?pick(L):null}catch(e){return null}}
