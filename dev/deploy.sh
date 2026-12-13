#!/bin/bash
# Sync riss.html + images into the GitHub repo as PWA and push. Usage: deploy.sh "commit message"
set -e
mkdir -p /home/claude/riss---der-abstieg/dev && cp /home/claude/riss.html /home/claude/deploy.sh /home/claude/riss---der-abstieg/dev/ && cp /home/claude/copy/index.html /home/claude/riss---der-abstieg/dev/prompts.html 2>/dev/null || true
R=/home/claude/riss---der-abstieg
cp /home/claude/img/*.webp $R/img/
mkdir -p $R/mus $R/sfx && cp /home/claude/mus/*.mp3 $R/mus/ && cp /home/claude/sfx/*.mp3 $R/sfx/
mkdir -p $R/tools && cp /home/claude/tools/sim.py /home/claude/tools/balance.py /home/claude/tools/targets.json $R/tools/
python3 - <<'PY'
import os,re,time
R='/home/claude/riss---der-abstieg/'
s=open('/home/claude/riss.html').read()
import subprocess,datetime
try:
    n=int(subprocess.check_output(['git','-C',R,'rev-list','--count','HEAD']).strip())+1
except Exception:
    n=0
os.environ.setdefault('TZ','Europe/Berlin');time.tzset()
s=s.replace("const GAMEV='dev',GAMED='';","const GAMEV='2.%d',GAMED='%s';"%(n,time.strftime('%d.%m.%Y %H:%M')),1)
s=s.replace('<title>TALLY – Into the Abyss</title>','''<title>TALLY – Into the Abyss</title>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#0c0c0e">
<link rel="icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="TALLY">''',1)
s=s.replace('</body>','<script>if("serviceWorker" in navigator&&location.protocol==="https:")window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));</script>\n</body>',1)
open(R+'index.html','w').write(s)
imgs=[]
sw=open(R+'sw.js').read()
sw=re.sub(r"const V='riss-[^']*';","const V='riss-%d';"%int(time.time()),sw)

open(R+'sw.js','w').write(sw)
subprocess.run(['python3',R+'dev/offline.py',R],check=True)
PY
cd $R
git add -A
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_011EEWvRSeQeUrKHaWh94RcN"
git -c push.negotiate=true push -q 2>&1 | grep -v "^remote:" || true
git log --oneline -1
