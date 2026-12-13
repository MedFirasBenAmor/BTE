# Architecture alternatives — assessment only

No alternative was implemented. Source-based engine facts: reports [01–04](01-repository-architecture.md). Official evidence keys Axx/Mxx resolve in [05](05-apple-official-documentation.md) and [06](06-medel-official-documentation.md).

| Approach | Feasibility / confidence | Required changes and complexity | Hardware / latency / uncertainty |
|---|---|---|---|
| A. Existing web application | Core live PCM VERIFIED; exact target REQUIRES HARDWARE TESTING | No change needed for a controlled foreground feasibility test. Known lifecycle/output-selector/fallback defects prevent a robust-readiness claim | Existing iPhone/AudioLink/SONNET; potentially Audio2Ear as documented media enabler. OS/radio latency and internal-mic retention unknown |
| B. Alternative web output bridge | THEORETICALLY POSSIBLE; no demonstrated advantage for this target | MediaStreamAudioDestinationNode plus HTML audio/srcObject or context sink support; medium complexity to avoid duplicate playback, handle autoplay and cleanup | Same hardware. Extra browser buffering/playback surface possible. Does not override iOS HFP coupling or document Audio2Ear coexistence (A06/A15/A17) |
| C. Native AVAudioEngine + AVAudioSession | Native graph/control SUPPORTED BY OFFICIAL DOCUMENTATION; target split route still unverified | Rebuild DSP/UI, session/permission/interruption/route handling and output safety; high complexity. Better observability through native routes/preferences | Same accessory only if supported native route exists. A2DP option requires actual accessory profile support; cannot assume AudioLink is A2DP. Can request buffer preferences; radio delay remains (A01–A07) |
| D. Native app with Audio2Ear | THEORETICALLY POSSIBLE; cross-app capture coexistence UNKNOWN | Native graph plus coordinated activation/mixing experiments; high complexity and two app lifecycles | Same hardware and installed Audio2Ear. Native mixing options may help test one hypothesis, but cannot control Audio2Ear internals or force independent HFP route |
| E. Official wired AudioLink input | Accessory input SUPPORTED BY OFFICIAL DOCUMENTATION; live iPhone source still needs test | No app DSP rewrite for initial check; use existing audio output and manufacturer cable path | AudioLink cable/adapter and an iPhone-compatible wired audio-output adapter if absent. Removes the phone→AudioLink Bluetooth/session-converter variable; AudioLink→SONNET remains wireless. Total latency unknown (M03/M07) |

## Priority

Start with A and the differential capture test in report 10. It reuses the application and hardware and can separate playback transport from capture activation. If available already, E is the most direct control experiment to isolate the wireless phone-side path. Do not purchase hardware or build a native app merely because the old meter displayed 6%.

B is an experiment about browser playback semantics, not a promised fix. C or D becomes justified only after a measured web limitation is identified and a native routing experiment demonstrates the required input/output pair. A native implementation can improve lifecycle robustness but cannot make an unsupported accessory profile exist.

## Decision evidence needed

1. Can HearLink's local file still reach the same monitored output when microphone capture begins, with mic gain muted?
2. Can the raw input be independently localized to the iPhone while the downstream tone continues?
3. Does a live acoustic probe delivered only at the phone appear at the measured downstream output and disappear when HearLink mic mute is enabled?
4. If wireless fails, does the same graph work via the documented wired input without an input-device substitution?

Only after these checks can one distinguish a HearLink defect, browser session issue, coupled OS route, and unsupported accessory arrangement. No numerical feasibility percentage is meaningful without that evidence.
