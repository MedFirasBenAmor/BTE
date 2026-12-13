# Updated hardware validation protocol

Use an approved measurement bench, low-level enveloped synthetic signals and no patient exposure. Record anonymous run ID, iPhone/iOS/Safari, Audio2Ear version, original AudioLink revision, SONNET model, commit, route and power state.

1. Verify ordinary media through Audio2Ear for 60 seconds.
2. Verify the same local file through HearLink Multimedia with microphone inactive.
3. Enter Mixed with microphone gain muted, explicitly press Play, and confirm the media route persists.
4. Deliver tagged acoustic bursts to the phone only; compare the raw meter, downstream monitor and the result after HearLink microphone mute/Stop.
5. Repeat with Audio2Ear disabled and enabled, then disconnect/reconnect AudioLink.
6. During any interruption, require the app to remain silent until explicit recovery.

PASS requires the expected signal at the approved monitor, no uncontrolled speaker fallback, correct source isolation and stable lifecycle. A moving browser meter alone is not a downstream pass. End-to-end latency requires a two-channel measurement and must not be inferred from `baseLatency`.
