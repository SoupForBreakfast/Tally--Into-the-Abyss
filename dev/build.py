#!/usr/bin/env python3
"""Baut die spielbare Seite aus dev/riss.html.

Aufruf: python3 dev/build.py [Zielordner]   (Standard: _site)

- index.html: Versionsnummer 2.<Commits> und Datum, PWA-Tags, Service-Worker-Anmeldung
- sw.js: neue Cache-Version, damit Handys die neue Fassung laden
- kopiert alles, was das Spiel braucht (manifest, icons, img, mus, sfx)
Bricht ab, wenn eine Ersetzung nicht greift.
"""
import os, re, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '_site'))
ASSETS = ['manifest.webmanifest', 'icons', 'img', 'mus', 'sfx', '.nojekyll']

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

    s = open(os.path.join(ROOT, 'dev', 'riss.html'), encoding='utf-8').read()
    s = replace_once(s, "const GAMEV='dev',GAMED='';", "const GAMEV='%s',GAMED='%s';" % (version, stamp), 'Versionszeile')
    s = replace_once(s, '<title>TALLY – Into the Abyss</title>', PWA_TAGS, 'Titel für PWA-Tags')
    s = replace_once(s, '</body>', SW_REGISTER, '</body> für Service Worker')

    sw = open(os.path.join(ROOT, 'sw.js'), encoding='utf-8').read()
    sw, n = re.subn(r"const V='riss-[^']*';", "const V='riss-%d';" % int(time.time()), sw, count=1)
    if n != 1:
        sys.exit('Build abgebrochen: Cache-Version in sw.js nicht gefunden')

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


if __name__ == '__main__':
    main()
