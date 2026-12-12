# Microphone acquisition analysis

## Existing request

HearLink uses this requested audio constraint object:

```js
{ echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: 0.01 }
```

It is passed to `getUserMedia()` at `src/audio/microphone.js:4-7`. The values are not `exact`; Safari may ignore unsupported optional constraints. The original code did not inspect `getSupportedConstraints()`, capabilities, constraints, label, mute state, or track lifecycle events.

## New capture evidence

The engine now captures requested constraints, effective settings, effective track constraints, and capabilities (`src/audio/microphone.js:8-16`, `src/audio/audio-engine.js:37-39`). The temporary panel observes `mute`, `unmute`, `ended`, `devicechange`, and Audio Session state changes (`src/ui/audio-diagnostics.js:14-16`).

The isolated page obtains a direct browser microphone stream with no HearLink DSP (`src/diagnostics/ios-microphone.js:16`). It exposes `navigator.mediaDevices.getSupportedConstraints()`, `enumerateDevices()`, track state, settings, constraints, capabilities, context state/sample rate, and audio-session state.

## Acquisition profiles

| ID | Variable changed | Request |
| --- | --- | --- |
| A | Browser baseline | `audio: true` |
| B | Processing disabled | all three processing flags `false` |
| C | AGC | `autoGainControl: true` |
| D | Echo cancellation | `echoCancellation: true` |
| E | Noise suppression | `noiseSuppression: true` |
| F | Mono preference | `channelCount: { ideal: 1 }` |
| G | Device preference | `deviceId: { exact }` after permission, if exposed |
| H | Session intent | `navigator.audioSession.type = 'play-and-record'` when available |

Only one profile is selected for each run. Record both the request and settings; unsupported properties are a valid result, not a failure of the page.

## Required iPhone procedure

1. Use HTTPS or local Vite over a trusted device-accessible origin; Safari microphone capture requires a secure context.
2. Open `/diagnostics/ios-microphone.html`; verify **output muted** before Start.
3. Measure Profile A for 10 seconds at fixed distance with no Bluetooth, then repeat the listed profiles one per run.
4. Repeat with AudioLink connected, record every route change, then repeat Audio2Ear disabled/enabled.
5. Copy the anonymized JSON after each run. It contains no raw samples, labels, `deviceId`, or `groupId`.

No physical iPhone results are available in this repository. All acquisition and route conclusions beyond the static code audit are pending.
