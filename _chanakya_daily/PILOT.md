# Chanakya Daily · Pilot guide

This is a free, local-first Android beta. Do not accept subscription payments through this build. There is no sign-in, central dashboard, analytics feed or automatic reporting of sessions. Connected cloud AI requires the operator's own service. Use an isolated pilot deployment and set usage limits before offering it to anyone.

## First session
1. Start on an unlocked Android 11+ ARM64 phone. Choose manual or opt-in voice launch. Microphone access can be declined. Set Telugu or English for the full guided flow.
2. Choose Profile and one of the ten Home presets. These set shortcuts, not separate accounts. Senior and Voice first enable larger text and reduce animation. Profile also provides the light theme and options to hide Home totals.
3. Try Household → Shopping or Student → Interview. My Life keeps every list, check-in, focus session, estimate, calendar export and spending report available regardless of the selected preset.
4. Say “Add task review chapter two”, “My tasks”, “Complete item one”, then “Yes”. Try “నా పనులు”, “పని జోడించు పాలు”, “నా రోజు”. Use “Set alarm at 7 AM” and decide whether to open Clock. Verify alarms in Clock. Built-in reminders require the app to be active.
5. For Hindi try “समय”, “जोड़ो दूध”, “सूची”. Tamil “நேரம்”, “சேர் பால்”, “பட்டியல்”. Kannada “ಸಮಯ”, “ಸೇರಿಸು ಹಾಲು”, “ಪಟ್ಟಿ”. These are limited command sets. Say “English” to return. Lists are session only until Keep lists is enabled.
6. Feedback and estimates are shared only through the Android share sheet. Estimates exclude tax and delivery. No messages are sent automatically.

## Testing with participants
Recruit volunteers with different goals and devices, including blind and low-vision people who already use TalkBack. Explain that speech providers may process audio online. Use fictional tasks, sample text and ordinary objects, not real private data. Let each person stop at any time. Ask permission before taking notes. Do not record voices or faces.

| Scenario | Observe |
|---|---|
| Launch and choose a language with TalkBack | Can the person finish without visual guidance? |
| Add, hear and complete one item | Was the right item confirmed? |
| Scan a printed page | Compare spoken text to the original. Record omissions. |
| Ask a study question, then end the tutor | Does the person understand when a reply is generated and may be wrong? |
| Decline a dialler or alarm request | No intent should launch after refusal. |
| Revoke microphone access and relaunch | Can manual controls be used? |
| Stop listening and leave the app | Verify the microphone indicator and any optional wake notification. |
| Remove all data on a test phone | Verify the app resets. Check separately for exported files. |

Record only anonymous task completion, errors, time, help needed, language, device and voluntary comments. Repeat the tasks once with no network. Compare daily use after one week. Ask which one feature people would miss, then ask what they would pay for it. Keep accessibility basics available without payment.

## Before a public release
- Fix any unwanted recording, sharing, wrong confirmation, inaccessible consent or impossible exit before expanding the pilot.
- Test actual Samsung hardware, speech providers, larger display settings, screen readers, battery use and recovery from interruptions. Review model mistakes in each supported language.
- Choose and back up a permanent app signing key before distributing an upgradeable build. Never publish it. The supplied APK uses an ephemeral beta key.
- Publish a reviewed privacy notice and support contact. Verify deletion, retention and incident handling for any connected services.
- If adding paid plans, validate billing, cancellation, receipts, entitlement checks, refunds and model cost per user before charging. Avoid collecting personal chat logs for analytics.
