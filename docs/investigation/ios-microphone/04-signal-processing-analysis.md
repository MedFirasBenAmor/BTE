# Signal processing analysis

## Measurement definitions

For each 2,048-sample float waveform window:

- `RMS = sqrt(sum(sample²) / N)`
- `peak = max(abs(sample))`
- `dBFS = 20 * log10(amplitude)`; silence is `−∞ dBFS`
- clipping count is samples with absolute value at least 0.999
- DC offset is arithmetic mean

The implementation is in `src/audio/signal-metrics.js:1-34`, with automated tests in `tests/signal-metrics.test.js`.

## Probe positions

| Stage | Probe source |
| --- | --- |
| Raw browser microphone | `MediaStreamAudioSourceNode` before mic gain |
| Microphone gain | mic gain output |
| High-pass / low-pass | filter outputs |
| Bass / mid / treble | each EQ output |
| Compressor / limiter | processor outputs |
| Master | master gain output |

Probes attach in parallel at `src/audio/audio-engine.js:27,31,36`; they do not alter the existing serial DSP graph at line 26. In Mixed mode, the stages after the mixer contain both sources, so use Live mode for microphone-only causality.

## Expected interpretation

If raw microphone RMS/peak remains similar across stages until master, intentional microphone/master gain is the main reason for the low display. If raw microphone is already low on iPhone but not Android under identical conditions, acquisition, selected input, or iOS processing becomes more likely. If raw is healthy and drops at a specific downstream stage, that stage is implicated.

The limiter clamps to 0.89 (`src/audio/limiter-processor.js:5-11`), so clipping should not occur after it under normal operation. The compressor starts at -18 dB threshold (`src/audio/audio-engine.js:21`) and can reduce peaks; the probe makes that visible instead of guessing.
