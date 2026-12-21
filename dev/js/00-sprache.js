// Sprache: 'de' oder 'en'. Gespeichert in localStorage tally_lang, sonst nach Browsersprache.
// Deutsche Texte stehen in 00-texte-de.js (und zum Teil noch im Code), englische in 00-texte-en.js.
const LANG=(()=>{try{const s=localStorage.getItem('tally_lang');if(s==='de'||s==='en')return s}catch(e){}try{const L=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'de'];return /^de/i.test(L[0]||'de')?'de':'en'}catch(e){return 'de'}})();
const EN=LANG==='en';
try{document.documentElement.lang=LANG}catch(e){}
function langSet(l){try{localStorage.setItem('tally_lang',l)}catch(e){}}
// Schreibt die englischen Texte in die deutschen Tabellen. Schlüssel: Pfad mit Punkten, z. B. 'win.1'.
// Fehlt ein Pfad im Deutschen, bleibt alles wie es ist und die Konsole meldet es.
function txApply(){if(!EN||typeof TX_EN==='undefined')return;const miss=[];for(const name in TX_EN){let root;try{root=(0,eval)(name)}catch(e){miss.push(name);continue}const tab=TX_EN[name];for(const path in tab){const ks=path.split('.');let o=root;for(let i=0;i<ks.length-1&&o!=null;i++)o=o[ks[i]];const k=ks[ks.length-1];if(o==null||typeof o[k]!=='string'){miss.push(name+'.'+path);continue}o[k]=tab[path]}}if(miss.length)console.warn('TX_EN ohne deutsches Gegenstück:',miss.join(', '))}
