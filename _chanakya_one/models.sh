#!/bin/bash
set -euo pipefail
mkdir -p out/models
cd out/models
fetch(){ curl --retry 2 -fsSL "$1" -o "$2"; }
url=https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct/resolve/main
fetch "$url/onnx/model_q4.onnx" model_q4.onnx
fetch "$url/tokenizer.json" tokenizer.json
fetch https://storage.googleapis.com/download.tensorflow.org/models/tflite/coco_ssd_mobilenet_v1_1.0_quant_2018_06_29.zip detect.zip
fetch https://repo.maven.apache.org/maven2/com/microsoft/onnxruntime/onnxruntime-android/1.21.0/onnxruntime-android-1.21.0.aar rt.aar
fetch https://raw.githubusercontent.com/microsoft/onnxruntime/v1.21.0/ThirdPartyNotices.txt notices.txt
fetch https://raw.githubusercontent.com/microsoft/onnxruntime/v1.21.0/LICENSE mit.txt
for f in tensorflow-lite tensorflow-lite-api;do fetch "https://repo.maven.apache.org/maven2/org/tensorflow/$f/2.16.1/$f-2.16.1.aar" "$f.aar";done
sha256sum -c <<'CHECK'
8b675e9680b8cc02dca706a5e3b4e35cc8506de5bdf206fdae68081cbd804414  rt.aar
885b95bc9e47a4aa5cf8e71523aed9b05e397cfef1ea09773f13fea8b649fcee  tensorflow-lite-api.aar
34b065817e294e7dd3569504e8b9454938ceae453b6a459da54d5f6e45d3c94e  tensorflow-lite.aar
9ca9acddb6525a194ec8ac7a87f24fbba7232a9a15ffa1af0c1224fcd888e47c  tokenizer.json
a809cd290b4d6a2e8a9d5dad076e0bd695b8091974e0eed1052b480b2f21b6dc  detect.zip
933577110303a2964096d19b6f15d3b4639bef7f99481ac0b61d9f3ad72f392a  model_q4.onnx
8c06e8cff286a4a117b3b246a4c7da68428a144af757823db50e3d6520941ec6  notices.txt
2f07c72751aed99790b8a4869cf2311df85a860b22ded05fa22803587a48922c  mit.txt
CHECK
unzip -oq detect.zip
for f in rt tensorflow-lite tensorflow-lite-api;do unzip -oq "$f.aar" -d "$f";done
