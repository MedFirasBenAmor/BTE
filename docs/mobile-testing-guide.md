# Mobile testing guide

Use the production HTTPS URL on a current Android Chrome and iOS Safari device. Confirm the browser shows a secure context and the microphone permission prompt appears only after tapping Start listening.

Test the initial muted state, Live listening, Multimedia with a local MP3/WAV/MP4, Mixed mode, independent gains and mutes, EQ reset, repeated Start/Stop, and switching modes while active. Confirm that denying permission gives a readable error and that stopping ends microphone capture.

Pair wired headphones, Bluetooth headphones, and a compatible BTE hearing aid through the operating system settings. Select the device as the system media output before starting HearLink. Record route changes, latency, dropouts, and microphone behavior. Browser output labels are not proof that a BTE device is connected.

For physical hearing-aid evaluation, use a calibrated coupler or hearing-aid test box and follow [the measurement procedure](testing-guide.md). Do not test the prototype directly on a hearing-impaired person. Acoustic SPL, real BTE compatibility, end-to-end latency, and clinical effectiveness remain unverified until measured on hardware.
