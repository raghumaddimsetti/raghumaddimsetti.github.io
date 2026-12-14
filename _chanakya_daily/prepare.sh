#!/bin/bash
set -eu
mkdir -p out/ocr
cd out/ocr
curl -fsSL https://jitpack.io/com/github/adaptech-cz/Tesseract4Android/tesseract4android/4.8.0/tesseract4android-4.8.0.aar -o tess.aar
for l in tel eng; do curl -fsSLO https://raw.githubusercontent.com/tesseract-ocr/tessdata_fast/main/$l.traineddata; done
sha256sum -c <<'HASH'
5bcff63c12baf46bfad9776292c93df62421cec3fe52eb62f03202f49bda8c34  tess.aar
7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2  eng.traineddata
d10691fddd5b67802e1c12800ebb321d3b8bcd8d24a2ac3ff206f93188c04ab5  tel.traineddata
HASH
unzip -qo tess.aar
