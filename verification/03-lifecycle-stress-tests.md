# Lifecycle stress tests

The browser script exercised delayed permission completion, overlapping Starts, rapid mode transitions and 100 completed Live Start/Stop cycles against Chromium fake capture. Results: zero orphaned tracks, final `IDLE`, muted gate and no page errors. The Node suite separately ran 100 synthetic ownership acquire/dispose cycles.

These are browser and mocked ownership tests, not Safari, Bluetooth or physical microphone tests. They do not prove iOS route behavior.
