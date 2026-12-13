#!/usr/bin/env python3
"""Schreibt offline.json: Liste aller Bilder, Musik- und Geräuschdateien mit Größe,
dazu das Startpaket (erste zwei Gebiete + Lager), das nach dem ersten Start
im Hintergrund geladen wird. Aufruf: python3 dev/offline.py [ordner]  (dev/build.py ruft es für _site auf)

Die Bildliste des Startpakets stammt aus einem Bot-Lauf (Bilder, die in
Gebiet 1 und 2 angezeigt wurden) plus die Lagerbilder. Neue Bilder für die
ersten Gebiete hier nachtragen; fehlt eins, wird es trotzdem beim ersten
Anzeigen gespeichert und ist über „Alles offline laden“ erreichbar."""
import json, os, sys

R = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

START_IMG = '''b1 b2 v1 v2 v6 v7 e2 e3 e4 e5 e6 e7 e8 e9 e10 e11 e12 e13 e14 e15 e15v e16 e17
e18 e19 e20 e21 e22 e29 e30 g1 g2 g3 g8 g9 g13 g15 g16 g19 g40 g43 g45 g46 g47 g48
gw5 gw10 gw15 gw20 h2 k4 kh2 kh3 l1 l1v l2 l2v l3 l3v l4 l4v l5 l5v m1 m2 m3 m4 m5
m6 m7 o1 o2 o3 o4 o8 o9 r2 t1 t2 title x2 x3 x5 x9 x21 x21b x22 x23 x26 x27 x32 x33
x34 x35 zb1 zb2 zt2'''.split()
# Gebiet 1 und 2, Lager, Kampf, Torwächter (Etage 5), Gebietsboss (Etage 10), Story, Tod
START_MUS = 'area0 area1 camp camp2 fight fire boss_a boss_b boss2 story death'.split()

files = []
for d, ext in (('img', '.webp'), ('mus', '.mp3'), ('sfx', '.mp3')):
    for f in sorted(os.listdir(os.path.join(R, d))):
        if f.endswith(ext):
            files.append([f'{d}/{f}', os.path.getsize(os.path.join(R, d, f))])
have = {f for f, _ in files}
start = [f'img/{k}.webp' for k in START_IMG] + [f'mus/{k}.mp3' for k in START_MUS] + [f for f in have if f.startswith('sfx/')]
miss = [f for f in start if f not in have]
if miss:
    print('offline.py: Startpaket nennt fehlende Dateien:', ', '.join(miss), file=sys.stderr)
start = sorted(f for f in start if f in have)
json.dump({'files': files, 'start': start}, open(os.path.join(R, 'offline.json'), 'w'), separators=(',', ':'))
mb = lambda L: sum(s for f, s in files if f in L) / 1e6
print(f'offline.json: {len(files)} Dateien, {mb(have):.1f} MB gesamt, Startpaket {len(start)} Dateien, {mb(set(start)):.1f} MB')
