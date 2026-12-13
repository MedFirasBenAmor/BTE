# Browser regression results

Environment: Playwright from `/home/ziii/.npm/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs`, Chromium 153.0.8010.12, Linux desktop, loopback secure context, fake microphone, `--mute-audio`, no hardware.

The original browser harness was executed and passed with no page errors. The adapted reproducible script is `verification/run-browser-verification.mjs`; raw output is `verification/browser-regression-results.json`.

Verified: pending Stop leaves `IDLE`, muted output and zero live tracks; concurrent Starts leave zero live tracks; track mute enters recovery; two device changes are observed; Multimedia suspension enters recovery; Live playback is rejected; Media has zero mic tracks; Mixed has one; 20 imports retain one current object URL; explicit input failure preserves the device constraint and raises `INPUT_SELECTION_FAILED`; route rejection is reported and muted; 100 browser Start/Stop cycles leave zero tracks; diagnostics contain no identifier keys or raw arrays; page errors are empty.
