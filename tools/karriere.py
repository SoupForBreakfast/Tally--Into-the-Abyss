#!/usr/bin/env python3
"""TALLY Karriere-Prüfstand: Wie viele Abstiege braucht ein neuer Spielstand bis zum Namenlosen?

Anders als sim.py und balance.py (feste Lagerstufe je Abstieg) spielt der Bot hier ganze Spielstände:
leerer Speicher, Abstieg für Abstieg, dazwischen Training, Lagerausbau, Schmiede, Waffenkammer und Vorräte.
Eine Karriere endet, wenn das Namenlose fällt oder nach MAX Abstiegen.

Aufruf: python3 tools/karriere.py [karrieren] [klasse] [profi|mittel|neuling] [max=30] [hilfe=0] [json=pfad]
Umgebungsvariablen wie in sim.py (TALLY_ROOT, TALLY_GAME, CHROMIUM_PATH).
hilfe=20 schwächt alle Gegner für den Bot um 20 %. So lässt er sich an echten Läufen eichen (hilfe=25 auf 10e33bf: Median 5 Abstiege, Heiko brauchte dort 4).
Der Bot ist kein Mensch: Aussagekräftig ist vor allem der Vergleich zweier Spielstände (TALLY_ROOT auf eine ältere Fassung).
"""
import asyncio, os, sys, json, re
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('TALLY_ROOT', os.path.dirname(HERE))
GAME = os.environ.get('TALLY_GAME', 'dev/riss.html')
ARG = sys.argv[1:]
N = next((int(a) for a in ARG if a.isdigit()), 6)
CLS = next((a for a in ARG if a in ('krieger', 'klinge', 'magier', 'blut')), 'krieger')
PERS = next((a for a in ARG if a in ('profi', 'mittel', 'neuling')), 'profi')
MAX = int(next((a[4:] for a in ARG if a.startswith('max=')), 30))
HILFE = int(next((a[6:] for a in ARG if a.startswith('hilfe=')), 0))
OUT = next((a[5:] for a in ARG if a.startswith('json=')), None)
POLICY_JS = re.search(r'POLICY_JS = r"""(.*?)"""', open(os.path.join(HERE, 'balance.py'), encoding='utf-8').read(), re.S).group(1)

KAR_JS = r"""
() => {
  window.__B = []; window.__iss = [];
  const _btn = window.btn;
  window.btn = function(par, label, fn, o = {}) { const b = _btn(par, label, fn, o); window.__B.push({label: String(label).replace(/<[^>]+>/g, ''), fn, dis: !!o.dis}); return b };
  window.sayQ = () => {}; window.smp = () => {}; try { AU.on = false } catch (e) {}
  const draw = () => { window.__B = []; render(); return window.__B.filter(b => !b.dis) };
  const has = re => window.__B.find(b => !b.dis && re.test(b.label));
  const click = re => { draw(); const b = has(re); if (b) b.fn(); return !!b };
  const powWith = it => { const k = SK[it.slot], o = P[k]; P[k] = it; const v = gearPow(); P[k] = o; return v };

  /* ---- Lager ---- */
  const itemVal = it => ((it.atk || 0) * 3 + (it.def || 0) * 3 + (it.hp || 0) * .6 + (it.crit || 0) + (it.ls || 0) * 2) * (1 + it.r * .1);
  window.__camp = (cls) => {
    for (let i = 0; i < 500; i++) {   // Erzählseiten, Ränge und Narben wegklicken
      S.hubTab = 'abstieg'; S.sub = {}; draw(); if (S.screen === 'hub') break;
      const b = has(/./); if (!b) return 'Lager hängt: ' + S.screen; (S.screen === 'story' && has(/^Heute nicht/) || b).fn();
    }
    if (S.screen !== 'hub') return 'Lager hängt: ' + S.screen;
    try { if (kerbOpen()) kerbClaimAll() } catch (e) {}
    if (tabOn('lager')) {
      for (let i = 0; i < 5; i++) { S.screen = 'hub'; S.hubTab = 'lager'; if (!click(/^Spende an Varga/)) break }
      if ((meta.camp || 0) >= 1) { S.screen = 'hub'; S.hubTab = 'lager'; }
      const c = meta.camp || 0, need = c < CAMP.length ? campCost(c) : 0, matsOk = c < CAMP.length && Object.keys(CAMP[c].m || {}).every(k => ((meta.mats || {})[k] || 0) >= CAMP[c].m[k]);
      const spar = matsOk && (meta.gold || 0) > need * .5;   // kurz vor dem nächsten Ausbau wird gespart
      // Schmieden: beste bezahlbare Waffe und Rüstung, wenn sie besser wäre als alles Vorhandene
      for (const [sl, ty] of [['w', CLS[cls].fav[0]], ['a', Object.keys(AT)[0]]]) {
        const own = Math.max(0, ...(meta.armory || []).filter(i => i.slot === sl).map(i => (i.tier != null ? i.tier : Math.floor((i.ilv || 0) / 10)) * 10 + i.r * 4));
        const t = Math.min(4, Math.floor((meta.best || 0) / 10));
        for (const q of [3, 2, 1]) { if (t * 10 + q * 4 <= own) break; S.screen = 'forge'; S.fSlot = sl; S.fType = ty; S.fMat = t; S.refSel = null; draw();
          const bs = window.__B.filter(b => ['Einfach', 'Mit Wächterkern', 'Meisterarbeit'][q - 1] === b.label.replace(/\d+ Gold$/, '').trim()), b = bs[bs.length - 1]; if (b && !b.dis) { b.fn(); break } }
      }
      S.fSlot = S.fType = null;
      // Waffenkammer: schwächste Teile einschmelzen, damit Platz bleibt; die zwei stärksten Plätze anlegen
      let A = (meta.armory || []).slice().sort((a, b) => itemVal(b) - itemVal(a));
      const best = []; for (const it of A) if (best.length < 2 && !best.some(x => x.slot === it.slot)) best.push(it);
      const w = A.find(i => i.slot === 'w'); if (w && !best.includes(w)) best[1] = w;
      const junk = A.filter(i => !best.includes(i) && !i.soul && !i.uq && !i.memento).slice(1);
      meta.take = best.map(i => i.aid);
      if (junk.length) { S.screen = 'armory'; S.armMulti = true; S.armPick = junk.map(i => i.aid); click(/^Markierte einschmelzen/); S.armMulti = false; S.armPick = [] }
      meta.take = best.map(i => i.aid);
      if (!spar) for (const it of best) for (let i = 0; i < 3; i++) { S.screen = 'forge'; S.refSel = it.aid; if (!click(it.slot === 'a' ? /^Veredeln: \+\d+ LP/ : /^Veredeln: \+4 % Krit/)) break }
      S.refSel = null; S.screen = 'hub'; S.hubTab = 'vorb'; S.sub = {vorb: 'vorrat'}; draw(); for (const b of window.__B.slice()) if (!b.dis && (typeof HILDB !== 'undefined') && HILDB.some(h => h.t === b.label)) { const h = HILDB.find(h => h.t === b.label), cn = CAMP[c] && CAMP[c].m && CAMP[c].m[h.m]; if (!cn || (meta.mats[h.m] || 0) - h.n >= cn) b.fn() }
    }
    if (tabOn('vorb')) {
      const W = {str: .35, vit: .8, def: 1, crit: .7, trank: 1.2, seele: 1.5, gier: 1.6, glueck: 1.8, wahl: 2};
      for (let i = 0; i < 60; i++) { const c = UPG.filter(u => ul(u.id) < u.max && u.cost(ul(u.id)) <= meta.essence).sort((a, b) => a.cost(ul(a.id)) * W[a.id] - b.cost(ul(b.id)) * W[b.id])[0]; if (!c) break;
        S.screen = 'hub'; S.hubTab = 'vorb'; S.sub = {vorb: 'training'}; if (!click(new RegExp('^' + c.name + ' \\d'))) break }
      for (const re of [/^Heiltrank \d/, /^Heiltrank \d/, /^Zunder \d/, /^Zunder \d/, /^Segen des Ordens/, /^Schleifstein/]) { S.screen = 'hub'; S.hubTab = 'vorb'; S.sub = {vorb: 'vorrat'}; click(re) }
      if (unl('start') && !meta.sg) meta.sg = 'perk';
    }
    S.screen = 'hub'; S.hubTab = 'abstieg'; S.sub = {abstieg: 'ziele'}; draw();
    const nx = RANG[(meta.rank || 0) + 1]; if (nx && meta.best >= nx.f && nx.f < 50 && has(/^Rangprüfung/)) S.trial = true;   // die letzte Prüfung (Namenloses als Prüfer) erst nach dem ersten Sieg
    return null;
  };

  /* ---- Ein Abstieg ---- */
  window.__run = (cls) => {
    startRun(cls); P.tut = false; const res = {floor: 0, turns: 0, steps: 0, b: {}}; let last = '', same = 0, cf = null;
    const skipRe = /Weitergehen|Weiter$|Ignorieren|Liegen lassen|Ablehnen|Nicht anfassen|Vorbeigehen|Zurück/;
    for (let st = 0; st < 12000; st++) {
      res.steps = st; let B; try { B = draw() } catch (e) { window.__iss.push('render ' + S.screen + ': ' + e.message); res.stuck = 1; break }
      if (S.screen === 'end' || !P) break;
      const sc = S.screen, sig = sc + '|' + P.floor + '|' + P.hp + '|' + (E ? E.hp : '') + '|' + P.gold + '|' + B.map(b => b.label).join(',');
      if (sig === last) { if (++same > 60) { res.stuck = sc + ' · ' + B.map(b => b.label).join(' / '); break } } else { same = 0; last = sig }
      const tx = document.body.textContent, m = /NaN|undefined|\[object Object\]/.test(tx) && tx.match(/.{0,50}(NaN|undefined|\[object Object\]).{0,30}/); if (m) window.__iss.push('Text: ' + m[0] + ' · ' + sc + ' Etage ' + P.floor);
      const f = re => B.find(b => re.test(b.label)), any = a => a[Math.floor(Math.random() * a.length)], hpQ = P.hp / maxHp();
      let p = null;
      if (sc === 'combat') {
        if (window.__hilfe && cf !== E) { const h = 1 - window.__hilfe / 100; E.atk = Math.round(E.atk * h); if (E.atk0) E.atk0 = Math.round(E.atk0 * h); E.maxHp = Math.round(E.maxHp * h); E.hp = Math.max(1, Math.round(E.hp * h)) }
        if (E.type === 'boss' && cf !== E) { res.b[P.floor] = E.name + ' ' + E.maxHp + '/' + E.atk + ' · ich ' + atk() + '/' + maxHp() }
        cf = E;
        res.turns++; p = f(/Durchschlagen/) || window.__pol(f, B);
        if (!p && hpQ < .4 && P.potions > 0) p = f(/^Heiltrank/);
        const it = ((document.querySelector('.intent') || {}).textContent || '');
        if (!p && /großen|gewaltig|holt aus|Atem|Kriegsschrei|saugt|Schlag/.test(it) && !E.stun && (cls === 'krieger' || hpQ < .6)) p = f(/^Abwehren/);
        if (!p && P.cd === 0) p = B.find(b => b.label === CLS[P.cls].skill.name);
        if (!p) p = f(/^Angriff/);
      } else if (sc === 'loot') {
        const it = S.item, cur = P[SK[it.slot]]; let up = !cur; if (cur && cur !== it) up = powWith(it) * (1 + .05 * it.r) > gearPow() * (1 + .05 * cur.r);
        p = up ? f(/^Anlegen/) : (it.r >= 2 && f(/^Einpacken/)) || f(/^Liegen lassen/); if (!p) p = f(/^Weiter/) || f(/^Liegen lassen/) || B[0];
      } else if (sc === 'doors') {
        const boss = f(/Zum Torwächter/); if (hpQ < .8) p = f(/^Wunden verbinden/);
        if (!p && hpQ < (boss ? .75 : .5) && P.kindling > 0 && P.fireF !== P.floor) p = S.fireOpen ? f(/^Ausruhen/) : f(/Lagerfeuer anzünden/);
        if (!p && S.fireOpen) p = f(/^Doch nicht/);
        if (!p && hpQ < (boss ? .6 : .35) && P.potions > 0) p = f(/^Heiltrank trinken/);
        if (!p) p = boss || f(/^⤵ Weiter im Seitengang/) || f(/^Weitergehen/);
        if (!p) { let mk = B.filter(b => /^Karte /.test(b.label)); const saf = mk.filter(b => !/Elite|☠/.test(b.label)); if (hpQ < .6 && saf.length) mk = saf; p = any(mk) }
        if (!p) p = any(B.filter(b => /^[⚔❖◆⚖☠▣⇣⌘☾] /.test(b.label) && !(/Versiegelte/.test(b.label) && !(P.keys > 0))));
      } else if (sc === 'room' && S.roomKey === 'haendler' && P.shop) {
        const o = () => S.room.opts().filter(Boolean), buy = re => { const x = o().find(x => x.l && !x.dis && re.test(String(x.l).replace(/<[^>]+>/g, ''))); if (x) x.fn(); return !!x };
        for (let i = 0; i < 4 && P.potions < Math.min(potMax(), 4); i++) if (!buy(/^Heiltrank$/)) break;
        P.shop.its.forEach((it, i) => { if (P && !P.shop.sh.soldI.includes(i) && P.gold >= P.shop.sh.itemP[i] && powWith(it) > gearPow() * 1.08) { S.shopO = i + '@' + P.floor; roomHaendler(); buy(/^Kaufen und anlegen/) } });
        if (P.kindling < 2) buy(/^Zunder$/); buy(/^✦ Segen/); if (!P.potions) buy(/^Heiltrank$/);
        const x = o().filter(x => !x.tab && !x.dis); (x.find(x => skipRe.test(x.l)) || x[x.length - 1]).fn(); continue;
      } else if (sc === 'room') {
        if (P.qz) { const q = quizQ(P.qz.q[P.qz.i]); if (q && Math.random() < .85) p = B.find(b => b.label === String(q.a[0]).replace(/<[^>]+>/g, '')) }
        if (!p) { let o = B.filter(b => !/Hochklettern|Förderkorb|herausfordern|wecken/.test(b.label)); if (hpQ < .5) { const s = o.filter(b => skipRe.test(b.label)); if (s.length) o = s } p = any(o.length ? o : B) }
      } else if (sc === 'perks') {
        const g0 = gearPow(), r = S.choices.map(c0 => { const c = typeof c0 === 'string' ? {id: c0, r: 0} : c0, sv = P; let v = 1;   // Fähigkeit probeweise anwenden und Kampfkraft vergleichen
          try { P = JSON.parse(JSON.stringify(sv)); const pk = PK(c.id); P.perks.push(c.id); pk.f(PR[c.r].m); v = gearPow() / g0 } catch (e) {} P = sv; return v + .04 * (c.r || 0) + Math.random() * .06 }); p = B[r.indexOf(Math.max(...r))] || B[0];
      } else if (sc === 'gate') {
        p = f(/In den (Korb|Förderkorb) legen/) || f(/Seil verankern/);
        if (!p && hpQ < .35 && !P.potions && P.floor >= 10) p = f(/^Hochklettern|Mit dem Förderkorb hoch/);
        if (!p) p = f(/Tiefer hinab|Hinauf ins Lager/) || B[0];
      } else if (sc === 'climbpick') {
        const ks = ['weapon', 'armor', 'helm', 'gloves', 'jewel'].filter(k => P[k] && !P[k].soul).sort((a, b) => itemVal(P[b]) - itemVal(P[a])); const n = ks[0] && P[ks[0]].name; p = B.find(b => b.label === n) || f(/Nichts davon|Fertig/);
      } else if (sc === 'inv') p = f(/^Zurück/); else p = B[0];
      if (!p) { res.stuck = 'kein Knopf · ' + sc + ' · ' + window.__B.map(b => b.label).join(' / '); break }
      try { p.fn() } catch (e) { window.__iss.push(`"${p.label}" auf ${sc}, Etage ${P && P.floor}: ${e.message}`); res.stuck = 1; break }
    }
    const x = S.end || {}; res.floor = x.floor != null ? x.floor : (P ? P.floor : 0); res.tot = x.tot || 0; res.gold = meta.gold || 0; res.camp = meta.camp || 0; res.rank = meta.rank || 0;
    res.up = Object.assign({}, meta.up); res.killer = x.recap ? x.recap.killer : null; res.retreat = !!x.retreat; res.won = !!meta.endWon; res.mats = Object.assign({}, meta.mats); if (!S.end && !res.stuck) res.stuck = 'ohne Ende';
    try { clearRun() } catch (e) {} P = null; E = null; S.end = null; S.queue = []; S.screen = 'hub'; return res;
  };
  window.__fresh = (cls) => { localStorage.clear(); meta = defMeta(); meta.classes = [cls]; meta.tut = true; meta.intro = true; meta.share = 0; P = null; E = null; S = {screen: 'hub', queue: [], sagaDone: true}; saveMeta() };
}
"""


async def main():
    async with async_playwright() as p:
        kw = {'executable_path': os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
        b = await p.chromium.launch(**kw)
        ctx = await b.new_context(viewport={'width': 420, 'height': 900}, service_workers='block', locale='de-DE')
        pg = await ctx.new_page()
        perr = []
        pg.on('pageerror', lambda e: perr.append(str(e)[:300]))

        async def h(route):
            u = route.request.url
            f = os.path.join(ROOT, u.replace('https://tally.test/', '').split('?')[0])
            if u.startswith('https://tally.test/') and os.path.isfile(f) and not f.endswith('.mp3'):
                await route.fulfill(path=f)
            else:
                await route.abort()   # auch alles Fremde: Bot-Läufe dürfen nie als Laufbericht hochgehen
        await ctx.route('**/*', h)
        await pg.goto('https://tally.test/' + GAME)
        await pg.wait_for_timeout(800)
        await pg.evaluate(POLICY_JS, PERS)
        await pg.evaluate(KAR_JS)
        await pg.evaluate(f'window.__hilfe={HILFE}')
        al = []
        for i in range(N):
            await pg.evaluate(f"__fresh('{CLS}')")
            runs = []
            for _ in range(MAX):
                e = await pg.evaluate(f"__camp('{CLS}')")
                if e:
                    perr.append(e)
                    break
                r = await pg.evaluate(f"__run('{CLS}')")
                runs.append(r)
                if r['won']:
                    break
            al.append(runs)
            won = runs and runs[-1]['won']
            print(f"Karriere {i+1}: {'Namenloses im ' + str(len(runs)) + '. Abstieg' if won else 'nicht geschafft in ' + str(len(runs))} · Etagen " + ' '.join(str(r['floor']) + ('↑' if r['retreat'] else '') for r in runs) + f" · Lager {runs[-1]['camp'] if runs else 0} · Züge {sum(r['turns'] for r in runs)}", flush=True)
        w = sorted(len(r) if r and r[-1]['won'] else 999 for r in al)
        md = w[len(w) // 2]
        print(f"\n{CLS} · {PERS}: geschafft {sum(x < 999 for x in w)}/{len(w)} · Median {md if md < 999 else '>' + str(MAX)} Abstiege · Spanne {w[0]}–{w[-1] if w[-1] < 999 else '>' + str(MAX)}")
        kill = {}
        for rs in al:
            for r in rs:
                if r['killer']:
                    kill[r['killer']] = kill.get(r['killer'], 0) + 1
        print('Häufigste Todesursachen:', ', '.join(f'{k} ({v})' for k, v in sorted(kill.items(), key=lambda x: -x[1])[:10]))
        st = [r['stuck'] for rs in al for r in rs if r.get('stuck')]
        iss = list(dict.fromkeys(await pg.evaluate('window.__iss') + perr))
        print(f'Hängt fest: {len(st)}', *[str(x)[:200] for x in st[:5]], sep='\n - ')
        print(f'Auffälligkeiten: {len(iss)}', *iss[:20], sep='\n - ')
        if OUT:
            json.dump(al, open(OUT, 'w'))
        await b.close()

asyncio.run(main())
