#!/bin/bash
# Sync riss.html, css/, js/ + assets into the GitHub repo and push; the GitHub Action builds and deploys the page. Usage: deploy.sh "commit message"
set -e
mkdir -p /home/claude/riss---der-abstieg/dev && cp -r /home/claude/riss.html /home/claude/css /home/claude/js /home/claude/deploy.sh /home/claude/riss---der-abstieg/dev/ && cp /home/claude/copy/index.html /home/claude/riss---der-abstieg/dev/prompts.html 2>/dev/null || true
R=/home/claude/riss---der-abstieg
cp /home/claude/img/*.webp $R/img/
mkdir -p $R/mus $R/sfx && cp /home/claude/mus/*.mp3 $R/mus/ && cp /home/claude/sfx/*.mp3 $R/sfx/
mkdir -p $R/tools && cp /home/claude/tools/sim.py /home/claude/tools/balance.py /home/claude/tools/targets.json $R/tools/
# Probe-Build: bricht ab, bevor etwas gepusht wird, falls riss.html nicht mehr passt.
# Den echten Build (index.html, sw.js) macht die GitHub Action nach dem Push.
TALLY_BUILD=0 python3 $R/dev/build.py /tmp/tally-probe >/dev/null && rm -rf /tmp/tally-probe
cd $R
git add -A
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_011EEWvRSeQeUrKHaWh94RcN"
git -c push.negotiate=true push -q 2>&1 | grep -v "^remote:" || true
git log --oneline -1
echo "Deploy läuft: https://github.com/SoupForBreakfast/Tally--Into-the-Abyss/actions"
