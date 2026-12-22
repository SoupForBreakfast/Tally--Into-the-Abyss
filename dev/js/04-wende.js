/* Wendepunkte: Hinter dem ersten Torwächter ab Etage 10 bietet jeder Abstieg einmal drei Regeln an (P.wende).
   Jede stellt den Rest des Laufs um und hat einen echten Nachteil. Ablehnen geht immer.
   Die Auswahl hängt nur an Tag, Woche oder Lauf und kostet keinen Würfel. Wirkung: hasW(id). */
const WENDE={
hand:{n:'Offene Hand',pro:'Deine Fähigkeit lädt doppelt so schnell',con:'Du kannst nicht mehr abwehren'},
glas:{n:'Der erste Schlag',pro:'Dein erster Treffer in jedem Kampf sitzt dreifach',con:'Deine LP sind halbiert'},
kelch:{n:'Klinge statt Kelch',pro:'Ein Trank kostet keine Runde und verdreifacht deine nächsten zwei Treffer',con:'Tränke heilen nur noch halb so viel'},
haut:{n:'Dünne Haut',pro:'+30 % Ausweichen',con:'Deine Verteidigung ist 0'},
atem:{n:'Langer Atem',pro:'Ab der fünften Runde triffst du 75 % härter',con:'In den ersten vier Runden triffst du nur halb so hart'},
magen:{n:'Leerer Magen',pro:'Jeder Sieg heilt 50 % deiner LP',con:'Alles andere heilt nur noch halb so viel'},
ruhig:{n:'Ruhige Hand',pro:'+25 % Schaden',con:'Keine kritischen Treffer mehr'}
};
const hasW=id=>!!P&&P.wende===id;
const wendeOk=()=>!P.tut&&!P.wende&&!P.koop&&!P.rush&&P.floor>=10;
function wendeOffer(){if(P.wndO)return P.wndO;const ids=Object.keys(WENDE),L=[];let h=hstr('wende'+(P.daily||P.weekly?`${dayKey()}`:'')+(P.ab?P.ab.sd:Math.random()));
 while(L.length<3){const id=ids[h%ids.length];if(!L.includes(id))L.push(id);h=(Math.floor(h/7)+hstr(id+L.length+h))>>>0}
 return P.wndO=L}
function showWende(){const L=wendeOffer();room(T_("Hinter dem Tor sind drei Sätze in die Wand geritzt, jeder in einer anderen Handschrift. Darunter steht: „Nimm einen mit oder keinen. Er gilt, bis du wieder oben bist.“"),()=>[...L.map(id=>{const w=WENDE[id];return{l:nmEN(w.n),sub:`<span class="good">${nmEN(w.pro)}</span> · <span class="bad">${nmEN(w.con)}</span>`,fn:()=>{P.wende=id;P.hp=Math.min(P.hp,maxHp());sys(T_("Wendepunkt: {0}. {1}. {2}.",nmEN(w.n),nmEN(w.pro),nmEN(w.con)));next()}}}),{l:T_("Keinen mitnehmen"),sub:T_("Alles bleibt, wie es ist"),fn:()=>{P.wende='-';next()}}],'wende')}
/* Schadensfaktor eines Treffers. Der erste Schlag und der Trank zählen erst, wenn der Hieb wirklich landet */
function wendeMult(){if(!P.wende||P.wende==='-')return 1;let m=1;
 if(hasW('glas')&&!E.w1){E.w1=1;m=3;log(T_("Der erste Schlag sitzt dreifach."),'crit')}
 if(P.wdbl){P.wdbl--;m=3;log(T_("Der Trank brennt in deinen Armen: dreifacher Schaden."),'crit')}
 if(hasW('atem'))m=(P.fR||1)>=5?1.75:.5;if(hasW('ruhig'))m=1.25;return m}
