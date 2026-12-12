# Bluetooth audio routing

Safari uses iOS-managed audio routes. HearLink can list output devices and use `setSinkId()` only where the browser exposes it (`src/audio/audio-devices.js:1-9`); it cannot select a Bluetooth microphone, HFP profile, hearing-aid transport, or MED-EL AudioLink firmware behavior.

The successful multimedia demonstration confirms a media-output path to the MED-EL SONNET. It does not demonstrate that iOS selected the same route, profile, or microphone when `getUserMedia()` activates input. HFP/telephony capture commonly has different routing and bandwidth behavior from high-quality media output, but this repository has no physical measurement proving it occurs here.

Use the diagnostic profile matrix to compare no-Bluetooth and AudioLink runs. Treat a Safari label such as “iPhone Microphone” as non-authoritative because [WebKit bug 282939](https://bugs.webkit.org/show_bug.cgi?id=282939) describes system-selected device reporting failures. Record observable route changes, `devicechange`, track mute/unmute, Audio Session state, and raw dBFS.

Audio2Ear must be toggled only as an external test condition. No web API exposes its state, so HearLink cannot report whether it is actually enabled.
