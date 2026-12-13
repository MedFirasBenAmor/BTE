# Diagnostics validation

Diagnostics distinguish raw microphone metrics from processed metrics, expose browser-reported track settings separately from requested input policy, and report requested/applied sink state with `physicalDestination: "unknown"` unless a browser API provides an applied sink. Context latency fields are labeled browser values; no end-to-end latency is inferred.

The browser export walk found no raw numeric sample arrays, PCM, recording, device ID, group ID, label, credential, account or serial keys. Hardware route claims for Audio2Ear, AudioLink and SONNET are absent.
