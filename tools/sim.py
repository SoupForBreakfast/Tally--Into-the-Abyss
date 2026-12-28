#!/usr/bin/env python3
"""RISS-Prüfstand: Bot-Simulation, Fehlerwächter und Inhaltstest.
Aufruf: python3 tools/sim.py [runs_pro_klasse] [lager_stufe] [nocontent] [frost] [report] [en]
"en": Spiel auf Englisch; der Inhaltstest meldet jede deutsche Zeile, die sichtbar wird
(dazu alle Storyszenen und Sprüche). Mit 0 Abstiegen läuft nur der Inhaltstest.
Rückgabewert: 0 = sauber, 1 = Inhaltstest oder Fehlerwächter hat etwas gefunden
(mit "strict" zählen auch festhängende Bots als Fehler).
Umgebungsvariablen (optional):
  TALLY_ROOT       Ordner mit img/, sfx/, mus/ (Standard: Ordner über tools/)
  TALLY_GAME       Spieldatei relativ zu TALLY_ROOT (Standard: riss.html, sonst dev/riss.html, sonst index.html)
  CHROMIUM_PATH    eigener Chromium, falls der von Playwright fehlt
"""
import asyncio, os, sys, json, tempfile
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('TALLY_ROOT', os.path.dirname(HERE))
GAME = os.environ.get('TALLY_GAME') or next((g for g in ('riss.html', 'dev/riss.html', 'index.html') if os.path.exists(os.path.join(ROOT, g))), 'riss.html')
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 30
PROF = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] in ('early', 'mid', 'late', 'heiko') else 'mid'
STRICT = 'strict' in sys.argv
CONTENT = 'nocontent' not in sys.argv
EN = 'en' in sys.argv


def de_texte():
    """Englisch-Prüfung: alle deutschen Zeichenketten aus dev/js (ohne die englischen Dateien).
    Erscheint eine davon unverändert auf dem Bildschirm, fehlt die Übersetzung im Anzeigeweg."""
    import glob, re
    d = os.path.join(ROOT, 'dev', 'js')
    if not os.path.isdir(d):
        return []
    # nur englische Werte: in TX_UI/TX_NM steht der deutsche Text als Schlüssel davor
    en = []
    for f in glob.glob(os.path.join(d, '*-en.js')):
        t = open(f, encoding='utf8').read()
        if os.path.basename(f) == '00-texte-en.js':
            en.append(t)
        else:
            en += re.findall(r'":\s*"((?:[^"\\]|\\.)*)"', t)
    en = '\n'.join(en)
    rx = re.compile(r"'((?:[^'\\\n]|\\.){4,})'|\"((?:[^\"\\\n]|\\.){4,})\"")
    out = set()
    for f in glob.glob(os.path.join(d, '*.js')):
        if f.endswith('-en.js'):
            continue
        for m in rx.finditer(open(f, encoding='utf8').read()):
            t = (m.group(1) or m.group(2)).replace("\\'", "'").replace('\\"', '"').replace('\\n', '\n')
            for x in t.split('\n'):
                x = x.strip().lstrip('+')
                if len(x) < 5 or '{' in x or '<' in x or '$' in x or not re.search('[A-Za-zÄÖÜäöü]{3}', x):
                    continue
                if not (' ' in x or re.search('[äöüßÄÖÜ]', x) or (x[0].isupper() and len(x) >= 7)):
                    continue
                if x in en:  # kommt auch im Englischen so vor (Namen wie Varga, Aschwald)
                    continue
                out.add(x)
    return sorted(out)

BOT_JS = r"""
() => {
  window.__B = [];
  if (!window.__meta0) window.__meta0 = JSON.stringify(meta);
  const _btn = window.__btn0 || window.btn; window.__btn0 = _btn;
  window.btn = function(par, label, fn, o = {}) { const b = _btn(par, label, fn, o); window.__B.push({label: String(label).replace(/<[^>]+>/g, ''), fn, dis: !!o.dis, sub: String(o.sub || '').replace(/<[^>]+>/g, '')}); return b; };
  window.sayQ = () => {}; window.smp = () => {}; try { AU.on = false } catch (e) {}
  window.__issues = [];
  const bad = v => typeof v === 'number' && !isFinite(v);
  window.__check = (tag) => {
    if (!P) return;
    const vals = {hp: P.hp, maxHp: maxHp(), atk: atk(), def: def(), crit: crit(), dodge: dodge(), gold: P.gold, ess: P.ess, potions: P.potions};
    if (E) Object.assign(vals, {eHp: E.hp, eMax: E.maxHp, eAtk: E.atk, eDef: E.def});
    for (const k in vals) { const v = vals[k]; if (bad(v) || (typeof v === 'number' && isNaN(v)) || (k !== 'hp' && k !== 'eHp' && v < 0) || (k === 'eAtk' && v > 1e6)) window.__issues.push(`${tag}: ${k}=${v} · Bildschirm ${S.screen} · Etage ${P.floor} · ${logs.slice(0,2).map(l=>l.t).join(' | ').replace(/<[^>]+>/g,'').slice(0,160)}`) }
    const t = document.body.innerText;
    if (/NaN|undefined|\[object Object\]/.test(t)) { const m = t.match(/.{0,60}(NaN|undefined|\[object Object\]).{0,40}/); window.__issues.push(`${tag}: Text enthält "${m ? m[0] : '?'}" · Bildschirm ${S.screen} · Etage ${P.floor}`) }
  };
  window.__runOne = (cls, camp) => {
    localStorage.clear(); meta = JSON.parse(window.__meta0);
    meta.tut = true; meta.intro = true; meta.vq = 99; meta.runs = 30; meta.classes = Object.keys(CLS);
    const PR_ = {early: {camp: 0, up: {}}, mid: {camp: 2, up: {str: 8, def: 5, crit: 4, vit: 8, trank: 1}}, late: {camp: 4, up: {str: 18, def: 13, crit: 9, vit: 18, trank: 3, wahl: 1}}}[camp] || {camp: 2, up: {}};
    meta.camp = PR_.camp; meta.up = PR_.up; if (window.__frost) meta.frost = 1;
    if (camp === 'heiko') { meta.camp = 3; meta.up = {vit: 13, str: 14, def: 10, crit: 7, trank: 2, gier: 5}; meta.frost = 1; meta.best = 50; meta.rank = 5;
      meta.beast = {}; AREAS.forEach((a, i) => { meta.beast[a.boss] = 3; if (TW[i]) meta.beast[TW[i].n] = 3 });
      const W = {krieger: 'wurmkiefer', klinge: 'vurmzahn', magier: 'brutstab', blut: 'schlundsense'}[cls];
      const mk = (id) => { const it = makeUnique(id, 30); it.r = 4; it.soul = 1; it.aid = 's_' + id; return it };
      const kap = {slot: 'h', type: Object.keys(XT.h)[0], r: 3, name: 'Kapuze +3', aid: 'h1', tier: 3, ref: 3}; Object.assign(kap, buildItem('h', kap.type, 3, 38, RAR[3].m), {aid: 'h1', name: 'Kapuze +3'});
      meta.armory = [mk(W), mk('chitin'), mk('auge'), kap]; meta.take = meta.armory.map(i => i.aid); meta.soulOwn = [W, 'chitin', 'auge'] }
    S.sagaDone = true; S.story = null;
    startRun(cls); P.tut = false; S.queue = [];
    const res = {cls, floor: 0, lvl: 0, killer: null, steps: 0, potionsUsed: 0, fights: 0, turns: 0, gold: 0, stuck: null, retreat: false};
    let last = '', same = 0;
    for (let step = 0; step < 6000; step++) {
      res.steps = step;
      window.__B = []; try { render() } catch (e) { window.__issues.push('render: ' + e.message + ' · ' + S.screen); break }
      __check('step');
      if (S.screen === 'end' || !P) break;
      const B = window.__B.filter(b => !b.dis);
      const sig = S.screen + '|' + (P && P.floor) + '|' + (P && P.hp) + '|' + (E ? E.hp : '') + '|' + B.map(b => b.label).join(',');
      if (sig === last) { if (++same > 40) { res.stuck = `${S.screen} · ${B.map(b=>b.label).join(' / ')}`; break } } else { same = 0; last = sig }
      const find = re => B.find(b => re.test(b.label));
      let pick = null;
      const sc = S.screen;
      if (sc === 'combat') {
        const low = P.hp < maxHp() * .35;
        if (low && P.potions > 0) { pick = find(/^Heiltrank/); if (pick) res.potionsUsed++ }
        const intent = ((document.querySelector('.intent') || {}).textContent || '');
        const danger = /großen|gewaltig|holt aus|Atem|Kriegsschrei|saugt|Schlag/.test(intent) && !E.stun;
        if (!pick && danger && (P.cls === 'krieger' || P.hp < maxHp() * .6)) pick = find(/^Abwehren/);
        if (!pick && P.cd === 0) {
          const sk = B.find(b => b.label === CLS[P.cls].skill.name);
          if (P.cls === 'magier' && (P.ovl || 0) < 2 && !E.shield && E.type !== 'kampf' && P.hp > maxHp() * .5) pick = null; else pick = sk;
        }
        if (!pick) pick = find(/^Angriff/);
        res.turns++;
      } else if (sc === 'loot') {
        const it = S.item, cur = P[SK[it.slot]];
        const better = !cur || it.r > cur.r || (it.r === cur.r && ((it.atk||0)+(it.def||0)*1.5+(it.hp||0)/4) > ((cur.atk||0)+(cur.def||0)*1.5+(cur.hp||0)/4));
        pick = better ? find(/^Anlegen/) : (find(/^Einpacken/) || find(/^Liegen lassen/));
        if (!pick) pick = find(/^Liegen lassen/) || B[B.length - 1];
      } else if (sc === 'doors') {
        if (P.hp < maxHp() * .55 && P.kindling > 0 && P.fireF !== P.floor) { if (!S.fireOpen) pick = find(/Lagerfeuer anzünden/); else pick = find(/^Ausruhen/) }
        if (!pick && S.fireOpen) pick = find(/^Doch nicht/);
        if (!pick) pick = find(/Zum Torwächter|^Weitergehen|^⤵ Weiter im Seitengang/);
        if (!pick) { const mk = B.filter(b => /^Karte /.test(b.label)); if (mk.length) pick = mk[Math.floor(Math.random() * mk.length)] }
        if (!pick && P.fork) { const fk = B.filter(b => /^[⚔❖◆⚖☠▣⇣⌘☾] /.test(b.label) && !b.dis && !(/Versiegelte/.test(b.label) && !(P.keys > 0))); pick = fk.length ? fk[Math.floor(Math.random() * fk.length)] : null }
      } else if (sc === 'room') {
        const opts = B.filter(b => !/Hochklettern|Förderkorb|herausfordern|wecken/.test(b.label));
        const pa = find(/Prüfung annehmen/); if (pa && P.hp > maxHp() * .7) pick = pa; else
        pick = (opts.length ? opts[Math.floor(Math.random() * opts.length)] : B[0]);
      } else if (sc === 'perks') {
        pick = B[Math.floor(Math.random() * B.length)];
      } else if (sc === 'climbpick') {
        pick = find(/Nichts davon|Fertig/);
      } else if (sc === 'inv') {
        pick = find(/^Zurück/);
      } else {
        pick = B[0];
      }
      if (!pick) { res.stuck = `kein Button · ${sc} · ${window.__B.map(b => b.label + (b.dis ? '(aus)' : '')).join(' / ')}`; break }
      if (sc === 'combat' && !E) { }
      const fBefore = P.floor;
      try { pick.fn() } catch (e) { window.__issues.push(`Aktion "${pick.label}" auf ${sc}, Etage ${P && P.floor}: ${e.message}`); break }
      if (sc === 'combat' && !E && P) res.fights++;
    }
    const x = S.end || {};
    res.floor = x.floor != null ? x.floor : (P ? P.floor : 0);
    res.lvl = x.lvl || (P ? P.lvl : 0);
    res.killer = x.recap ? x.recap.killer : null;
    res.retreat = !!x.retreat;
    res.gold = x.goldHome || 0; res.tot = x.tot || 0;
    if (!S.end && !res.stuck) res.stuck = 'Lauf ohne Ende abgebrochen (6000 Schritte) · ' + S.screen;
    return res;
  };
  return true;
}
"""

CONTENT_JS = r"""
() => {
  const out = [], err = (w, e) => out.push(`${w}: ${e && e.message || e}`);
  const fs = window.__files;
  meta.tut = true; meta.frost = 1; meta.endWon = 1; meta.vurm = 1; meta.wk = {grinna:1, sorvald:1, chor:1, glut:1, erlo:1, zwill:1, orden:1, echo:1};
  const fresh = (cls, f) => { startRun(cls); P.tut = false; S.queue = []; P.floor = f; P.gold = 5000; P.keys = 3; P.kindling = 2; P.bells = 1; };
  const scan = w => { try { window.__B = []; render() } catch (e) { err(w + ' render', e); return }
    const t = document.body.innerText; const m = t.match(/.{0,50}(NaN|undefined|\[object Object\]).{0,30}/); if (m) out.push(`${w}: Text "${m[0]}"`);
    for (const im of document.querySelectorAll('.art img')) { const s = im.getAttribute('src'); if (s && !fs.includes(s)) out.push(`${w}: Bild fehlt ${s}`) }
    if (window.__EN) { deChk(w, t); deNodes(w) } };
  // Englisch: sichtbare Zeilen mit deutschen Wörtern oder Umlauten melden (jede Zeile nur einmal)
  const DE_RX = /(^|[^A-Za-zÄÖÜäöüß])(der|das|und|nicht|mit|dein|deine|du|ist|ein|eine|auf|für|Etage|Gegner|Schaden|Angriff|Runde|Trank|Splitter|Abstieg|zurück|wird|sich|bei|nach|noch|oder|ich|wir|sie|dich|dir|mich|hast|bist|kein|keine|Lager|Weiter|Zurück)([^A-Za-zÄÖÜäöüß]|$)|[äöüßÄÖÜ]/, deSeen = new Set();
  const DESET = new Set(window.__DESET || []);
  const deNodes = w => { const tw = document.createTreeWalker(document.body, 4); let n; while ((n = tw.nextNode())) { const el = n.parentElement; if (!el || el.closest('script,style,textarea') || !el.offsetParent && el.tagName !== 'BODY') continue; const x = n.nodeValue.trim().replace(/^[„“”"]|[„“”"]$/g, ''); if (x && DESET.has(x) && !deSeen.has(x)) { deSeen.add(x); out.push(`${w}: deutsch (Quelltext) "${x.slice(0, 120)}"`) } } };
  const deChk = (w, t) => { for (const l of String(t).split('\n')) { const x = l.trim(); if (x.length > 2 && DE_RX.test(x.replace(/\bCode [a-z0-9]+-\d+/g, '')) /* zufälliger Startwert, kann „das“ enthalten */ && !deSeen.has(x)) { deSeen.add(x); out.push(`${w}: deutsch "${x.slice(0, 120)}"`) } } };
  // Lagersprüche (Nicken) im Lager anzeigen, auf frischem Stand
  if (window.__EN) { const _m = JSON.stringify(meta); meta.intro = true; meta.share = false;
  if (window.__EN) for (const [w, t] of [...Object.values(RB), ...RAMB, ['Hild', 'Ohne Waffe runter? Komm in die Schmiede, bevor du das nochmal machst. Ich hab immer was Grobes da.'], ['Varga', 'Der Anfang ist das Schwerste. Danach wird es nur noch gefährlicher. Aber du weißt dann, warum.']]) { P = null; meta.react = {w, t}; S.screen = 'hub'; S.hubTab = 'abstieg'; S.sub = {abstieg: 'los'}; try { window.__B = []; render() } catch (e) { err('Lagerspruch', e) } deChk('Lagerspruch ' + w, (document.querySelector('.react') || {}).innerText || ('fehlt (' + S.screen + ' ' + (S.story && S.story.id) + '): ' + t)) }
  for (const k in meta) delete meta[k]; Object.assign(meta, JSON.parse(_m)); P = null; S.screen = 'hub' }
  // Ereignisse
  for (let i = 0; i < EVENTS.length; i++) if (EVENTS[i]) for (const f of [6, 18, 33]) { fresh('krieger', f); try { EVENTS[i]() } catch (e) { err(`Ereignis ${i} (Etage ${f})`, e); continue } scan(`Ereignis ${i} (Etage ${f})`);
    if (S.screen === 'room' && S.room) for (const o of S.room.opts()) { if (!o || o.dis) continue; fresh('krieger', f); try { EVENTS[i](); const o2 = S.room.opts().find(x => x && x.l === o.l); if (o2) o2.fn() } catch (e) { err(`Ereignis ${i} Option "${String(o.l).replace(/<[^>]+>/g,'')}"`, e) } scan(`Ereignis ${i} → ${String(o.l).replace(/<[^>]+>/g,'').slice(0,30)}`) } }
  // Zusatzantworten je Kampfstil (kl): die anderen drei Kampfstile, nur was der Krieger nicht sieht
  for (let i = 0; i < EVENTS.length; i++) if (EVENTS[i]) { const see = cls => { fresh(cls, 18); EVENTS[i](); return S.screen === 'room' && S.room ? S.room.opts().filter(Boolean).map(o => o.l) : [] }; try { const kr = see('krieger'); for (const cls of ['klinge', 'magier', 'blut']) for (const l of see(cls).filter(l => !kr.includes(l) && !/<|\d/.test(l))) { see(cls); scan(`Ereignis ${i} (${cls})`); const o = S.room.opts().find(x => x && x.l === l); if (o && !o.dis) { o.fn(); scan(`Ereignis ${i} (${cls}) → ${l}`) } } } catch (e) { err(`Ereignis ${i} (Kampfstile)`, e) } }
  // Räume
  for (const k of ['haendler','tresorTuer','wurm','grab','koenig','pruefung']) { fresh('blut', k==='koenig'?20:k==='grab'?14:8); try { ({haendler:roomHaendler,tresorTuer:roomTresorTuer,wurm:roomWurm,grab:roomGrab,koenig:roomKoenig,pruefung:()=>{roomPruefung();S.room.opts()[0].fn();scan('Prüfer');E.hp=0;win();next()}})[k]() } catch (e) { err('Raum ' + k, e) } scan('Raum ' + k) }
  fresh('klinge', 8); try { roomNest(); scan('Wurmnest'); brutFight(false); scan('Brutmutter') } catch (e) { err('Wurmnest', e) }
  // Bosse und Ersatz-Wächter
  for (let f = 5; f <= 50; f += 5) for (const ev of [false, true]) { fresh('magier', f); P.ngp = ev; try { startCombat('boss'); scan(`Boss Etage ${f}${ev ? ' (Ersatz)' : ''}`); if (!isFinite(E.hp) || !isFinite(E.atk)) out.push(`Boss Etage ${f}: Werte ${E.hp}/${E.atk}`); for (const m of (E.mechs || [])) { try { doMech(m) } catch (e) { err(`Mechanik ${m} Etage ${f}`, e) } } E.hp = 0; win(); } catch (e) { err(`Boss Etage ${f}${ev ? ' Ersatz' : ''}`, e) } }
  for (let f = 5; f <= 45; f += 5) { const mb = meta.beast, me = meta.evk; try { fresh('krieger', f); meta.beast = {}; meta.evk = {}; /* ohne Ersatz-Wächter, sonst vergleicht der Test zwei verschiedene */ startCombat('boss'); const n = {hp: E.maxHp, at: E.atk}; fresh('krieger', f); meta.beast = {}; meta.evk = {}; P.awake = f; startCombat('boss'); scan(`Erwacht Etage ${f}`);
    if (!E.awkSelf || E.maxHp < n.hp * 1.5 || E.atk <= n.at) out.push(`Erwacht Etage ${f}: kaum stärker (LP ${n.hp} → ${E.maxHp}, Angriff ${n.at} → ${E.atk})`);
    E.hp = Math.round(E.maxHp * .4); P.hp = maxHp(); enemyTurn(); if (!E.awk2) out.push(`Erwacht Etage ${f}: zweite Phase fehlt`); scan(`Erwacht Etage ${f}, zweite Phase`) } catch (e) { out.push(`Erwacht Etage ${f}: ${e.message}`) } meta.beast = mb; meta.evk = me }
  for (const f of [5, 10, 20, 40]) { try { fresh('krieger', f); P.baseAtk = 5000; P.baseHp = 900; startCombat('boss'); const pct = E.atk / maxHp(); scan(`Überlegener Spieler Etage ${f}`);
    if (!E.adapt || pct < .2) out.push(`Boss Etage ${f}: passt sich nicht an (Angriff ${Math.round(pct * 100)} % der LP)`) } catch (e) { out.push(`Boss-Anpassung Etage ${f}: ${e.message}`) } }
  // Wunde hängt am Wächter: Krags Wunde (auch im alten Format) trifft weder Ersatz noch Erwachten und bleibt für Krag
  { const mb = meta.beast, me = meta.evk, mg = meta.gw; try { for (const w0 of [{f: 10, n: 'Goblinhäuptling Krag', p: .35}, {'Goblinhäuptling Krag': .35}]) {
    const go = (awk, ngp) => { fresh('krieger', 10); meta.beast = {}; meta.evk = {}; P.awake = awk ? 10 : 0; P.ngp = ngp; startCombat('boss'); return E.hp / E.maxHp };
    fresh('krieger', 10); meta.gw = JSON.parse(JSON.stringify(w0)); 
    const r = {ersatz: go(false, true), erwacht: go(true, false), krag: go(false, false)};
    if (r.ersatz < 1 || r.erwacht < 1 || Math.abs(r.krag - .65) > .02) out.push('Wunde trifft den Falschen: ' + JSON.stringify(r));
    E.hp = 0; win(); if (go(false, false) < 1) out.push('Wunde bleibt nach dem Sieg') } } catch (e) { err('Wunde', e) } meta.beast = mb; meta.evk = me; meta.gw = mg }
  // Elites und normale Gegner pro Gebiet
  for (const f of [3, 13, 23, 33, 43]) for (const t of ['kampf', 'elite']) { fresh('krieger', f); try { startCombat(t); scan(`${t} Etage ${f}`); for (let i = 0; i < 6 && E; i++) act(i % 3 ? 'atk' : 'skill'); } catch (e) { err(`${t} Etage ${f}`, e) } }
  // Fähigkeiten in allen Seltenheiten
  for (const cls of Object.keys(CLS)) for (const p of PERKS) for (let r = 0; r < 4; r++) { fresh(cls, 12); try { const m = PR[r].m; const pv = p.pv(m); if (/NaN|undefined/.test(pv)) out.push(`Fähigkeit ${p.n} (${cls}, r${r}) Vorschau: ${pv}`); p.f(m); const c = p.cur ? p.cur() : ''; if (/NaN|undefined/.test(c)) out.push(`Fähigkeit ${p.n} (${cls}) Anzeige: ${c}`); if (!isFinite(atk()) || !isFinite(maxHp()) || !isFinite(def())) out.push(`Fähigkeit ${p.n} (${cls}, r${r}) zerstört Werte`) } catch (e) { err(`Fähigkeit ${p.n} (${cls})`, e) } }
  // Unikate, Narben, Sets
  for (const id in UNIQ) { fresh('klinge', 15); try { const it = makeUnique(id); equip(it); startCombat('kampf'); for (let i = 0; i < 5 && E; i++) act('atk'); scan('Unikat ' + id) } catch (e) { err('Unikat ' + id, e) } }
  for (const id in SCARS) { fresh('krieger', 10); try { P.scars = [id]; scan('Narbe ' + id); startCombat('kampf'); act('atk') } catch (e) { err('Narbe ' + id, e) } }
  for (const id in SETS) { fresh('krieger', 20); try { for (const [k, sl] of [['weapon','w'],['armor','a'],['helm','h'],['gloves','g'],['jewel','j']]) { P[k] = genItem(1, 1, null, ['w','a','h','g','j'].filter(x => x !== sl)); P[k].set = id } scan('Set ' + id); if (!isFinite(maxHp()) || !isFinite(drP())) out.push('Set ' + id + ' Werte kaputt') } catch (e) { err('Set ' + id, e) } }
  // Probelauf je Kampfstil: ganz durchspielen, einmal fallen, Fortschritt darf sich nicht ändern
  for (const id in DEMO) { P = null; const st = () => JSON.stringify(['essence', 'gold', 'runs', 'deaths', 'kills', 'best', 'gw', 'beast', 'armory', 'classes'].map(k => meta[k])); try { const b0 = st(); demoGo(id); for (let i = 0; i < 300 && P; i++) { scan('Probelauf ' + id + ' ' + S.screen + ' Etage ' + P.floor);
    if (S.screen === 'doors') advance(); else if (S.screen === 'room') S.room.opts()[0].fn(); else if (S.screen === 'perks') { const c = S.choices[0]; P.perks.push(c.id); PK(c.id).f(PR[c.r].m); next() } else if (S.screen === 'combat') { if (P.floor === 4 && !P.demoF) P.hp = -5, checkDeath(); act(P.cd === 0 && i % 2 ? 'skill' : 'atk') } else if (S.screen === 'story') { const e = STORIES[S.story.id].end(); if (st() !== b0) out.push(`Probelauf ${id}: Fortschritt verändert`); e[e.length - 1].fn() } else { out.push(`Probelauf ${id}: unerwarteter Bildschirm ${S.screen}`); break } }
    if (P) out.push(`Probelauf ${id}: kommt nicht ans Ende`) } catch (e) { err('Probelauf ' + id, e) } }
  // Storyszenen (alle Seiten) und eingeblendete Sprüche
  for (const id in STORIES) { P = null; try { storyPages(id); const n = STORIES[id].p().length; for (let i = 0; i < n; i++) { S.story.i = i; scan('Story ' + id + ' Seite ' + (i + 1)) } } catch (e) { err('Story ' + id, e) } }
  // Tor nach dem Wächter, Tod und Rückkehr nach oben
  for (const f of [5, 25, 45]) { fresh('krieger', f); try { showGate(); scan('Tor Etage ' + f) } catch (e) { err('Tor Etage ' + f, e) } }
  // Englisch: Todestipps für jede Sonderform (erwachte Wächter, Siegel, Kammern, Probe-Abstiege)
  if (window.__EN) { const V = [...Object.keys(AWKH).map(k => ['awk', k]), ...Object.keys(SIGH).map(k => ['sig', k]), ...Object.keys(KAMH).map(k => ['kam', k]), ...Object.keys(PRBL).map(k => ['probe', k])];
    for (const [ty, k] of V) { fresh('krieger', 10); try { startCombat('kampf'); if (ty === 'awk') { E.awk = 1; E.awkM = k } else if (ty === 'sig') E.sig = k; else if (ty === 'kam') E.kam = k; else P.probe = k; P.hp = 0; endRun(false); scan('Todestipp ' + ty + ' ' + k) } catch (e) { err('Todestipp ' + ty + ' ' + k, e) } } }
  for (const ret of [false, true]) for (const f of [4, 22]) { fresh('klinge', f); try { startCombat('kampf'); P.hp = ret ? P.hp : 0; endRun(ret); scan((ret ? 'Hochgeklettert' : 'Tod') + ' Etage ' + f) } catch (e) { err((ret ? 'Hochgeklettert' : 'Tod') + ' Etage ' + f, e) } }
  if (window.__EN) for (const k in MOM) for (const [t, w] of MOM[k]) deChk('Spruch ' + k, nmAll(t) + ' — ' + nmEN(w));
  S.story = null;
  // Bilder aller IMG-Einträge
  for (const k in IMG) if (!fs.includes('img/' + k + '.webp')) out.push('IMG-Eintrag ohne Datei: ' + k);
  // Lagerbildschirme
  // Chronik: jeden Eintrag jedes Kapitels einzeln anzeigen
  if (window.__EN) { const _l = meta.lore; meta.lore = Object.keys(LORE); const CA = chapAll(); for (let c = 0; c < CA.length; c++) for (let i = 0; i < CA[c][1].length; i++) { P = null; S.screen = 'chronik'; S.sketch = 0; S.chrC = c; S.chrI = i; try { window.__B = []; render(); txDom(document.body) } catch (e) { err('Chronik ' + CA[c][0], e) } deChk('Chronik ' + CA[c][0] + ' ' + (i + 1), document.querySelector('#scene').innerText) } meta.lore = _l; S.chrC = null }
  for (const sc of ['hub','forge','guild','bounty','quests','chronik','settings','ranks','beast']) { P = null; S.screen = sc; try { window.__B = []; render() } catch (e) { err('Lager ' + sc, e) } const t = document.body.innerText; const m = t.match(/.{0,50}(NaN|undefined|\[object Object\]).{0,30}/); if (m) out.push(`Lager ${sc}: Text "${m[0]}"`); if (window.__EN) deChk('Lager ' + sc, t) }
  // Alle Bereiche und Tätigkeiten im Lager, mit weit fortgeschrittenem Spielstand (Unikate, Trophäen, Ankerkette offen)
  { const keep = meta; meta = JSON.parse(JSON.stringify(meta)); Object.assign(meta, {tut: true, intro: true, share: false, runs: 40, best: 52, rank: 4, bosses: 20, kills: 90, camp: 3, gold: 9000, essence: 900, endWon: 1, chain: 0, brutK: 1, torvik: 1, tabsV: 1, tabs: {vorb: 1, lager: 1, wissen: 1}, classes: ['krieger'], mats: {m0: 20, m1: 20, m2: 20, m3: 20, m4: 20, kern: 9, wurm: 9, glied: 1}, uniq: ['grinna'], troph: {grinna: 2}, relics: Object.keys(RELIC).slice(0, 2)});
    P = null; const it = forgeItem('w', 'schwert', 2, 3); it.aid = 'x1'; it.tier = 2; const a2 = forgeItem('a', Object.keys(AT)[0], 1, 1); a2.aid = 'x2'; a2.tier = 1; meta.armory = [it, a2]; meta.take = ['x1'];
    for (const [a] of CAREA) for (const [u] of campSubs(a)) for (const v of [0, 1]) { try { campGo(a, u); if (v) { S.refSel = u === 'veredeln' ? 'x1' : null; S.armSel = 'x1'; S.armPick = u === 'schmelzen' ? ['x2'] : []; S.relO = 1; S.upInfo = S.clsInfo = true } SCR[S.screen](); campNav(); if (window.__EN) { try { txDom(document.body) } catch (e) {} deChk(`Lager ${a}/${u}`, document.body.innerText) }; document.querySelector('#actions').innerHTML = '' } catch (e) { err(`Lager ${a}/${u}`, e) } }
    S.relO = 0; S.upInfo = S.clsInfo = false; S.refSel = S.armSel = null; S.armMulti = false; S.armPick = []; S.sub = {}; meta = keep; }
  return out;
}
"""

async def main():
    files = []
    for d in ['img', 'sfx', 'mus']:
        files += [f'{d}/{f}' for f in os.listdir(os.path.join(ROOT, d))]
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
        pg = await b.new_page(viewport={'width': 420, 'height': 900}, locale='en-US' if EN else 'de-DE')
        await pg.add_init_script("try{localStorage.setItem('tally_lang','%s')}catch(e){}" % ('en' if EN else 'de'))
        perr = []
        pg.on('pageerror', lambda e: perr.append(str(e)[:300]))
        async def h(route):
            u = route.request.url.replace('https://riss.test/', '').split('?')[0]
            f = os.path.join(ROOT, GAME) if u in ('', '__game.html') else os.path.join(ROOT, u)
            if os.path.isfile(f):
                await route.fulfill(path=f)
            else:
                await route.fulfill(status=404 if not os.path.exists(f) else 204, body='')
        await pg.route('https://riss.test/**', h)
        print(f'Spiel: {os.path.join(ROOT, GAME)}')
        await pg.goto('https://riss.test/__game.html')
        await pg.wait_for_timeout(800)
        await pg.evaluate(f'window.__files={json.dumps(files)}')
        if 'frost' in sys.argv: await pg.evaluate('window.__frost=1')
        if EN: await pg.evaluate('d => { window.__EN = 1; window.__DESET = d }', de_texte())
        await pg.evaluate(BOT_JS)

        print('=== INHALTSTEST ===')
        res = await pg.evaluate(CONTENT_JS) if CONTENT else []
        await pg.evaluate(BOT_JS)
        for r in res[:200 if EN else 80]:
            print(' -', r)
        print(f'  {len(res)} Auffälligkeiten' if res else '  alles sauber')

        print(f'\n=== BOT-SIMULATION ({RUNS} Abstiege pro Klasse, Profil {PROF}) ===')
        allres = {}
        for cls in ['krieger', 'klinge', 'magier', 'blut']:
            rs = []
            for i in range(RUNS):
                try:
                    rs.append(await pg.evaluate(f"__runOne('{cls}', '{PROF}')"))
                except Exception as e:
                    perr.append(f'{cls} Lauf {i}: {str(e)[:200]}')
            allres[cls] = rs
            if 'report' in sys.argv:
                rep = await pg.evaluate("(()=>{try{return rlReport()}catch(e){return 'ERR '+e.message}})()")
                print(f'--- Bericht letzter {cls}-Run (Auszug) ---'); print(rep.split('=== Automatische Prüfung ===')[-1][:3000])
            fl = sorted(r['floor'] for r in rs)
            if not fl:
                continue
            killers = {}
            for r in rs:
                if r['killer']:
                    killers[r['killer']] = killers.get(r['killer'], 0) + 1
            top = sorted(killers.items(), key=lambda x: -x[1])[:5]
            stuck = [r['stuck'] for r in rs if r['stuck']]
            print(f"\n{cls}: Etage Ø {sum(fl)/len(fl):.1f} · Median {fl[len(fl)//2]} · max {fl[-1]} · Stufe Ø {sum(r['lvl'] for r in rs)/len(rs):.1f} · Splitter Ø {sum(r.get('tot',0) for r in rs)/len(rs):.0f}")
            print('   Etagen-Verteilung:', ' '.join(f'{a}-{a+4}:{sum(1 for f in fl if a<=f<a+5)}' for a in range(0, 51, 5) if any(a<=f<a+5 for f in fl)))
            print('   Häufigste Todesursachen:', ', '.join(f'{k} ({v})' for k, v in top))
            if stuck:
                print('   HÄNGT FEST:', len(stuck), '×', stuck[0][:200])
        issues = await pg.evaluate('window.__issues')
        print('\n=== FEHLERWÄCHTER ===')
        uniq = list(dict.fromkeys(issues + perr))
        for i in uniq[:60]:
            print(' -', i)
        print(f'  {len(uniq)} Auffälligkeiten' if uniq else '  keine Fehler, keine kaputten Werte')
        json.dump(allres, open(os.path.join(tempfile.gettempdir(), 'sim_last.json'), 'w'))
        await b.close()
        nstuck = sum(1 for rs in allres.values() for r in rs if r['stuck'])
        fail = len(res) + len(uniq) + (nstuck if STRICT else 0)
        print(f'\n=== ERGEBNIS: {"FEHLER" if fail else "OK"} · Inhaltstest {len(res)} · Fehlerwächter {len(uniq)} · festhängende Bots {nstuck}{"" if STRICT else " (nur Hinweis)"} ===')
        return 1 if fail else 0

sys.exit(asyncio.run(main()))
