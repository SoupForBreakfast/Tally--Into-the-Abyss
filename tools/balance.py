#!/usr/bin/env python3
"""TALLY Balance-Prüfstand.

Drei Spielertypen (Neuling, Mittel, Profi) spielen automatisch Abstiege.
Der Bericht zeigt, wo sie sterben und wie oft jeder Boss besiegt wird.
Bosse außerhalb der Zielwerte bekommen einen Vorschlag für BALT (Leben/Angriff),
aber erst ab drei echten Kämpfen (min_humans in targets.json, braucht human=…),
der direkt mit neuen Läufen gegengeprüft wird. Nichts wird automatisch übernommen.

Aufruf: python3 tools/balance.py [läufe_pro_klasse_und_typ] [tune] [human=pfad/zu/runs.json] [ver=2.392]
  human=…: echte Laufberichte (JSON-Liste mit Feld 'report', z. B. aus Supabase public.runs) neben die Bot-Quoten stellen.
  ver=…:   nur echte Berichte ab dieser Spielversion (Feld 'ver') zählen, damit alte Balance-Stände nicht mitzählen.
"""
import asyncio, os, sys, json, re, time
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('TALLY_ROOT', os.path.dirname(HERE))
GAME = os.environ.get('TALLY_GAME') or next((g for g in ('riss.html', 'dev/riss.html', 'index.html') if os.path.exists(os.path.join(ROOT, g))), 'riss.html')
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 6
TUNE = 'tune' in sys.argv
HUMAN = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('human=')), None)
MINVER = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('ver=')), None)
TARGETS = json.load(open(os.path.join(HERE, 'targets.json')))

SIM = open(os.path.join(HERE, 'sim.py'), encoding='utf-8').read()
BOT_JS = re.search(r'BOT_JS = r"""(.*?)"""', SIM, re.S).group(1)

# Kampf-Entscheidungen der Bots um Boss-Wissen und Spielertyp erweitern
HOOK_A = "if (sc === 'combat') {\n        const low"
assert HOOK_A in BOT_JS
BOT_JS = BOT_JS.replace(HOOK_A, "if (sc === 'combat') {\n        if (E && (E.type === 'boss' || E.kam || E.bounty) && window.__cf !== E) { window.__cf = E; window.__fl.push({n: E.name, f: P.floor, w: 0}) }\n        { const pp = window.__pol(find, B); if (pp) { pick = pp; } }\n        const low")
HOOK_B = "if (sc === 'combat' && !E && P) res.fights++;"
assert HOOK_B in BOT_JS
BOT_JS = BOT_JS.replace(HOOK_B, HOOK_B + " if (sc === 'combat' && !E && P && P.hp > 0 && S.screen !== 'end' && window.__cf) { window.__fl[window.__fl.length - 1].w = 1; window.__cf = null }")
HOOK_C = "const res = {cls,"
BOT_JS = BOT_JS.replace(HOOK_C, "window.__fl = []; window.__cf = null; const res = {cls,")
BOT_JS = BOT_JS.replace("return res;\n  };", "res.bf = window.__fl; return res;\n  };")
# Erster Lauf: frisches Profil (Lauf 1, kein Lager, keine Freischaltungen), damit die Einstiegs-Hilfen wirken
HOOK_D = "S.sagaDone = true;"
assert HOOK_D in BOT_JS
BOT_JS = BOT_JS.replace(HOOK_D, "if (camp === 'first') { meta.runs = 0; meta.best = 0; meta.camp = 0; meta.up = {}; meta.classes = ['krieger'] } " "if (camp === 'second') { meta.runs = 1; meta.best = 10; meta.camp = 0; meta.up = {str: 1, vit: 1}; meta.classes = ['krieger'] } " + HOOK_D, 1)
# Etage, auf der zum ersten Mal eine Waffe getragen wird
HOOK_E = "__check('step');"
assert HOOK_E in BOT_JS
BOT_JS = BOT_JS.replace(HOOK_E, HOOK_E + " if (P && P.weapon && res.wf == null) res.wf = P.floor;", 1)

POLICY_JS = r"""
(persona) => {
  window.__persona = persona;
  const R = Math.random;
  window.__pol = (find, B) => {
    if (!E) return null;
    const atkB = () => find(/^Angriff/), defB = () => find(/^Abwehren/), potB = () => P.potions > 0 ? find(/^Heiltrank/) : null;
    const skB = () => P.cd === 0 ? B.find(b => b.label === CLS[P.cls].skill.name) : null;
    if (persona === 'neuling') { const r = R(); if (r < .12) return defB(); if (r < .25) return skB(); return null }
    const err = persona === 'mittel' ? .25 : .05;   // wie oft der Spieler die Mechanik nicht durchschaut
    if (R() < err) return null;
    const lo = P.hp < maxHp() * .4, s = E.sig, t = E.turn + 1;
    { const ex = find(/^Hinrichten/); if (ex) return ex }
    if (E.turn === 0 && (E.type === 'boss' || E.type === 'elite') && persona !== 'neuling') { const lu = find(/^Lauern/); if (lu) return lu }
    if (E.type !== 'boss' && lo && P.potions === 0 && P.hp < maxHp() * .2) { const fl = find(/^Fliehen/); if (fl) return fl }
    if (E.kam === 2 && E.offer && P.gold >= E.offer) { const pay = find(/^Bezahlen/); if (pay) return pay }
    if (E.kam === 1) { if (E.open) return atkB(); if (E.wpn && E.wpn.k === 'hammer') return defB() }
    if (E.kam === 3) { if ((E.souls || 0) >= 4) return defB(); if (E.souls) return skB() }
    switch (s) {
      case 5: if (E.cave) return defB(); break;
      case 10: if (E.eye && P.potions > 0 && P.hp < maxHp() * .8) return potB(); break;
      case 15: if (E.praying) return skB(); break;
      case 20: if (E.throne) return lo ? potB() || defB() : defB(); break;
      case 25: if (E.core) return skB() || atkB(); if (t % 3 === 2) return defB(); break;
      case 30: if (P.cls === 'magier') return (E.heat || 0) >= 6 ? defB() : atkB(); if ((E.heat || 0) >= 5) return skB() || atkB(); return atkB();
      case 35: if ((P.cold || 0) >= 3) return skB(); break;
      case 40: if (E.mantle > 0) return skB(); break;
      case 45: if (E.reap) return P.hp < maxHp() * .3 ? (potB() || defB()) : null; break;
      case 50: if (t % 3 === 0) return defB(); break;
      case 55: if (P.cocoon) return skB(); if ((P.threads || 0) === 2) return null; break;
      case 60: if (E.knot) return skB() || defB(); break;
      case 65: if (E.mask === 'narr') return defB(); break;
      case 70: if (E.mark) { const o = ['atk', 'def', 'skill'].filter(k => k !== E.mark); const k = o[Math.floor(R() * o.length)]; return k === 'atk' ? atkB() : k === 'def' ? defB() : (skB() || atkB()) } break;
      case 75: return atkB();
      case 80: if (!E.lamp) return skB() || atkB(); break;
      case 85: if (t % 3 === 0 && E.bnd) return defB(); break;
      case 95: if ((E.tally || 0) + 1 >= (E.need || 5)) return defB(); break;
      case 'vbrakk': if (t % 3 === 0) return defB(); break;
      case 'grinna': if (t % 3 === 0) return skB() || atkB(); break;
      case 'erloschen': return atkB();
      case 'zwillinge': if (E.twin === 'svala') return defB(); break;
      case 'grimmzahn': if (E.rats >= 2) return skB(); break;
      case 'aldric': if (E.guard) return skB() || defB(); break;
      case 'weinende': if (!E.vis) return defB(); break;
      case 'schlacke': return skB();
      case 'weissfell': if (E.away) return defB(); break;
      case 'zaehlende': if (((P.zc || 0) + 1) % 5 === 0) return skB() || defB(); break;
      case 'kaelen': if (P.la === 'atk') return defB(); break;
    }
    return null;
  };
  return true;
}
"""


async def setup(pg, files):
    await pg.evaluate(f'window.__files={json.dumps(files)}')
    await pg.evaluate(BOT_JS)


async def play(pg, persona, runs, balt=None):
    cfg = TARGETS['personas'][persona]
    await pg.evaluate(POLICY_JS, cfg.get('policy', persona))
    await pg.evaluate(f"BALT={json.dumps(balt or {})}")
    prof = cfg['profile']
    out = []
    cl = cfg.get('classes', ['krieger', 'klinge', 'magier', 'blut'])
    for cls in cl:
        for _ in range(runs * 4 // len(cl)):
            try:
                out.append(await pg.evaluate(f"__runOne('{cls}', '{prof}')"))
            except Exception as e:
                out.append({'cls': cls, 'floor': 0, 'error': str(e)[:200], 'bf': []})
    return out


def boss_stats(res):
    st = {}
    for r in res:
        for f in r.get('bf') or []:
            d = st.setdefault(f['n'], {'n': 0, 'w': 0, 'f': f['f']})
            d['n'] += 1
            d['w'] += f['w']
    return st


def assemble(rows):
    """Setzt geteilte Berichte ([[BERICHT id=… teil=i/n]]) zusammen, entfernt Doppelte und Nachlieferungen (Kurzfassungen)."""
    import re
    parts, out = {}, []
    for r in sorted(rows, key=lambda x: str(x.get('created_at', ''))):
        t = r.get('report') or ''
        m = re.match(r'\[\[BERICHT id=(\S+) teil=(\d+)/(\d+)\]\]\n', t)
        if not m:
            out.append(r)
            continue
        rid, i, n = m.group(1), int(m.group(2)), int(m.group(3))
        if rid.endswith('-h'):
            continue
        # Ältere Versionen vergaben IDs ohne Zufallsteil, zwei Läufe können also dieselbe ID tragen.
        # Ist der Teil unter dieser ID schon belegt, beginnt ein neuer Bericht statt den alten zu überschreiben.
        k = 0
        while i in parts.get((rid, k), {'p': {}})['p']:
            k += 1
        parts.setdefault((rid, k), {'n': n, 'p': {}, 'row': r})['p'][i] = t[m.end():]
    for d in parts.values():
        txt = ''.join(d['p'].get(i, '\n[Teil fehlt]\n') for i in range(1, d['n'] + 1))
        out.append(dict(d['row'], report=txt))
    return out


def human_stats(path, minver=None):
    """Echte Laufberichte (JSON-Liste mit 'report') je Wächter: Siege, Tode, Median-LP-Verlust in %."""
    import re
    try:
        rows = json.load(open(path))
    except Exception as e:
        return None, f'Echte Berichte nicht lesbar: {e}'
    skipped = 0
    if minver:
        keep = [r for r in rows if vkey(r.get('ver')) >= vkey(minver)]
        skipped = len(rows) - len(keep)
        rows = keep
    rows = assemble(rows)
    st = {}

    def eintrag(name, cls, seal):
        key = name + (' (Siegel)' if seal else '')
        return st.setdefault(key, {'w': 0, 'l': 0, 'loss': [], 'cls': {}}), cls

    def zaehle(d, cls, win):
        d['w' if win else 'l'] += 1
        c = d['cls'].setdefault(cls, [0, 0])
        c[0 if win else 1] += 1

    for r in rows:
        t = r.get('report') or ''
        mc = re.search(r'TALLY Run-Bericht · ([^\n·(]+)', t)
        cls = mc.group(1).strip() if mc else '?'
        cur = None
        seal = False
        for l in t.split('\n'):
            m = re.match(r'\s*>> Kampf \((\w+)\) gegen ([^:]+):.*deine LP (\d+)/(\d+)', l)
            if m:
                cur = (m.group(1), re.sub(r' · Prüfer|\s*\(Wiederkehr\)', '', m.group(2)).strip(), int(m.group(3)), int(m.group(4))) if m.group(1) == 'boss' else None
                seal = False
                continue
            if cur and 'Siegel gebrochen' in l:
                seal = True
            if cur and l.strip().startswith('<< Sieg'):
                m2 = re.search(r'deine LP (\d+)/(\d+)', l)
                d, _ = eintrag(cur[1], cls, seal)
                zaehle(d, cls, True)
                if m2:
                    d['loss'].append(round((cur[2] - int(m2.group(1))) / max(1, int(m2.group(2))) * 100))
                cur = None
        if cur and re.search(r'=== Ende: gestorben', t):
            d, _ = eintrag(cur[1], cls, seal)
            zaehle(d, cls, False)
            d['loss'].append(100)
    note = f'{len(rows)} echte Berichte'
    if minver:
        note += f' ab Version {minver} ({skipped} ältere Zeilen ausgelassen)'
    return st, note


def vkey(v):
    """Spielversion als vergleichbares Tupel: '2.392' → (2, 392), '1' → (1,). Unlesbares zählt als ältest."""
    try:
        return tuple(int(x) for x in str(v).split('.'))
    except ValueError:
        return (0,)


def median(xs):
    xs = sorted(xs)
    return xs[len(xs) // 2] if xs else 0


async def main():
    t0 = time.time()
    files = []
    for d in ['img', 'sfx', 'mus']:
        p = os.path.join(ROOT, d)
        if os.path.isdir(p):
            files += [f'{d}/{f}' for f in os.listdir(p)]
    lines = []
    say = lambda s='': (print(s), lines.append(s))
    async with async_playwright() as p:
        b = await p.chromium.launch(**({'executable_path': os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
        ctx = await b.new_context(viewport={'width': 420, 'height': 900}, service_workers='block', locale='de-DE')
        pg = await ctx.new_page()
        perr = []
        pg.on('pageerror', lambda e: perr.append(str(e)[:200]))

        async def h(route):
            u = route.request.url.replace('https://tally.test/', '')
            f = os.path.join(ROOT, u or GAME)
            if os.path.exists(f) and not u.endswith('.mp3'):
                await route.fulfill(path=f)
            else:
                await route.fulfill(status=404, body='')
        await pg.route('https://tally.test/**', h)
        await pg.goto('https://tally.test/' + GAME)
        await pg.wait_for_timeout(800)
        await setup(pg, files)

        say(f'# TALLY Balance-Bericht · {time.strftime("%d.%m.%Y %H:%M")}')
        say(f'{RUNS} Läufe pro Klasse und Spielertyp')
        allres = {}
        for persona, cfg in TARGETS['personas'].items():
            res = await play(pg, persona, RUNS)
            allres[persona] = res
            fl = [r['floor'] for r in res]
            md = median(fl)
            lo, hi = cfg['median_floor']
            mark = 'OK' if lo <= md <= hi else ('ZU SCHWER' if md < lo else 'ZU LEICHT')
            say(f'\n## {cfg["label"]}: Median Etage {md} (Ziel {lo}–{hi}) → {mark}')
            for cls in cfg.get('classes', ['krieger', 'klinge', 'magier', 'blut']):
                c = [r['floor'] for r in res if r['cls'] == cls]
                say(f'- {cls}: Median {median(c)}, bestes {max(c) if c else 0}')
            if cfg['profile'] == 'first':
                n = len(res) or 1
                wf = [r['wf'] for r in res if r.get('wf') is not None]
                say(f'- Waffe getragen: in {len(wf)} von {len(res)} Läufen, meist ab Etage {median(wf) if wf else "–"}; ohne Waffe bis Etage 5: {sum(1 for r in res if r.get("wf") is None or r["wf"] > 5)}')
                say(f'- Gestorben vor dem ersten Wächter (Etage 1–4): {sum(1 for r in res if r["floor"] < 5 and not r.get("retreat"))} von {len(res)}')
            kill = {}
            for r in res:
                if r.get('killer'):
                    kill[r['killer']] = kill.get(r['killer'], 0) + 1
            say('- Häufigste Todesursachen: ' + ', '.join(f'{k} ({v})' for k, v in sorted(kill.items(), key=lambda x: -x[1])[:5]))

        # Boss-Siegquoten des mittleren Spielers
        ref = TARGETS['boss_reference']
        st = boss_stats(allres[ref])
        lo, hi = TARGETS['boss_winrate']
        say(f'\n## Bosse ({TARGETS["personas"][ref]["label"]}, Ziel {int(lo*100)}–{int(hi*100)} % Siege)')
        prop = {}
        hs, hnote = human_stats(HUMAN, MINVER) if HUMAN else (None, None)
        hall = human_stats(HUMAN)[0] if HUMAN and MINVER else None
        need = TARGETS.get('min_humans', 3)
        if HUMAN:
            say(f'(Menschen: {hnote})')
        for n, d in sorted(st.items(), key=lambda x: x[1]['f']):
            wr = d['w'] / d['n']
            flag = ''
            hu = (hs or {}).get(n)
            htxt = ''
            hn = hu['w'] + hu['l'] if hu else 0
            if hu and hu['w'] + hu['l'] > 0:
                hwr = hu['w'] / (hu['w'] + hu['l'])
                htxt = f' · Menschen {hu["w"]}/{hu["w"]+hu["l"]} ({hwr*100:.0f} %), LP-Verlust Median {median(hu["loss"])} %'
                if len(hu['cls']) > 1 or '?' not in hu['cls']:
                    htxt += ' (' + ', '.join(f'{c} {v[0]}/{v[0]+v[1]}' for c, v in sorted(hu['cls'].items())) + ')'
                if abs(hwr - wr) > .25 and hu['w'] + hu['l'] >= 3:
                    htxt += ' ⚠ Bot und Menschen liegen weit auseinander, nicht nach Bot-Zahlen tunen'
            hz = (hs or {}).get(n + ' (Siegel)')
            if hz and hz['w'] + hz['l'] > 0:
                htxt += f' · mit gebrochenem Siegel {hz["w"]}/{hz["w"]+hz["l"]}'
            ha = (hall or {}).get(n)
            if ha and ha['w'] + ha['l'] > hn:
                htxt += f' · alle Versionen {ha["w"]}/{ha["w"]+ha["l"]}'
            # Werte nur vorschlagen, wenn genug echte Kämpfe vorliegen: Bots allein lagen zu oft daneben.
            if d['n'] >= TARGETS['min_encounters'] and hn < need:
                if wr < lo or (wr > hi and d['f'] % 10 == 0):
                    flag = f' (zu wenig Menschen: {hn} von {need}, kein Vorschlag)'
            elif d['n'] >= TARGETS['min_encounters'] and '⚠' not in htxt:
                if wr < lo:
                    flag = ' ← zu schwer'
                    prop[n] = {'hp': round(max(.7, 1 - (lo - wr) * .6), 2), 'at': round(max(.8, 1 - (lo - wr) * .4), 2)}
                elif wr > hi and d['f'] % 10 == 0:
                    flag = ' ← zu leicht'
                    prop[n] = {'hp': round(min(1.3, 1 + (wr - hi) * .8), 2), 'at': round(min(1.2, 1 + (wr - hi) * .5), 2)}
            say(f'- Etage {d["f"]} {n}: {d["w"]}/{d["n"]} ({wr*100:.0f} %){flag}{htxt}')
        unseen = [n for n in TARGETS.get('watch', []) if n not in st]
        if unseen:
            say(f'- Nicht erreicht (zu tief für die Bots): {", ".join(unseen[:12])}{" …" if len(unseen) > 12 else ""}')

        # Gegenprobe der Vorschläge
        if prop and TUNE:
            say('\n## Vorschläge (gegengeprüft, NICHT übernommen)')
            res2 = await play(pg, ref, RUNS, prop)
            st2 = boss_stats(res2)
            for n, v in prop.items():
                a = st.get(n, {'w': 0, 'n': 1})
                bb = st2.get(n)
                after = f'{bb["w"]}/{bb["n"]} ({bb["w"]/bb["n"]*100:.0f} %)' if bb else 'nicht erreicht'
                say(f'- {n}: Leben ×{v["hp"]}, Angriff ×{v["at"]} · vorher {a["w"]}/{a["n"]}, nachher {after}')
            say('\nBALT-Vorschlag: ' + json.dumps(prop, ensure_ascii=False))
        elif prop:
            say('\nVorschläge vorhanden (mit "tune" gegenprüfen): ' + json.dumps(prop, ensure_ascii=False))
        else:
            say(f'\nKeine Boss-Vorschläge: im Zielbereich, zu weit von den Menschen entfernt oder weniger als {need} echte Kämpfe.')

        errs = list(dict.fromkeys((await pg.evaluate('window.__issues')) + perr))
        say(f'\n## Fehlerwächter: {len(errs)} Auffälligkeiten')
        for e in errs[:20]:
            say('- ' + e)
        stuck = [r.get('stuck') for rs in allres.values() for r in rs if r.get('stuck')]
        if stuck:
            say(f'- Bots hingen {len(stuck)}× fest, z. B.: {stuck[0][:160]}')
        say(f'\nDauer: {(time.time()-t0)/60:.1f} Minuten')
        await b.close()
    open(os.path.join(HERE, 'letzter_bericht.md'), 'w').write('\n'.join(lines) + '\n')

asyncio.run(main())
