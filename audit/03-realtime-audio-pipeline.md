# Real-time audio processing audit

## Implemented path and real-time behavior

The actual graph is in [01](01-repository-architecture.md), directly derived from `audio-engine.js:22–34,55–56`. The mic source feeds independent raw analysis and the gain/mix/DSP/output path. It continuously processes browser PCM while the context runs. No microphone file creation, MediaRecorder, encoder, file upload, or PCM chunk queue exists. **VERIFIED** by inspection and synthetic desktop capture: `evidence/browser-results.json`, `engine.live`.

Media files use native HTML decoding, then `MediaElementAudioSourceNode` (`media-player.js:3–9`). Code does not manually resample; browser conversion may occur where capture, media, graph or output rates differ. No rate mismatch was demonstrated. Actual iPhone rates are unknown.

| Stage | Configuration / source |
|---|---|
| Independent source gains | 0.55 initial, bounded 0–1; `audio-engine.js:13,65` |
| Mixer | GainNode summing both inputs; no active headroom scaling; `:22,32` |
| Filters | HP 70 Hz, LP 12 kHz; conversation 220–5000 Hz; `:24,68` |
| EQ | Bass shelf 180 Hz, mid peak 1000 Hz/Q0.7, treble shelf 4200 Hz, ±12 dB; `:25,67` |
| Compression | −18 dB threshold, 18 dB knee, 4:1 ratio, 8 ms attack, 120 ms release; `:26` |
| Worklet | Hard sample clamp ±0.89, no envelope/lookahead; `limiter-processor.js:3–14` |
| Fallback | Normalized tanh curve, 44,100 table entries, 4× oversampling; `audio-engine.js:30,43` |
| Master | Starts 0, active default 0.42, max 1; smooth target changes; `:13,27,59,66` |
| Metering | Float time-domain, 1024 samples, RMS/peak/dBFS; `:55,69–71`, `signal-metrics.js:1–13` |

44,100 is the fallback transfer-table size, **not** an imposed audio sample rate. A 1024-sample analyser window is a measurement history, **not** an inserted 1024-sample delay line. The canvas is a decorative sine scaled by peak dBFS (clamped −60 to 0 dBFS), not the recorded waveform (`main.js:26–27`). Raw meter independence from master was verified: peak remained 0.0499737374 when master changed to zero, while output became zero.

## Protection results

**F04, high priority, VERIFIED:** the fallback is not equivalent to the worklet ceiling. Executing the actual processor code and real OfflineAudioContext rendering gave:

| Synthetic input / rate | Worklet peak | Fallback peak | Samples above unity in fallback |
|---|---:|---:|---:|
| 997 Hz sine, amplitude 2, 44.1 kHz | 0.889999986 | 1.003672242 | 14,880 |
| Same, 48 kHz | 0.889999986 | 1.002722502 | 15,951 |

These are isolated limiter-stage stress tests, with offline rendering and no audible output; they do not assert the normal compressor produces that exact input. The tested fallback combines the actual transfer curve with its configured oversampling. A curve bounded at 1 does not guarantee its oversampled output remains below 1. At allowed master gain 1 the graph has no later limiter. Actual evidence: `evidence/render-results.json`; reproducible harness: `evidence/render-audit.mjs`.

The worklet limits samples, not reconstructed true peaks or implant stimulation. Hard clipping can introduce distortion. Compressor gain behavior is not a fixed attenuation. Two coherent full-scale sources at the default 0.55 gains can sum to 1.1 before EQ/compression; floating-point intermediate values above unity are not by themselves an integer overflow, but nonlinear/output stages matter. No dedicated feedback detector is implemented, and browser echo cancellation defaults off. A phone-speaker fallback can create an acoustic feedback loop. Software amplitude limits cannot establish safe acoustic output or safe cochlear-implant stimulation.

## Buffering, delays and stability

No application capture chunk buffer or delay node was found. Worklet loops over actual channel lengths rather than assuming a fixed block (`limiter-processor.js:6–11`). Filters, compressor, browser queues, resampling and Bluetooth can all contribute latency; attack/release values are not end-to-end latency measurements. Desktop `baseLatency` was 10.67 ms at 48 kHz, **not** microphone-to-SONNET latency.

`metricsFrom()` allocates a Float32Array every call and the UI samples twice each animation frame (`audio-engine.js:69`, `main.js:27`); this creates allocation/visualization work. Audio processing runs through audio nodes independently of animation frames. Short CPU/heap observations do not prove long-term mobile performance. Listener accumulation and start races are verified in report 08; no long-duration dropout test on iPhone was possible.

`processorerror` has no handler; worklet-load failure silently selects the weaker fallback (`audio-engine.js:29–30`). A failed worklet during runtime is not followed by explicit safe engine shutdown. Initial master zero is correct, but Stop uses an exponential target and does not cancel old scheduled automation (`:42,62`); “immediate” is a control intent, not sample-exact cancellation of pending operations.
