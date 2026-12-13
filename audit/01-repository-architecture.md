# HearLink repository architecture audit

Audit date: 2026-12-13. Baseline: `main`, commit `f311f2aca55c631e69a073ada854c1ab0c42d852`. This audit creates only `audit/` files and ignored local build output. No source, dependency, configuration, firmware, Git branch, or deployment changes were made.

## Scope and evidence

All tracked application modules, tests, entry HTML, styles, package/build/deployment configuration, README and existing `docs/` were inspected. The earlier investigation branch exists but is not the code running on `main`. Conclusions here refer to the baseline above, not to earlier promises in the conversation. Reports 02–07 contain source/documentation evidence; report 08 links actual local tests; report 10 is an unexecuted hardware protocol. Machine-readable findings are in [audit-results.json](audit-results.json).

Evidence labels: **VERIFIED** means inspected code or executed local test within its stated scope; **SUPPORTED BY OFFICIAL DOCUMENTATION** is a manufacturer's or standards body's statement; **THEORETICALLY POSSIBLE** is an engineering inference; **REQUIRES HARDWARE TESTING** lacks target-device validation; **BLOCKED** identifies a specific unsupported guarantee or failed requirement; **UNKNOWN** means evidence is insufficient. None of these labels implies clinical effectiveness.

## Inventory

| Component | Actual role and source |
|---|---|
| HTML/CSS/vanilla ES modules | `index.html:5,12`; UI/template/events in `src/main.js:5–43`; responsive styles in `src/styles.css:1` |
| Build | Vite `^6.0.0` in `package.json:13–14`; installed/build version 6.4.6; ES2020 target `vite.config.js:5` |
| Engine | One context intended per `AudioEngine`, lazy initialization, graph/mode/gain ownership: `src/audio/audio-engine.js:9–75` |
| Capture | `MicrophoneSource`, browser constraints and track cleanup: `src/audio/microphone.js:6–34`; `platform.js:1–30` |
| Media | Detached HTML audio element, blob URL, media source node: `src/audio/media-player.js:3–15` |
| Session/routing | Feature-detected audio session; input/output enumeration; element-only sink selection: `audio-session.js:1–29`, `audio-devices.js:1–13` |
| DSP/meters | Biquad filters, compressor, custom worklet limiter, fallback waveshaper, float metrics: `audio-engine.js:22–34,69–72`, `limiter-processor.js:2–17`, `signal-metrics.js:1–13` |
| Tests | Five pure/mocked tests in `tests/audio-compatibility.test.js:8–27`; two source-string checks in `tests/invariants.test.js:10–26` |
| Hosting/privacy | Static Vercel configuration, HTTPS-oriented headers: `vercel.json:2–15`; no backend, database, recorder, upload API or Audio2Ear integration in the inspected application modules |

## Actual graph

```mermaid
flowchart TD
    G[getUserMedia - browser selected capture] --> S[MediaStreamAudioSourceNode]
    S --> R[Raw microphone AnalyserNode - monitoring side branch]
    S --> MG[Microphone Gain - default 0.55]
    F[Local file] --> B[Blob object URL]
    B --> H[Detached HTMLAudioElement]
    H --> MS[MediaElementAudioSourceNode]
    MS --> FG[Media Gain - default 0.55]
    MG --> X[Mixer GainNode - sum]
    FG --> X
    X --> HP[High-pass]
    HP --> LP[Low-pass]
    LP --> EQ[Bass / mid / treble BiquadFilters]
    EQ --> C[DynamicsCompressor]
    C --> L[AudioWorklet hard clip 0.89 OR WaveShaper fallback]
    L --> M[Master Gain - starts 0, active default 0.42]
    M --> P[Processed output AnalyserNode]
    P --> D[AudioContext.destination - AudioDestinationNode]
    D --> OS[Browser and OS selected output - actual accessory unknown]
    R -. float metrics .-> UI[Canvas and dBFS labels]
    P -. float metrics .-> UI
    SEL[UI output selector] -. setSinkId on source element only .-> H
```

Connections are exactly those in `audio-engine.js:32–33,55–56`, `media-player.js:5`, and `main.js:41`. There is **no** `MediaStreamAudioDestinationNode`, `srcObject` output bridge, Audio2Ear SDK call, or direct AudioLink transport in this graph. Drawing Audio2Ear as an established downstream PCM-processing node would be unsupported.

## Documentation discrepancies

* **F01:** README `:35` says `AudioContext.setSinkId` is used; actual code uses only the input media element's method (`main.js:41`).
* **F02/F03:** README `:37` and `docs/architecture.md` overstate Stop and one-stream guarantees. The audit reproduced asynchronous Start/Stop races and a leaked track after concurrent Starts.
* **F04:** The fallback is described as bounded soft clipping (`docs/audio-pipeline.md`), but its curve has a different ceiling and oversampled render can exceed unity; see report 03.
* `docs/audio-pipeline.md` also predates the raw microphone meter and iOS constraint filtering. Documentation is evidence of intent, not proof of implementation behavior.

No remediation was applied.
