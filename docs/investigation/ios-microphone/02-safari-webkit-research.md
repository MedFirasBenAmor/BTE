# Safari and WebKit research

## Confirmed platform facts

- The [Media Capture and Streams specification](https://www.w3.org/TR/mediacapture-streams/) defines `echoCancellation`, `autoGainControl`, `noiseSuppression`, `latency`, `channelCount`, `sampleRate`, `sampleSize`, and `deviceId` as constrainable audio properties. Requested values are selected on a best-effort basis unless made mandatory.
- [`getSettings()`](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/getSettings) reports current settings where exposed; [`getConstraints()`](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/getConstraints) reports the last applied constraints; [`getCapabilities()`](https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/getCapabilities) is newer and may be absent on older Safari versions.
- Safari/iOS 16.4 introduced `navigator.audioSession` support according to the [Web Features Explorer](https://web-platform-dx.github.io/web-features-explorer/features/audio-session/). The [Audio Session API](https://www.w3.org/TR/audio-session/) defines `play-and-record` for simultaneous capture/playback and state values `inactive`, `active`, and `interrupted`.
- [MDN’s AudioSession reference](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type) describes `play-and-record` as appropriate for microphone/real-time communication, but marks the API experimental and limited availability. It must be feature-detected.
- [WebKit bug 282939](https://bugs.webkit.org/show_bug.cgi?id=282939) documents iOS `getUserMedia({audio:true})` not returning the system-selected device in some Bluetooth scenarios. Device labels/settings alone are not conclusive evidence of physical microphone selection.
- [WebKit bug 218012](https://bugs.webkit.org/show_bug.cgi?id=218012) documents output-volume/routing changes after microphone permission, including reports that disabling the three processing constraints did not resolve them. It is evidence of route sensitivity, not evidence of an input-level defect in HearLink.
- AudioWorklet is supported by Safari/WebKit; [Safari Technology Preview 116 notes](https://developer.apple.com/documentation/safari-technology-preview-release-notes/stp-release-116) record its default enablement. HearLink has a WaveShaper fallback if creating the worklet fails (`src/audio/audio-engine.js:23-24`).

## Consequences for this investigation

No browser API can authoritatively name the physical iPhone or AudioLink microphone in every Safari route. The diagnostic records exposed labels, settings, capabilities, route-change events, and raw PCM metrics, but labels must be treated as observations only.

Audio2Ear is an accessory/application behavior, not a Safari Web API. There is no documented web API to inspect or control it. Its effect must be tested as an external condition in the matrix, not inferred from code.

HFP versus high-quality multimedia routing is controlled by iOS and the accessory profile. A page can request capture and declare an audio session type; it cannot select Bluetooth transport/profile directly.
