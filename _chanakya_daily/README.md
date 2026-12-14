# Chanakya Daily • accessibility beta

Android 11+, ARM64. Separate install and data from earlier Chanakya apps. Self-signed beta, no automatic updates. An old test signature may require a separate reinstall. Keep your own copies of important information. This app is not a safety or medical aid.

## Start
Choose Enable voice mode on first launch and allow microphone access through Android. Android speech services can process audio and spoken replies online. System accessibility controls may be needed for permission and lock prompts. Say Help, English, Telugu, Vision help, Repeat, Stop listening, or Manual mode. Hands-free mode listens after each reply for up to 10 minutes and stops on inactivity or leaving the foreground. It cannot listen during playback. Use Interrupt to restart. If Voice Access holds the microphone, pause it after launch.

## Camera and utility commands
- Read document / డాక్యుమెంట్ చదువు. Hold the rear camera upright over a well-lit page and pause for the spoken countdown. Grant camera access on first use. Wait for processing. Text is split into spoken parts. Say Next or Previous. Phone processes the photo locally using Tesseract. Text may be misread or truncated after 12,000 characters. Verify numbers, instructions and important details independently.
- What colour / రంగు చెప్పు. Estimates the centre patch. Uneven lighting changes results.
- Battery / బ్యాటరీ. Open maps. Dial followed by digits. Dialler and maps need confirmation and compatible phone apps. Place calls manually. Open ChatGPT launches an external app or web page without transferring the conversation.
- Daily check in, Set goal, Read goal, Habits, Log sleep, Weekly report, I am worried, I feel angry, Listener, Mentor, Five minute timer, Time left, Pause timer, Report, Set a reminder at 7 PM. App reminders require the active app. Private memory is a separate passphrase-protected note. Other optional logs and the wake template are not encrypted.

## Optional cloud service
No model key or hosted server ships in the app. Guided responses remain local. Only use a server you control. API usage and hosting may incur charges. Do not enter an OpenAI API key in the APK.
1. In server/, run node test.mjs for mocked checks. Using a Cloudflare Workers account with Wrangler configured, run npx wrangler deploy to deploy worker.mjs. It rejects requests until both secrets are configured.
2. Set OPENAI_API_KEY and PHONE_TOKEN using npx wrangler secret put OPENAI_API_KEY and npx wrangler secret put PHONE_TOKEN. Use a distinct random phone token of 32 bytes or more. Keep secrets out of source and chat. Configure spending limits, rate limits and access restrictions appropriate to the deployment. Default model gpt-4.1-mini can be overridden through MODEL.
3. In Profile → AI connection → Set private server, enter your HTTPS endpoint and the separate phone token. Connection details stay in app memory only. Configuration alone does not verify reachability. Never use someone else's server.
4. In hands-free mode say AI chat, then Yes. Conversation text (up to five recent AI messages) goes through the endpoint to OpenAI. Say Stop AI to exit. Describe scene requires separate confirmation per photo. This sends one downsized JPEG. Do not capture people without permission, personal documents or private information. Never rely on scene descriptions for road crossing, navigation or danger assessment. No AI response executes phone actions.
5. For guided use skip server setup. The external Open ChatGPT command does not activate in-app AI.

## Optional offline wake
On Profile, use Optional wake training. Stop hands-free mode, select Train and wait for the prompt. Say Hi Chanakya once, then pause. Start enables local microphone matching for at most 30 minutes or one match. This is experimental audio pattern matching, not identity verification. A notification includes Stop. Forget deletes the saved pattern. Android may suspend it. When locked, a match attempts a generic greeting and notification, not private voice commands.

## Build
Linux with Python 3, Java 21, zip, curl, unzip, OpenSSL, platform 35, build-tools 35, Eclipse ecj-3.38.0.jar. Under SDK put android-35/android.jar, android-15/ (build tools) and ecj-3.38.0.jar. Run SDK=/path/to/sdk bash build.sh. prepare.sh downloads checksum-pinned Tesseract4Android 4.8.0 and tessdata_fast English/Telugu. Licences in assets. The default test key is ephemeral. For your own releases set SIGNING_KEYSTORE, SIGNING_ALIAS, STORE_PASSWORD and KEY_PASSWORD outside the repository. For upgrades configure your own persistent signing outside source control.

## Chanakya Daily additions
- Say Offline tutor, then Yes, then a short English study question. Stop tutor exits. The small SmolLM2 135M quantized model is bundled. It keeps only the previous turn while in this mode. Local inference uses no server. Recognition and playback can still depend on Android online services. Expect occasional nonsense, repetition, errors or slow responses. Never use this for medical, safety or other consequential decisions. Allow about 1 GB free for installation and extraction. The first run copies the model into app-private storage.
- Say Find objects or వస్తువులు చెప్పు. The rear camera takes one photo, and SSD MobileNet estimates up to four common objects and their position in the frame. This is a snapshot rather than continuous vision. Results may omit or mislabel objects. No distance estimates, obstacle avoidance, or permission to move. Do not rely on the output to cross roads, take medication or handle emergencies. This command does not send the image to the AI server.
- Say Slow down, Faster or Normal speed. Android vibrates briefly when recognition is ready if supported. The Interrupt button restarts the interaction while in voice mode. Full-duplex interruption during playback is not supported.
- Use bash build.sh. In addition to OCR resources, models.sh retrieves pinned dependencies and large weights. Rebuilds need a network connection and adequate temporary disk space. Java model smoke test in tests/ runs on a desktop with the ONNX Runtime Java 1.21.0 desktop JAR on the classpath, compiled tokens.bin and model_q4.onnx in the working directory. See tokens.py for the tokenizer conversion.
- This experimental build has no production signing key, Play Store release, physical accessibility certification or live cloud service. It cannot directly read private messages or block other apps.
