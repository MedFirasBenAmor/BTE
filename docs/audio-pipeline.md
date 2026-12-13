# Audio pipeline

```text
Microphone -> microphone gain --\
                              -> mixer -> high-pass -> low-pass -> 3-band EQ
Multimedia -> multimedia gain-/                         -> compressor -> AudioWorklet limiter
                                                        -> master -> analyser -> system destination
```

The microphone request asks for low latency only where supported and avoids an unnecessary latency/sample-rate request on iOS. Browser echo cancellation, noise suppression and automatic gain control are opt-in. An explicitly selected input is never silently replaced by the browser default. The compressor provides dynamic range control. The AudioWorklet limiter hard-clamps finite samples to 0.89 and maps non-finite samples to zero. If AudioWorklet protection cannot be initialized, the engine fails closed and keeps output muted; there is no unverified fallback limiter. This is digital amplitude protection, not true-peak protection, acoustic safety calibration or a guarantee about cochlear-implant stimulation.

The raw microphone analyser is a monitoring branch immediately after `MediaStreamAudioSourceNode`, before microphone gain. The processed analyser is after the master gain. The UI reports both independently; changing master volume cannot change the raw microphone measurement.
