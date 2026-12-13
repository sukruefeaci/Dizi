#!/bin/bash
# Bölümleri sırayla render eder: bolumN/HAZIR dosyası oluşunca başlar.
cd "$(dirname "$0")/.."
while pgrep -f "bolum3d_render.js bolum1 --isci 3" >/dev/null; do sleep 10; done
for n in 2 3 4 5 6 7; do
  [ -f bolum$n/BITTI ] && continue
  until [ -f bolum$n/HAZIR ]; do sleep 15; done
  echo "$(date +%T) bolum$n başladı"
  node araclar/bolum3d_render.js bolum$n --isci 6 --tarayici 2 2>&1 | grep --line-buffered -v "GL Driver" > bolum$n/render.log
  echo "$(date +%T) bolum$n bitti: $(tail -1 bolum$n/render.log)"
  [ -f bolum$n/bolum.mp4 ] && touch bolum$n/BITTI
done
