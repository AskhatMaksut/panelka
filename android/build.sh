#!/bin/bash
# Сборка APK без Gradle. Нужны aapt2, dalvik-exchange, zipalign, apksigner (пакеты Ubuntu), JDK
# и ANDROID_JAR: android.jar платформы 34 (или android-all 14 от Robolectric из Maven Central).
# Подпись: KEYSTORE и KEYPASS. Ключ храните отдельно: без него не выпустить обновление.
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_JAR:?}" "${KEYSTORE:?}" "${KEYPASS:?}"; export KEYPASS
B=build; rm -rf $B; mkdir -p $B/assets $B/classes
for f in ../default-music.mp3 ../default-music.txt; do if [ -f "$f" ]; then cp "$f" $B/assets/; fi; done
cp ../sprites.js ../scenes.js ../sound.js ../net.js ../app.js ../top.js $B/assets/
cat ../fonts.css ../style.css > $B/assets/style.css
sed -e '/fonts.css/d' -e '/pwa:start/,/pwa:end/d' -e 's/?v=[0-9]*"/"/' ../index.html > $B/assets/index.html
aapt2 compile --dir res -o $B/res.zip
aapt2 link --java $B/gen -o $B/raw.apk -I "$ANDROID_JAR" --manifest AndroidManifest.xml -A $B/assets $B/res.zip
javac -nowarn -encoding UTF-8 --release 8 -classpath "$ANDROID_JAR" -d $B/classes $(find java $B/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=26 --output=$B/classes.dex $B/classes
(cd $B && zip -q raw.apk classes.dex)
zipalign -f 4 $B/raw.apk $B/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYPASS --out $B/my-life.apk $B/aligned.apk
apksigner verify --min-sdk-version 26 --verbose $B/my-life.apk | head -5
