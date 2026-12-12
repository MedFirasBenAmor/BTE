# Root cause analysis

No physical iPhone measurement is present, so the root cause is **not established**. Statuses below distinguish static code evidence from hardware outcomes.

| ID | Hypothesis | Evidence / contradiction | Test | Status / confidence |
| --- | --- | --- | --- | --- |
| H01 | Incorrect percentage normalization | Confirmed: percentage is post-master 8-bit peak, not raw level (`audio-engine.js:50`) | Compare raw float peak with UI peak | Confirmed measurement issue / high |
| H02 | Analyser after attenuation | Confirmed: analyser follows master at line 26; defaults are 0.55 × 0.42 | Compare raw, mic-gain, master probes | Confirmed / high |
| H03 | Safari AGC | Constraints request AGC off, but effective result unknown | Profiles A/B/C and effective settings | Unverified / low |
| H04 | Safari noise suppression | Same limitation as H03 | Profiles A/B/E | Unverified / low |
| H05 | Echo cancellation attenuation | Same limitation as H03 | Profiles A/B/D | Unverified / low |
| H06 | Wrong Bluetooth microphone | Safari may not report system-selected device reliably | M03 vs M04, profile G, route events | Unverified / medium |
| H07 | Audio2Ear/session conflict | No web API exposes Audio2Ear | M05 vs M06 and H profile | Unverified / low |
| H08 | Context suspended/interrupted | Context/session state was previously not shown | Observe panel and event log | Unverified / low |
| H09 | Sample-rate/channel issue | Previously unobserved; no static defect shown | Compare settings/context values | Unverified / low |
| H10 | AudioWorklet/DSP issue | Existing meter is after DSP; raw probe separates it. Fallback exists. | Compare raw through limiter/master | Unverified for device issue / low |
| H11 | Bluetooth routing change | Known iOS route sensitivity, no local proof | M03/M04, lifecycle events | Unverified / medium |
| H12 | Normal amplitude misread as weak | 6% post-master peak equals ~−24.4 dBFS, not an SPL measurement | Compare raw dBFS with controlled source | Confirmed interpretation risk / high |

The evidence currently supports a strong first conclusion: the observed “6%” cannot be used to diagnose microphone sensitivity. It is measured after deliberate attenuation and DSP. Whether an additional iPhone/AudioLink capture defect exists remains unresolved.
