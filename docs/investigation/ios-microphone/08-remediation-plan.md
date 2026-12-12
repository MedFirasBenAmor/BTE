# Targeted remediation plan

1. Run M03 and M07 first with fixed conditions. If raw PCM is normal in both pages but master/UI is low, replace the product meter label with explicit post-DSP peak and optionally show raw dBFS; do not alter gain.
2. If isolated raw PCM is low only on iPhone, run profiles B–H and retain the JSON evidence. Apply a profile only when effective settings and repeated physical tests show causality.
3. If low raw PCM appears only with AudioLink, treat route/profile selection as the leading hypothesis and escalate with iOS/Safari/AudioLink versions plus reports. Do not claim a selected microphone from labels alone.
4. If a stage produces the drop, adjust only that confirmed stage while maintaining existing gain bounds, compressor, limiter, and safety checks.
5. Remove or gate the temporary diagnostics panel before a production release. This investigation branch is intentionally not deployed or pushed.

No remediation should increase maximum output gain, bypass the limiter, modify implant settings, or represent the app as a medical device.
