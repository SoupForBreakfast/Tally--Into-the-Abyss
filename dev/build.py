#!/usr/bin/env python3
"""Baut die spielbare Seite aus dev/riss.html und den Teildateien in dev/css/ und dev/js/.

Aufruf: python3 dev/build.py [Zielordner]          (Standard: _site)
        python3 dev/build.py --itch [Zielordner]   (Standard: _itch, dazu tally-itch.zip)

- index.html: CSS und alle Skripte werden in der Reihenfolge aus dev/riss.html
  eingesetzt (eine Datei wie früher), dazu Versionsnummer 2.<Commits> und Datum, PWA-Tags, Service-Worker-Anmeldung
- sw.js: neue Cache-Version, damit Handys die neue Fassung laden, dazu Prüfsummen der
  Bilder/Musik/Geräusche, damit ersetzte Dateien nicht aus dem alten Speicher kommen
- kopiert alles, was das Spiel braucht (manifest, icons, img, mus, sfx)
Bricht ab, wenn eine Ersetzung nicht greift.

--itch baut die Fassung für itch.io: dort läuft das Spiel in einem iframe auf einer
Domain, die sich alle itch-Spiele teilen. Deshalb ohne Service Worker, ohne
„Offline spielen“ (PLAT='itch' im Spiel) und ohne sw.js/offline.json; dazu eine ZIP
mit index.html im Wurzelordner. Grenzen laut https://itch.io/docs/creators/html5:
höchstens 1000 Dateien, 500 MB entpackt, 200 MB je Datei.
"""
import hashlib, json, os, re, shutil, subprocess, sys, time, zipfile


def asset_hashes():
    """Kurze Prüfsumme je Datei in img/, mus/, sfx/: sw.js wirft damit ersetzte Dateien aus dem Handy-Speicher."""
    out = {}
    for d in ('img', 'mus', 'sfx'):
        base = os.path.join(ROOT, d)
        for dp, _, fs in os.walk(base):
            for f in sorted(fs):
                full = os.path.join(dp, f)
                rel = os.path.relpath(full, ROOT).replace(os.sep, '/')
                with open(full, 'rb') as fh:
                    out[rel] = hashlib.md5(fh.read()).hexdigest()[:8]
    return json.dumps(out, separators=(',', ':'), sort_keys=True)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ITCH = '--itch' in sys.argv
ARGS = [a for a in sys.argv[1:] if a != '--itch']
OUT = os.path.abspath(ARGS[0] if ARGS else os.path.join(ROOT, '_itch' if ITCH else '_site'))
ASSETS = ['icons', 'img', 'mus', 'sfx'] if ITCH else ['manifest.webmanifest', 'icons', 'img', 'mus', 'sfx', '.nojekyll']

PWA_TAGS = '''<title>TALLY – Into the Abyss</title>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#0c0c0e">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="TALLY">
<meta name="description" content="Ein Stein. Ein Abgrund. Wie tief kommst du? Textbasiertes Roguelike im Browser.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="TALLY – Into the Abyss">
<meta property="og:title" content="TALLY – Into the Abyss">
<meta property="og:description" content="Ein Stein. Ein Abgrund. Wie tief kommst du?">
<meta property="og:url" content="https://soupforbreakfast.github.io/Tally--Into-the-Abyss/">
<meta property="og:image" content="https://soupforbreakfast.github.io/Tally--Into-the-Abyss/icons/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="de_DE">
<meta name="twitter:card" content="summary_large_image">'''
SW_REGISTER = ('<script>if("serviceWorker" in navigator&&location.protocol==="https:")'
               'window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));'
               '</script>\n</body>')


def replace_once(text, old, new, what):
    if text.count(old) < 1:
        sys.exit(f'Build abgebrochen: {what} nicht gefunden ({old[:60]!r})')
    return text.replace(old, new, 1)


def assemble():
    """dev/riss.html mit eingesetztem CSS und JS als ein Text, so wie das Spiel früher in einer Datei stand."""
    dev = os.path.join(ROOT, 'dev')
    s = open(os.path.join(dev, 'riss.html'), encoding='utf-8').read()
    read = lambda rel: open(os.path.join(ROOT, rel.lstrip('/')), encoding='utf-8').read()
    s, n = re.subn(r'<link rel="stylesheet" href="(/dev/css/[^"]+)">',
                   lambda m: '<style>\n' + read(m.group(1)) + '</style>', s)
    if n < 1:
        sys.exit('Build abgebrochen: kein CSS-Verweis in dev/riss.html')
    tags = re.findall(r'<script src="(/dev/js/[^"]+)"></script>', s)
    block = '\n'.join('<script src="%s"></script>' % t for t in tags)
    if not tags or block not in s:
        sys.exit('Build abgebrochen: Skript-Verweise in dev/riss.html fehlen oder stehen nicht direkt untereinander')
    have = sorted('/dev/js/' + f for f in os.listdir(os.path.join(dev, 'js')) if f.endswith('.js'))
    if sorted(tags) != have:
        sys.exit('Build abgebrochen: dev/js/ und die Skript-Liste in dev/riss.html passen nicht zusammen: %s'
                 % ', '.join(sorted(set(tags) ^ set(have))))
    return s.replace(block, '<script>\n' + ''.join(read(t) for t in tags) + '</script>', 1)


def commit_count():
    if os.environ.get('TALLY_BUILD'):
        return int(os.environ['TALLY_BUILD'])
    if subprocess.check_output(['git', '-C', ROOT, 'rev-parse', '--is-shallow-repository'], text=True).strip() == 'true':
        print('Warnung: flacher Klon, die Versionsnummer ist zu niedrig (git fetch --unshallow)', file=sys.stderr)
    return int(subprocess.check_output(['git', '-C', ROOT, 'rev-list', '--count', 'HEAD'], text=True).strip())


def main():
    os.environ['TZ'] = 'Europe/Berlin'
    time.tzset()
    version = '2.%d' % commit_count()
    stamp = time.strftime('%d.%m.%Y %H:%M')

    s = assemble()
    s = replace_once(s, "const GAMEV='dev',GAMED='',PLAT='web';",
                     "const GAMEV='%s',GAMED='%s',PLAT='%s';" % (version, stamp, 'itch' if ITCH else 'web'), 'Versionszeile')
    if ITCH:
        return build_itch(s, version, stamp)
    s = replace_once(s, '<title>TALLY – Into the Abyss</title>', PWA_TAGS, 'Titel für PWA-Tags')
    s = replace_once(s, '</body>', SW_REGISTER, '</body> für Service Worker')

    sw = open(os.path.join(ROOT, 'sw.js'), encoding='utf-8').read()
    sw, n = re.subn(r"const V='riss-[^']*';", "const V='riss-%d';" % int(time.time()), sw, count=1)
    if n != 1:
        sys.exit('Build abgebrochen: Cache-Version in sw.js nicht gefunden')
    sw, n = re.subn(r"const H=\{\};", lambda m: 'const H=%s;' % asset_hashes(), sw, count=1)
    if n != 1:
        sys.exit('Build abgebrochen: Prüfsummen-Platzhalter in sw.js nicht gefunden')

    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(s)
    with open(os.path.join(OUT, 'sw.js'), 'w', encoding='utf-8') as f:
        f.write(sw)
    for a in ASSETS:
        src = os.path.join(ROOT, a)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(OUT, a))
        elif os.path.exists(src):
            shutil.copy2(src, os.path.join(OUT, a))
        else:
            sys.exit(f'Build abgebrochen: {a} fehlt')
    # offline.json: Liste aller ausgelieferten Bilder/Musik/Geräusche + Startpaket (für „Alles offline laden“)
    subprocess.run([sys.executable, os.path.join(ROOT, 'dev', 'offline.py'), OUT], check=True)
    print(f'Gebaut: Version {version} ({stamp}) nach {OUT}')


def build_itch(s, version, stamp):
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(s)
    for a in ASSETS:
        shutil.copytree(os.path.join(ROOT, a), os.path.join(OUT, a))
    files = []
    for d, _, fs in os.walk(OUT):
        for n in fs:
            files.append(os.path.relpath(os.path.join(d, n), OUT))
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in files)
    big = max(os.path.getsize(os.path.join(OUT, f)) for f in files)
    if len(files) > 1000 or total > 500e6 or big > 200e6 or max(map(len, files)) > 240:
        sys.exit(f'Build abgebrochen: itch.io-Grenze überschritten ({len(files)} Dateien, {total/1e6:.0f} MB)')
    zp = OUT.rstrip('/') + '.zip'
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in sorted(files):
            # Bilder und mp3 sind schon gepackt: nur speichern, nicht noch einmal komprimieren
            ct = zipfile.ZIP_STORED if f.endswith(('.webp', '.mp3', '.png', '.jpg')) else zipfile.ZIP_DEFLATED
            z.write(os.path.join(OUT, f), f, compress_type=ct)
    print(f'itch.io: Version {version} ({stamp}), {len(files)} Dateien, {total/1e6:.0f} MB → {zp}')


if __name__ == '__main__':
    main()
