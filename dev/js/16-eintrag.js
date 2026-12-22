/* Brenns Eintrag: nach dem Abstieg schreibt Brenn drei, vier trockene Zeilen in sein Buch.
   Gebaut aus Textbausteinen und den echten Zahlen des Abstiegs, ohne Namen von Gebieten oder Wächtern (taugt zum Teilen).
   Gleiche Zahlen ergeben denselben Text. Heißt bewusst nicht Saga: So nennt das Spiel schon die Chronik. */
const EINT_URS={'ein gewaltiger Schlag':()=>T_("Ein einziger Schlag."),'Gift':()=>T_("Das Gift war am Ende schneller als jeder Trank."),'Feuer':()=>T_("Das Feuer ließ nicht mit sich handeln."),'Lebensentzug':()=>T_("Das Leben ging Zug um Zug."),'Kälte und dann ein Treffer':()=>T_("Erst die Kälte, dann der Treffer."),'eine Falle':()=>T_("Eine Falle, die niemand verraten hatte.")};
/* Liefert {o: Eröffnung, m: [Besonderheiten], e: Ende, kl: Mörder, b: Brenns Zeile} oder null (Tutorial, Probe) */
function eintrag(retreat,Ek){if(!P||P.tut||P.probe)return null;
 const st=P.st||{},rc=S&&S.end&&S.end.recap,c=CLS[P.cls].name,f=P.floor,k=P.kills||0,sh=S&&S.end&&S.end.sh||{};
 const h=((f*31+k*7+(P.lvl||1)*3+String(P.cls).split('').reduce((a,ch)=>a+ch.charCodeAt(0),0)+(meta.deaths||0)*5)>>>0);
 const o=[T_("{0}, Stufe {1}. Hinab bis Etage {2}.",c,P.lvl,f),T_("Etage {2}. Stufe {1}, {0}.",c,P.lvl,f),T_("{0}, Stufe {1}, {2} Etagen tief.",c,P.lvl,f)][h%3];
 const m=[];
 if(P.flees>=2)m.push(T_("{0}× davongelaufen. Wer läuft, lebt länger.",P.flees));
 if(!P.rests&&f>=6)m.push(T_("Kein einziges Mal am Feuer gerastet."));
 if(P.rests>=3)m.push(T_("{0}× am Feuer gerastet und immer wieder aufgestanden.",P.rests));
 if(st.pot>=4)m.push(T_("{0} Tränke geleert.",st.pot));
 if(P.eliteK>=3)m.push(T_("{0} Elites erlegt. Das spricht sich herum.",P.eliteK));
 if(P.bosses>=1)m.push(T_("{0} Torwächter bezwungen.",P.bosses));
 if(st.cl&&st.cl.p<.3)m.push(T_("Knappster Sieg bei {0} % LP.",Math.max(1,Math.round(st.cl.p*100))));
 if(P.lvl<f*.45)m.push(T_("Die Stufen kamen nicht so schnell nach wie die Etagen."));
 if(k>=40)m.push(T_("{0} Gegner erlegt. Gezählt hat sie jemand.",k));
 if(!m.length)m.push(T_("Ein Abstieg ohne Aufsehen."));
 const mm=m.length>1?[m[h%m.length],m[(h+1+(h>>3)%(m.length-1))%m.length]]:m;
 let e,kl='',b;
 if(sh.esc||P.esc){e=T_("Der Ausgang stand offen.");b=T_("Brenn zieht einen Kreis um den Namen.")}
 else if(retreat){e=T_("Lebend zurück am Stein.");b=T_("Brenn macht einen Haken.")}
 else{const u=rc&&rc.cause&&EINT_URS[rc.cause];e=u?u():T_("Ein Treffer zu viel.");const kn=rc&&rc.killer||(Ek&&Ek.name);if(kn)kl=T_("Getötet von {0}.",String(kn).split(',')[0]);b=T_("Brenn macht den {0}. Strich.",meta.deaths||1)}
 return{o,m:[...new Set(mm)],e,kl,b}}
function eintragTxt(n,kurz){return n?(kurz?[]:[n.o]).concat(n.m,[n.e],kurz?[]:[n.kl],[n.b]).filter(Boolean).join(' '):''}
function eintragHtml(n){return n?`<details class="small kerbl"><summary>📖 ${T_("Brenns Eintrag")}</summary><p><i>${esc(eintragTxt(n))}</i></p></details>`:''}
