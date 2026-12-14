#!/bin/bash
set -euo pipefail
S=${SDK:-/tmp/sdk}
B="$S/android-15"
J="$S/android-35/android.jar"
mkdir -p out/classes
"$B/aapt2" compile --dir res -o out/resources.zip
"$B/aapt2" link -I "$J" --manifest AndroidManifest.xml -A assets -o out/base.apk out/resources.zip
java -jar "$S/ecj-3.38.0.jar" -proc:none -source 1.8 -target 1.8 -nowarn -classpath "$J" -d out/classes src/*.java
"$B/d8" --lib "$J" --min-api 30 --output out out/classes/app/chanakya/voice/*.class
(cd out && zip -q base.apk classes.dex)
"$B/zipalign" -f 4 out/base.apk out/ready.apk
export PASS=$(openssl rand -hex 32)
keytool -genkeypair -keystore out/temp.p12 -alias demo -storepass:env PASS -keyalg RSA -keysize 3072 -validity 3650 -dname 'CN=Chanakya Personal Beta'
"$B/apksigner" sign --ks out/temp.p12 --ks-pass env:PASS --out ChanakyaVoice.apk out/ready.apk
rm out/temp.p12
"$B/apksigner" verify -v ChanakyaVoice.apk
