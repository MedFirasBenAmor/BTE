# MED-EL official evidence: original AudioLink and Audio2Ear

Reviewed 2026-12-13. This report concerns **original AudioLink**, not AudioLink XT, AudioStream or SONNET 3. No forum user reviews or third-party compatibility claims are treated as proof.

| ID | Official URL | Supported finding | Confidence |
|---|---|---|---|
| M01 | [AudioLink product and technical data](https://www.medel.com/hearing-solutions/accessories/connectivity/audiolink) | Original AudioLink supports SONNET; marketed functions include hands-free calls, remote microphone and direct audio input | High for product family/functions; no tested HearLink result |
| M02 | [MED-EL professional connectivity guidance](https://blog.medel.pro/en-us/support/wireless-connectivity-tips-and-tricks/) | Bluetooth Classic accessory. Non-call media uses Audio2Ear or cable. Enable Audio2Ear before opening/reopening the desired media app | High for documented workflow; simultaneous third-party capture not specified |
| M03 | [Listening to music support](https://www.medel.com/support/product-support/accessories/audiolink/audiolink_listeningmusic) | Documents wired input and Audio2Ear wireless phone-to-AudioLink-to-processor streaming | High for supported input paths, not transport internals |
| M04 | [Audio2Ear App Store listing, developer MED-EL](https://apps.apple.com/us/app/audio2ear/id1482744042) | Listing names SONNET/SONNET 2 and myMED-EL ID; consulted listing version 1.2, iOS 9.2 minimum | High for publisher listing; store minimum is not current HearLink/iOS interoperability evidence |
| M05 | [Talking on the phone](https://www.medel.com/support/product-support/accessories/audiolink/audiolink_talkingonthephone) | Calls/VoIP use AudioLink; instructions position its microphone near the mouth | High for intended call use; no confirmation of independent iPhone input |
| M06 | [Remote microphone support](https://www.medel.com/support/product-support/accessories/audiolink/audiolink_remotemicrophone) | Remote mic is activated using the mic button; distinct from phone-generated audio | High for accessory operation; button is not a proven HFP-uplink mute |
| M07 | [Official downloads](https://www.medel.com/support/product-support/accessories/audiolink/downloads) → [Quick Guide AW37282_3.0](https://sfc02.cdn.medel.com/docs/default-source/support-downloads/aw37282_30_quick-guide-audiolink-%28en-english%29.pdf?auto=format) | Printed pp. 8–10 pairing; 12–13 calls; 14 wired music; 16–17 remote mic | High; fetched with curl and read using pdftotext after web tool PDF fetch failed |

## Transport questions and evidence gaps

**Audio2Ear supports third-party playback: SUPPORTED BY OFFICIAL DOCUMENTATION (M02).** Its instructions explicitly involve opening another desired app. This is stronger evidence than observing one successful local playback test, but it is not a statement that every app/session type is supported.

**Audio2Ear transmission mechanism: UNKNOWN beyond the documented wireless function.** The reviewed publisher/product/support pages do not specify codec, sample format, OS session flags, HFP-versus-proprietary transport, or whether Audio2Ear consumes another app's PCM versus enabling a system route. Do not label it an A2DP-to-HFP converter as a verified fact. No public integration API was identified in these sources; absence in this review is not proof that no private SDK exists.

**Exact original AudioLink Bluetooth profile list: not verified from an accessible official full manual.** Official pages establish Bluetooth Classic/call use but do not enumerate HFP/A2DP/SPP/iAP versions. Quick Guide M07 does not contain a profile table. Search located third-party mirrors of manufacturer manual AW37299_2.0, but they were not used as compatibility evidence under the official-source restriction. An attempt at the [FCC-hosted filing attachment](https://apps.fcc.gov/eas/GetApplicationAttachment.html?id=4296618) returned HTTP 403. Thus HFP involvement is a plausible hypothesis; native A2DP support is unverified, **not** inferred from successful music playback. Obtain the exact shipped user manual or a written MED-EL specification before making a categorical profile claim.

**Simultaneous phone mic capture + Audio2Ear output: REQUIRES HARDWARE TESTING.** None of M01–M07 explicitly documents this composition, Safari session coexistence, or built-in iPhone microphone retention. This unanswered question is central to feasibility.

**AudioLink mic versus processor mic:** the remote accessory microphone, the HFP call input and the SONNET ambient microphones must not be conflated. M03's mixing controls concern streamed source versus processor microphone sound. M06's remote-mic button controls an accessory mode. Neither proves all AudioLink capture paths are electrically disabled in every Bluetooth mode.

## Scope of privacy and target hardware claims

HearLink's local-only code has no Audio2Ear login or upload path. Audio2Ear is a separate application: M04 requires an account and publishes its own privacy disclosures. HearLink's no-account/no-collection claims cannot automatically be extended to that separate application's behavior. No credentials, personal device identifiers or real captured audio were collected in this audit.

The user's earlier successful multimedia demonstration is recorded as **user-reported prior evidence**, not a measurement reproduced here. It narrows the question to capture/session/input identity but does not prove the desired end-to-end live route.
