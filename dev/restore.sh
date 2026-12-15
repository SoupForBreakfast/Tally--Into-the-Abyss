#!/bin/bash
# Stellt die Arbeitsumgebung in einem neuen Chat wieder her.
# Aufruf: git clone https://github.com/SoupForBreakfast/Tally--Into-the-Abyss /home/claude/riss---der-abstieg && bash /home/claude/riss---der-abstieg/dev/restore.sh
set -e
R=/home/claude/riss---der-abstieg
mkdir -p /home/claude/img /home/claude/mus /home/claude/sfx /home/claude/tools /home/claude/copy
cp -r $R/dev/riss.html $R/dev/css $R/dev/js $R/dev/deploy.sh /home/claude/ && chmod +x /home/claude/deploy.sh
cp $R/dev/prompts.html /home/claude/copy/index.html
cp $R/img/*.webp /home/claude/img/; cp $R/mus/*.mp3 /home/claude/mus/; cp $R/sfx/*.mp3 /home/claude/sfx/
cp $R/tools/* /home/claude/tools/
echo "Bereit: /home/claude/js/*.js, css/spiel.css oder riss.html bearbeiten, dann ./deploy.sh \"Nachricht\""
