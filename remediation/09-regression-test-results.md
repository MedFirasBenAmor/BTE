# Regression test results

Automated Node tests: **14/14 passed**, 0 failed, 0 skipped, exit code 0. They cover iOS detection and constraints, browser-default capture fallback, explicit selection preservation, RMS/peak/dBFS, unsupported and rejected routing, repeated device-change observation, 100 synthetic ownership cycles, diagnostics redaction, limiter finiteness/ceiling, and source-level lifecycle/mode/diagnostic invariants.

Production build: **passed** with Vite. The generated bundle contains the application entrypoint and no separate processor asset is required because the limiter source is registered through a Blob module.

Browser automation is now available and is documented in `verification/02-browser-regression-results.md`. Physical iPhone/Android/Bluetooth tests remain pending. The prior desktop audit remains in `audit/evidence/` and is not presented as hardware evidence.
