# Offline audio protection

`verification/run-offline-protection.mjs` rendered the complete DSP chain with the AudioWorklet limiter at 44,100 Hz and 48,000 Hz using over-range signals, coherent mixed signals, impulses, silence, maximum EQ gain and non-finite input.

At both rates, over-range, mixed and impulse cases reached a maximum final sample of `0.8899999856948853`, with zero samples above `0.890001` and zero non-finite output samples. Silence rendered peak `0`. Non-finite input rendered finite output with peaks `0.19259218871593475` at 44.1 kHz and `0.18419615924358368` at 48 kHz. Protection initialization failure is covered by F09 and leaves output muted.

This proves a digital sample ceiling in Chromium OfflineAudioContext. It does not prove true-peak, acoustic SPL, Bluetooth or cochlear-implant stimulation safety.
