# Microphone capture audit

Baseline and evidence labels: [01](01-repository-architecture.md). Local measurements: [08](08-local-test-results.md).

## Request and effective configuration

| Item | Verified implementation | Limitation |
|---|---|---|
| Capture API | `navigator.mediaDevices.getUserMedia` through injected navigator reference, `microphone.js:6–15` | No native AVFoundation access |
| iPhone/iPad detection | UA match, or MacIntel with multiple touch points, `platform.js:1–3` | Detection heuristic; not a hardware-route detector |
| Processing | Supported `echoCancellation`, `noiseSuppression`, `autoGainControl` all requested false initially; checkbox requests all three true, `platform.js:17–25`, `main.js:35` | Boolean preferences and supported names do not prove effective processing; checkbox is not three independent experiments |
| Latency | 0.01 requested only for non-iOS, `platform.js:23` | Preference, not measured latency |
| Rate/channels/sample size | Not explicitly constrained | Browser chooses; no hardcoded capture PCM format |
| Device selection | `deviceId: {exact: ...}` if supported, `platform.js:12,25`; enumerated options `main.js:40` | Enumeration can be filtered; exposed device ID/label is not proof of physical microphone |
| Fallback | On constraint errors or TypeError, `{audio:true}`, `microphone.js:13–15` | **F11:** discards explicit device selection and processing preferences; automatic fallback is not prominently disclosed |
| Effective properties | `getSettings/getConstraints/getCapabilities` fetched, `microphone.js:17–20` | `micsettings` event carries results, but UI handler merely refreshes device lists (`main.js:43`); no comparison or user explanation |
| Source | `createMediaStreamSource`, `microphone.js:24–27` | Native hardware selection remains the browser's responsibility |
| Cleanup | `disconnect` and stop all currently stored tracks, `microphone.js:32–34` | Does not cancel pending acquisition; overwritten stream reference can leak a track (F02/F03) |

## Initialization and permissions

First Live/Mixed Start calls session setup and acquisition before context creation (`audio-engine.js:45–54`). Despite the comment about iOS, this condition is **not gated on iOS**, so it changes Android initialization order too (**F08**). If media was loaded first, a context already exists and the first-capture path is skipped (`:73`). `resume()` occurs after asynchronous permission/worklet initialization, not synchronously before the first await of the click handler (`main.js:29`, engine `:51–52`). Therefore direct-gesture unlocking on every Safari version is **REQUIRES HARDWARE TESTING**, not established by the code.

Permission denial is not retried as an unsupported constraint. The UI Start catch stops and shows the error (`main.js:29`); injected `NotAllowedError` was handled in the browser audit. Mode-switch and recovery catches do not perform equivalent cleanup (`main.js:28,30`). Actual iOS permission UI was not tested.

Secure-context/permission requirements are **SUPPORTED BY OFFICIAL DOCUMENTATION**: [WebKit capture guidance](https://webkit.org/blog/7763/a-closer-look-into-webrtc/) and [Media Capture specification](https://www.w3.org/TR/mediacapture-streams/). `vercel.json:10–15` permits same-origin microphone and configures HSTS/CSP; configuration inspection is not a new live-server header test. Loopback was a secure context in the desktop test. Opening an ordinary HTTP LAN IP on iPhone is not an equivalent deployment test.

## Can it retain the physical iPhone microphone?

**REQUIRES HARDWARE TESTING.** It can request an exposed input but cannot guarantee independent physical input/output retention. Reasons are the explicit-selection fallback (F11), browser-visible device restrictions, and iOS route coupling. The Apple evidence for HFP input/output coupling is A06 in [05](05-apple-official-documentation.md). WebKit bug reports are version-specific evidence, not proof of the current device's behavior (A10/A11).

External microphone selection can occur when the OS selects an HFP output, a user changes the route, an accessory connects, or a capture request reconfigures the session. Those are candidate situations, not observed iPhone results. Conversely Safari may expose/use the internal mic while switching output away from Bluetooth. Use controlled acoustic source localization in [10](10-hardware-validation-protocol.md), not the label alone.

The audit generated no recordings and exported no real device IDs. `browser-results.json` contains only synthetic measurements. The string `synthetic-selected-device` in `logic-results.json` is a fixture, not an identifier from a person or physical device.
