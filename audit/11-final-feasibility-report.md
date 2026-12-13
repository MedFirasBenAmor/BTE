# Final feasibility verdict

Baseline: `main` / `f311f2aca55c631e69a073ada854c1ab0c42d852`, audited 2026-12-13. Source code and configuration were not changed. No deployment or hearing-device access occurred.

**HearLink already implements continuous microphone-to-system-output DSP. The requested iPhone built-in microphone → Audio2Ear → original AudioLink → SONNET route is not proven.** Core rendering works in synthetic desktop tests; application robustness defects and unresolved cross-app routing constraints prevent an end-to-end readiness claim.

## Six separate verdicts

| Area | Classification | Finding |
|---|---|---|
| Existing engine readiness | VERIFIED for basic graph; BLOCKED for robust shutdown/protection guarantees | Real nodes/processors work; F02/F03/F04 must not be mistaken for passing safety requirements |
| Real-time multimedia generation | VERIFIED | Browser PCM output from capture and files is continuous, without microphone file creation; `audio-engine.js:32,54–59`, browser evidence |
| iOS web compatibility | REQUIRES HARDWARE TESTING | API strategy exists, but first-start activation, session/route retention, background/lock behavior are not validated on the actual iPhone |
| Audio2Ear interoperability | REQUIRES HARDWARE TESTING | Official third-party media workflow exists; simultaneous HearLink capture and Audio2Ear session coexistence are undocumented |
| AudioLink compatibility | SUPPORTED BY OFFICIAL DOCUMENTATION for AudioLink↔SONNET/product media functions; REQUIRES HARDWARE TESTING for requested live path | Exact Bluetooth profile/transport and split-input behavior remain UNKNOWN in accessible official sources |
| Overall end-to-end feasibility | REQUIRES HARDWARE TESTING | Plausible composition only if actual route retains phone capture and downstream output; HFP split-route condition is a documented obstacle, not proof the entire concept is impossible |

## Confirmed application findings

| ID | Priority | Source / reproduction | Conclusion |
|---|---|---|---|
| F01 | High | `src/main.js:41`, `audio-devices.js:11–13`, README `:35` | Output selector calls source HTML element's sink method, not graph context sink; claimed context routing is absent |
| F02 | High | `audio-engine.js:45–62`, `microphone.js:12–15,32–34`; `browser-results.json:engine.stopDuringCapture` | Delayed Start completed after Stop and enabled running capture/output target; no cancellation generation/token |
| F03 | High | `audio-engine.js:45–59`, `microphone.js:12,26,33–34`; `engine.concurrentStarts` | Overlapping Starts overwrite capture ownership; one live track remained after Stop |
| F04 | High | `audio-engine.js:30,43`, `limiter-processor.js:5–11`; `render-results.json:render` | Fallback does not preserve worklet ceiling and exceeded unity in oversampled stress renders |
| F05 | Medium | `audio-session.js:20–29`; `logic-results.json:listenerLifecycle` | Context listeners accumulate across capture starts; clearObservation does not remove them |
| F06 | High | `audio-session.js:23–26`, `audio-engine.js:38–41`; browser simulated event results | Mute warns without a recovery latch; unmute ignored; device listener is one-shot |
| F07 | High | `audio-session.js:5–29`, `audio-engine.js:53–56`; mediaOnlySuspension and logic event counts | AudioSession state is not subscribed; fresh media-only sessions lack context/route observation |
| F08 | Medium | `audio-engine.js:47–54,73` | “iOS-first” capture order actually applies on all platforms and differs when media loaded first; resume follows asynchronous work. Actual Safari failure unverified |
| F09 | Medium | `audio-engine.js:16–34,45–59,74`, `main.js:28,30,38–39` | Initialization is not promise-serialized; mode/recovery errors lack guaranteed engine rollback; no processorerror/media-error shutdown hook; destroy does not rebuild/reset full state. These paths were inspected, not all executed |
| F10 | Low | `main.js:38,40,43` | Each import adds media handlers and each mic start appends device options; no replace/deduplication. Static finding |
| F11 | Medium | `microphone.js:13–20`, `platform.js:12,25`; logic fallback evidence | Browser-default fallback silently abandons exact input; effective settings collected but not evaluated by UI |
| F12 | Medium | `main.js:39`, `audio-engine.js:61`; browser mediaProgressWhileLive | Media can be played again in Live mode; intended source exclusion not enforced |

The existence of these defects does not establish which caused the user's original iPhone issue. They are independently actionable audit results, with no remediation applied.

## Explicit answers

**Can the existing application work without modification?** Yes for a controlled foreground, sequential-start microphone/DSP/output experiment on a supported browser; this worked with synthetic desktop input. It cannot currently be declared reliable for the exact target hardware, especially across asynchronous Stop, route changes or limiter fallback. The right next step is the scoped bench experiment, not an assurance that deployment fixed the hardware path.

**What is correctly implemented?** Standard browser capture; supported-constraint filtering; an iOS latency-request distinction; media decoding into the same DSP graph; filters/EQ/compression; actual worklet PCM clipping; default-muted master with bounded gains; raw floating-point microphone measurements independent of master; normal sequential capture teardown; local-only source handling. See reports 02/03/08 and source references there.

**What is missing?** Cancellation-safe lifecycle ownership; consistent failure/interruption handling; accurate output-sink targeting; a fallback with the same measured protection; evidence of effective physical input and actual downstream route; verified Audio2Ear coexistence. No missing file encoder or HTML playback bridge is necessary to make a continuous signal—the graph already does that.

**What are the technical blockers?** Confirmed application faults F01–F12 and an unresolved route condition: Apple's [HFP routing documentation](https://developer.apple.com/documentation/avfaudio/avaudiosession/categoryoptions-swift.struct/allowbluetooth) couples input and output. If that is the target path, independently retaining the built-in microphone is blocked by that documented route model. Which transport Audio2Ear actually establishes is not specified by the reviewed manufacturer material. Do not replace an unknown with an A2DP/HFP assumption.

**Is native iOS necessary?** Not established. Native AVAudioEngine/AVAudioSession offers route inspection and input/category preferences, as documented in [setPreferredInput](https://developer.apple.com/documentation/avfaudio/avaudiosession/setpreferredinput(_:)). It does not guarantee this accessory path or Audio2Ear coexistence. First identify the web failure, then test a native route only if necessary; no rewrite was performed.

**Smallest validating experiment?** On the approved bench, enable Audio2Ear, reopen HearLink, verify a low-level local file in Multimedia; enter Mixed with mic muted and explicitly replay the paused file; identify the raw capture source acoustically with master zero; then isolate and forward a phone-local probe, requiring downstream disappearance when HearLink mic mute is enabled. This is H02–H05 in [10](10-hardware-validation-protocol.md). It tests the complete concept without a new app or gain increase.

## Evidence strength and limits

Existing `npm test`: **7/7 PASS**. Vite build: **PASS**. Additional muted desktop Chromium and Node audit harnesses verified core audio and reproduced the listed failures. These observations are saved with scripts and exact values in [08](08-local-test-results.md). No iPhone, Android hardware, Audio2Ear, AudioLink, SONNET or clinical measurement was performed.

The prior user-reported media streaming success is useful context, not audited end-to-end live-capture evidence. Manufacturer guidance [M02](https://blog.medel.pro/en-us/support/wireless-connectivity-tips-and-tricks/) covers a playback workflow; it does not settle simultaneous capture.

Actual physical input selection, radio stability, end-to-end latency and output safety remain pending. Digital limits do not establish acoustic safety or implant stimulation safety. HearLink remains an experimental engineering prototype.
