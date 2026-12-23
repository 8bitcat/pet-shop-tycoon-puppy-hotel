#!/usr/bin/env bash
# texter = bara texter, granskning och medaljkoll. bygge = bara bygget och Game Center. Utan ord: allt.
# Slutför inskicket av 1.0.1 när Apples timkvot räcker (delas av alla spel). Stannar vid första felet och skickar då inget.
cd "$(dirname "$0")/.."; set -o pipefail
steg(){ echo "== $(date +%H:%M:%S) $*"; "$@" 2>&1 || { echo "STOPP: $*"; exit 1; }; }
for i in $(seq 30); do while [ "$(node -p 'let t=0;try{t=JSON.parse(fs.readFileSync("D:/GamesProjects/_lock/asc-paus.json","utf8")).till||0}catch{};t>Date.now()?1:0')" = 1 ]; do sleep 60; done; k=$(node tools/out/kvot.mjs); echo "$(date +%H:%M) kvot $k"; r=$(echo "$k" | sed -n 's/.*rem:\(-\?[0-9]*\).*/\1/p'); [ "${k:0:3}" = 200 ] && [ "${r:-0}" -ge 700 ] && break; [ $i = 30 ] && { echo "STOPP: kvoten räckte aldrig"; exit 1; }; sleep 240; done
[ "$1" = kvot ] && exit 0
if [ "$1" != bygge ]; then
steg node tools/out/gcsnabb.mjs | tee tools/out/gcsnabb.log; grep -q "^ok 150 fel 0" tools/out/gcsnabb.log || { echo "STOPP: medaljer utan färdig bild"; exit 1; }
steg node asc/asc-app.mjs version
steg node asc/asc-app.mjs granskning
echo "KLART DEL 1"; [ "$1" = texter ] && exit 0
fi
steg node asc/asc-app.mjs bygge
steg node asc/asc-gamecenter.mjs inskick --version 1.0.1
echo "KLART FOR SKICKA"
