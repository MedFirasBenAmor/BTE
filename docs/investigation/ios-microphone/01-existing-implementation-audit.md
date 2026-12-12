# Existing implementation audit

## Signal path

The original live path is:

```text
getUserMedia → MediaStreamAudioSourceNode → microphone gain (0.55) → mixer
→ high-pass 70 Hz → low-pass 12 kHz → bass/mid/treble EQ → compressor
→ limiter → master gain (0.42) → analyser → AudioContext.destination
```

The acquisition request is at `src/audio/microphone.js:4-7`. It asks for `echoCancellation`, `noiseSuppression`, and `autoGainControl` disabled plus `latency: 0.01`; these are requests, not proof that Safari honored them. Before this investigation it returned only `getSettings()`.

The graph is created at `src/audio/audio-engine.js:15-29`. The microphone is connected at `src/audio/audio-engine.js:35-41`. The master starts at zero and transitions to `masterValue` only after an explicit Start action. The default microphone gain is 0.55 and master gain is 0.42 (`src/audio/audio-engine.js:9, 29, 41, 46-47`). Together they contribute about -12.7 dB of linear attenuation before considering compressor/limiter behavior.

## What the existing percentage means

`AudioEngine.getLevel()` at `src/audio/audio-engine.js:50` obtains 512 **byte time-domain** samples from the analyser. For each unsigned byte it measures `abs(byte - 128) / 128`, then returns the maximum. The UI at `src/main.js:29` multiplies this by 100 and labels it `peak`.

Therefore, the reported number is:

- A single-buffer **post-master output peak**, not RMS.
- Measured after microphone gain, mixer, filters, EQ, compressor, limiter, and master gain.
- Quantized to 8-bit analyser output; one code step is about 0.78% full scale.
- Not a raw microphone sensitivity or sound-pressure measurement.
- Not frequency-domain data and not an arbitrary normalization formula.

`smoothingTimeConstant` is set to 0.75 at `src/audio/audio-engine.js:22`. The displayed code uses time-domain byte data; it does not calculate an averaged RMS value. The analyser’s position after master gain is sufficient to explain a lower display without any weak acquisition. A 6% displayed peak is about -24.4 dBFS at that *post-master* probe, subject to byte quantization. It cannot be converted back to raw microphone SPL without measurements at the earlier stages.

## Instrumentation added on this branch

`src/audio/audio-engine.js:27, 31, 36, 52-59` adds parallel analyser probes for raw microphone, microphone gain, filters, every EQ stage, compressor, limiter, and master. Metrics are calculated with floating-point waveform samples by `src/audio/signal-metrics.js:1-34`: RMS, peak, RMS dBFS, peak dBFS, clipping count, DC offset, and sample count. `AudioContext.sampleRate` and track channel settings are included in the panel snapshot.

The temporary panel is mounted at `src/main.js:47` and implemented in `src/ui/audio-diagnostics.js`. It does not change gain, routing, limiter behavior, or output maximum.

## Verified finding

The original UI percentage is not a raw microphone measurement. H01 and H02 are confirmed as measurement-interpretation defects. This does **not** yet establish whether the iPhone raw capture itself is low.
