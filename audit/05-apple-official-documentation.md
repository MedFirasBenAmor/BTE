# Apple and web-platform official evidence

Reviewed 2026-12-13. Apple pages requiring JavaScript were read through their official `.md` endpoints. Native AVAudioSession APIs are **not** JavaScript APIs. Each entry distinguishes documented behavior from its relevance to HearLink. Confidence refers to the stated evidence, not the untested end-to-end device setup.

| ID | Official source | Supporting evidence (paraphrased) | Confidence / scope |
|---|---|---|---|
| A01 | [AVAudioEngine](https://developer.apple.com/documentation/avfaudio/avaudioengine) | Native node graph with real-time rendering and input/output nodes | High; native architectural capability only |
| A02 | [AVAudioSession](https://developer.apple.com/documentation/avfaudio/avaudiosession) | Session communicates audio use to OS; category/mode and activation affect shared audio behavior | High; no promise that two apps can independently control the same route |
| A03 | [playAndRecord](https://developer.apple.com/documentation/avfaudio/avaudiosession/category-swift.struct/playandrecord) | Supports simultaneous recording/playback; default nonmixable behavior; background audio requires native background configuration | High; cannot transfer native background guarantees to Safari |
| A04 | [allowBluetoothA2DP](https://developer.apple.com/documentation/avfaudio/avaudiosession/categoryoptions-swift.struct/allowbluetootha2dp) | A2DP is output-only. Native playAndRecord may allow it from iOS 10; HFP has routing priority when both options and profiles apply | High; option requires accessory support and is not exposed by HearLink |
| A05 | [setPreferredInput](https://developer.apple.com/documentation/avfaudio/avaudiosession/setpreferredinput(_:)) | Requests an available input after category/mode/activation; inspect currentRoute to confirm | High; a preference is not arbitrary route enforcement |
| A06 | [allowBluetooth (legacy/deprecated)](https://developer.apple.com/documentation/avfaudio/avaudiosession/categoryoptions-swift.struct/allowbluetooth) | Selecting HFP input switches output to the paired HFP endpoint; selecting HFP output likewise switches input | High for documented coupling; do not infer that Audio2Ear necessarily uses this route |
| A07 | [allowBluetoothHFP](https://developer.apple.com/documentation/avfaudio/avaudiosession/categoryoptions-swift.struct/allowbluetoothhfp) | HFP devices can be made available for input with record/playAndRecord | High; check SDK availability when designing native code |
| A08 | [Safari 16.4 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-16_4-release-notes) | A subset of AudioSession Web API was added; release available on iOS/iPadOS 16.4 | High; feature detection still needed, not parity with AVAudioSession |
| A09 | [Apple QA1799 microphone selection](https://developer.apple.com/library/archive/qa/qa1799/_index.html) | Native availableInputs/data sources permit microphone preferences, dependent on active category/mode | High; historical API guidance, not AudioLink compatibility |
| A10 | [WebKit bug 282939](https://bugs.webkit.org/show_bug.cgi?id=282939) | Reports unexpected capture/output selection on iOS 17.6.1 and 18.1; page status NEW when consulted | Medium: official issue tracker with reporter observations, not a universal behavior guarantee |
| A11 | [WebKit bug 218012](https://bugs.webkit.org/show_bug.cgi?id=218012) | Reports capture-related category/volume changes and context-order/session workarounds; status RESOLVED CONFIGURATION CHANGED | Medium: historical evidence, not proof of a fix on this iPhone |
| A12 | [WebKit bug 252746](https://bugs.webkit.org/show_bug.cgi?format=multiple&id=252746) | WebKit discussion explains why Web Audio and media-element audio may have different mute/mixing behavior | Medium; historical Safari 16 behavior, supports testing session semantics rather than assuming equivalence |
| A13 | [WebKit media capture guidance](https://webkit.org/blog/7763/a-closer-look-into-webrtc/) | Safari capture support and user consent/security-origin requirements | High for principle; 2017 restrictions are not a current full compatibility matrix |
| A14 | [W3C Audio Session draft](https://www.w3.org/TR/audio-session/) | Type/state API describes audio interaction; draft interface does not expose native preferredInput or category-option flags | High for draft API shape; implementations vary |
| A15 | [Web Audio specification](https://webaudio.github.io/web-audio-api/) | Audio graph, destination and media-source semantics; an audio element supplying a source node is routed through the graph | High for API semantics, not proof of deployment/hardware behavior |
| A16 | [W3C Media Capture](https://www.w3.org/TR/mediacapture-streams/) | Secure-context capture, constraints, settings, permission and device exposure | High for standards semantics; effective settings must be checked |
| A17 | [W3C Audio Output Devices](https://www.w3.org/TR/audio-output/) | Element sink selection is permission/browser dependent | High for API scope; does not prove availability on an untested Safari version |

## What these sources do not establish

No cited Apple source certifies HearLink, Audio2Ear or the original AudioLink. A04 cannot create A2DP support in an accessory. A05 cannot override the coupling described in A06. A08/A14 do not provide a web equivalent of native `mixWithOthers`, `availableInputs`, `currentRoute` or `setPreferredInput`.

**Conditional blocker:** if the target output is an iOS HFP route, independent built-in microphone retention conflicts with A06. Whether that condition describes the specific Audio2Ear path is **UNKNOWN** pending official transport clarification or a route-observed hardware test. Native code offers better observation/control but is not a documented escape from this limitation.

No current all-version Safari support claim is made for setSinkId, background capture, or lock-screen operation. The exact iPhone model, iOS build, Audio2Ear version and active route must be recorded before attributing a failure to a platform version.
