# Executive summary

Android works while iPhone Safari reports approximately 6% in HearLink’s visualizer. The code audit verifies that this number is not raw microphone amplitude: it is a quantized, single-frame peak measured after 0.55 microphone gain, 0.42 master gain, filters, compressor, and limiter. It is therefore insufficient evidence that the iPhone microphone signal is weak.

This branch adds an isolated, output-muted diagnostic page at `/diagnostics/ios-microphone.html`, eight controlled capture profiles, stage-by-stage float PCM metrics, capture/device/session telemetry, a temporary HearLink panel, anonymized JSON export, and automated metric tests. It preserves gain limits, limiter behavior, UI design, Android behavior, and privacy.

The most likely current explanation for the displayed 6% is meter placement/interpretation. A separate iPhone capture or route problem remains plausible but unverified. The next action is to run the controlled matrix on the actual iPhone/AudioLink setup. No diagnostic changes have been deployed, and no conclusion is made about MED-EL hardware compatibility, Bluetooth routing, latency, or acoustic safety.
