# Audio pipeline

```text
Microphone -> microphone gain --\
                              -> mixer -> high-pass -> low-pass -> 3-band EQ
Multimedia -> multimedia gain-/                         -> compressor -> limiter
                                                        -> master -> analyser -> system destination
```

The microphone request asks for interactive low latency and disables browser echo cancellation, noise suppression, and automatic gain control so the app controls the signal path. The compressor provides dynamic range control. The AudioWorklet limiter hard-clamps samples to 0.89; browsers without AudioWorklet receive a bounded soft-clip fallback. This is amplitude protection, not acoustic safety calibration.
