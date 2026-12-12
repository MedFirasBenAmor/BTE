# Diagnostic test matrix

Use one calibrated or repeatable sound source, fixed gain, fixed distance, 10-second windows, and the same phone orientation. Record RMS and peak from the copied JSON. Do not compare casual speech recordings from different rooms.

| Case | Platform / condition | Page | Profile | Status |
| --- | --- | --- | --- | --- |
| M01 | Android Chrome, no Bluetooth | Isolated diagnostic | A then B–H where supported | Pending hardware test |
| M02 | Android Chrome + AudioLink | Isolated diagnostic | A then B–H | Pending hardware test |
| M03 | iPhone Safari, no Bluetooth | Isolated diagnostic | A then B–H | Pending hardware test |
| M04 | iPhone Safari + AudioLink | Isolated diagnostic | A then B–H | Pending hardware test |
| M05 | iPhone Safari + AudioLink, Audio2Ear off | Isolated diagnostic | A, B, H | Pending hardware test |
| M06 | iPhone Safari + AudioLink, Audio2Ear on | Isolated diagnostic | A, B, H | Pending hardware test |
| M07 | iPhone Safari, same conditions | HearLink Live mode | Original request | Pending hardware test |
| M08 | Android Chrome, same conditions | HearLink Live mode | Original request | Pending hardware test |

For every row record: device model, iOS/Android version, browser version, accessory firmware/app version, profile, requested/effective settings, supported constraints, selected-device display, context sample rate, channel count, raw RMS/peak dBFS, each post-stage RMS/peak, original displayed peak %, context/audio-session state, route changes, errors, and warnings.

Decision rule: compare M03 vs M07 before attributing a low number to HearLink DSP. Compare M03 vs M04 before attributing it to Bluetooth. Compare M05 vs M06 before attributing it to Audio2Ear.
