#!/bin/bash
# Кладёт файлы игры в ios/web
set -euo pipefail
cd "$(dirname "$0")"
rm -rf web; mkdir web
for f in ../default-music.mp3 ../default-music.txt; do if [ -f "$f" ]; then cp "$f" web/; fi; done
cp ../fonts.css ../style.css ../sprites.js ../scenes.js ../sound.js ../net.js ../app.js ../top.js web/
sed -e '/pwa:start/,/pwa:end/d' -e 's/?v=[0-9]*"/"/' ../index.html > web/index.html
