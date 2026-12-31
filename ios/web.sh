#!/bin/bash
# Кладёт файлы игры в ios/web
set -euo pipefail
cd "$(dirname "$0")"
rm -rf web; mkdir web
cp ../fonts.css ../style.css ../sprites.js ../scenes.js ../sound.js ../net.js ../app.js ../schedule.js ../top.js web/
sed -e '/pwa:start/,/pwa:end/d' -e 's/?v=[0-9]*"/"/' ../index.html > web/index.html
