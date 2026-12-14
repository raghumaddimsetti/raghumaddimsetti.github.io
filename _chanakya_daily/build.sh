#!/bin/bash
set -euo pipefail
S=${SDK:-/tmp/sdk}
B="$S/android-15"
J="$S/android-35/android.jar"
O=${OCR:-out/ocr}
test -f "$O/classes.jar" || bash prepare.sh
rm -rf out/classes out/lib out/www
mkdir -p out/classes out/lib
M=${MODELS:-out/models}
test -f "$M/model_q4.onnx" || bash models.sh
libs=("$M/rt/classes.jar" "$M/tensorflow-lite/classes.jar" "$M/tensorflow-lite-api/classes.jar")
cp -r assets out/www
python3 tokens.py "$M/tokenizer.json" out/www/tokens.bin
cp "$M"/{detect.tflite,labelmap.txt,model_q4.onnx,notices.txt,mit.txt} out/www/
cp "$O"/*.traineddata out/www/
cp -r "$O/jni/arm64-v8a" out/lib/
cp "$M"/{rt,tensorflow-lite}/jni/arm64-v8a/*.so out/lib/arm64-v8a/
"$B/aapt2" compile --dir res -o out/resources.zip
"$B/aapt2" link -0 onnx -I "$J" --manifest AndroidManifest.xml -A out/www -o out/base.apk out/resources.zip
java -jar "$S/ecj-3.38.0.jar" -proc:none -source 1.8 -target 1.8 -nowarn -classpath "$J:$O/classes.jar:${libs[0]}:${libs[1]}:${libs[2]}" -d out/classes src/*.java
"$B/d8" --lib "$J" --min-api 30 --output out out/classes/app/chanakya/pilot/*.class "$O/classes.jar" "${libs[@]}"
(cd out && zip -qr base.apk classes.dex lib)
"$B/zipalign" -f 4 out/base.apk out/ready.apk
if [[ -n "${SIGNING_KEYSTORE:-}" ]]; then
 : "${STORE_PASSWORD:?Set STORE_PASSWORD}" "${KEY_PASSWORD:?Set KEY_PASSWORD}" "${SIGNING_ALIAS:?Set SIGNING_ALIAS}"
 "$B/apksigner" sign --ks "$SIGNING_KEYSTORE" --ks-key-alias "$SIGNING_ALIAS" --ks-pass env:STORE_PASSWORD --key-pass env:KEY_PASSWORD --out ChanakyaDaily.apk out/ready.apk
else
export PASS=$(openssl rand -hex 32)
keytool -genkeypair -keystore out/temp.p12 -alias demo -storepass:env PASS -keyalg RSA -keysize 3072 -validity 3650 -dname 'CN=Chanakya Personal Beta'
"$B/apksigner" sign --ks out/temp.p12 --ks-pass env:PASS --out ChanakyaDaily.apk out/ready.apk
rm out/temp.p12
fi
"$B/apksigner" verify -v ChanakyaDaily.apk
