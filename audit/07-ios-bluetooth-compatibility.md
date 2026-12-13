# iOS, Safari and Bluetooth compatibility boundaries

Evidence: source at baseline in [01](01-repository-architecture.md); Apple A01–A17 in [05](05-apple-official-documentation.md); MED-EL M01–M07 in [06](06-medel-official-documentation.md). Local fault reproduction is in [08](08-local-test-results.md).

| Potential blocker | Responsible layer | Evidence / verdict |
|---|---|---|
| Retaining internal mic with HFP output | iOS route policy, conditional on actual transport | A06 documents coupled input/output. Split-route guarantee is BLOCKED for that HFP condition; Audio2Ear transport itself UNKNOWN |
| Treating AudioLink as an ordinary A2DP speaker | Accessory/profile assumptions | M01–M07 do not establish A2DP support. UNKNOWN; do not rely on `allowBluetoothA2DP` alone |
| Another app's session interrupted by capture | Safari/iOS/Audio2Ear interaction | A03/A14 show session relevance; actual session choices in Audio2Ear are undisclosed. REQUIRES HARDWARE TESTING |
| User activation lost during asynchronous Start | HearLink/Safari | `audio-engine.js:51–52` awaits acquisition/worklet load before resume. Version-specific failure is a hypothesis, not reproduced on desktop |
| Capture changes route/volume | Safari/iOS | A10/A11 historical reports support testing; they do not diagnose this target device |
| Track mute/unmute not safely latched | HearLink | `audio-session.js:23–24` emits; engine `:38` warns only on mute and ignores unmute. Local simulated event leaves recovery false (F06) |
| No AudioSession state listener | HearLink | `audio-session.js:5–29` only reads state; does not subscribe to session state changes. Context state is only a partial proxy (F07) |
| Multimedia-only interruption missed | HearLink | Observation begins only in mic branch, engine `:53–56`. Fresh Media context suspension leaves recovery false (F07) |
| Device events missed/ambiguous | HearLink and browser exposure | Listener uses `{once:true}`, session `:26`; only one of two injected events is received (F06). Device availability is not a full output-route log |
| Session listener accumulation | HearLink | Anonymous context listeners never removed, session `:22,29`; five listeners after five observe/clear cycles (F05) |
| Backgrounding / app switching / screen lock | Safari/iOS and session competition | Native background entitlement guidance A03 is not a Safari entitlement. No visibility/page lifecycle strategy exists in `main.js`; target behavior requires hardware |
| Audio feedback / unintended speaker fallback | Whole physical system | No feedback detector; initial echo cancellation false; route preservation not guaranteed. Bench verification required |
| End-to-end delay / dropouts | Browser DSP + iOS + radio + processor | No measured target latency. Local baseLatency and renderer task time cannot certify the radio path |

## App defects versus hardware uncertainties

Local Start cancellation and stream-leak failures are **VERIFIED HearLink defects**, independent of any Bluetooth theory. The fallback limiter discrepancy is also an application defect. These can invalidate robustness and safe shutdown without explaining the historical 6% reading.

The historic 6% display is not the current measurement path: the current raw analyser is before mic gain (`audio-engine.js:55–56`); its input peak stayed constant with master zero during the browser audit. There is no basis to diagnose a weak iPhone microphone or increase gain from the old number.

The desired chain should be interpreted as a **hypothesis about system routing**, not a verified serial application API. Production code ends at the OS destination. Audio2Ear is not called by HearLink. Whether it can remain active while Safari captures must be measured, and the active physical mic must be identified separately.

## Native control is broader, not unlimited

A native app could inspect `currentRoute`, request an available built-in input, configure mix/category options and observe route interruptions (A02/A05/A09). That makes route diagnosis more precise. It does not prove that Audio2Ear remains compatible, that AudioLink exposes A2DP, or that iOS permits a split HFP route. A native rewrite is **not yet justified as necessary**, and it is **not a guaranteed solution**.

Until the smallest controlled experiment in report 10 is performed, attributing the overall failure exclusively to Safari, Audio2Ear or AudioLink would exceed the evidence.
