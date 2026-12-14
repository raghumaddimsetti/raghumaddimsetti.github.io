# Chanakya Android personal beta

Android 11 or newer. Home → Train. Wait for the prompt, say “Hi Chanakya” in a quiet room and pause. Start arms the local microphone once for up to 30 minutes. The Stop control is on Home and in the notification. Turn off background matching before using ordinary voice input. Match quality varies. This is not speaker verification. A nearby sound can trigger a greeting. Android may stop a service or suspend it during sleep.

Activity visible and unlocked: match greets and listens for a command. In the background a match requests a notification and generic spoken greeting. Tap the notification to open Coach. Android speech recognition and speech synthesis may use provider servers. Telugu requires voice support on your device. Text and guided prompts work locally. No generative AI service or API key is included.

The app bundles its own web interface and stores its data separately from the PWA. App lock uses Android biometrics or the device credential. Only the Private memory note is passphrase-encrypted. The local feature template is not encrypted. Forget removes it. Uninstall clears local data. Save important notes before removing. No raw microphone files are saved. The app has no internet permission. Calendar export writes to Downloads.

## Build
Linux, Java 21, OpenSSL and zip. Put Android build tools 35 (android-15 folder), platform 35 (android-35 folder), and org.eclipse.jdt ecj-3.38.0.jar in the SDK directory. Run SDK=/your/sdk bash build.sh from this directory. The test signing key is ephemeral. Each rebuild is a separate test installation, so existing versions may require uninstalling before reinstalling. Use your own persistent signing setup for production. Never commit signing secrets.
