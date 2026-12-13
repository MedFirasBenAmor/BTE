# Executed local tests

Audit date 2026-12-13; baseline `f311f2aca55c631e69a073ada854c1ab0c42d852`. Linux, Node v22.23.2, npm 10.9.4, Vite 6.4.6. Cached Playwright 1.63.0 and Chromium 153.0.8010.12 were used without changing package.json, lockfile or installed project dependencies. These are **desktop synthetic tests, not iPhone tests**.

## Existing checks

* `npm test`: **PASS, 7/7**, exit 0. Raw TAP: [npm-test.txt](evidence/npm-test.txt).
* `npm run build`: **PASS**, exit 0. Raw log: [npm-build.txt](evidence/npm-build.txt). `dist/index.html`, JS 24.24 kB, CSS 5.54 kB generated. Worklet is embedded as a JavaScript string/blob module rather than a standalone processor file (`audio-engine.js:28`, `limiter-processor.js`).
* The existing suite mostly tests pure functions, mocked fallback/session mapping and source text. It does not test actual audio graph cancellation, fallback render ceilings, Bluetooth, Safari, output sink application or hardware.

## Additional audit-only checks

The harnesses in `audit/evidence/` import the unmodified source. The browser uses fake capture and `--mute-audio`; no real microphone or physical output was exercised. Local Vite ran on loopback port 5177. Synthetic WAV generation is exclusively test data, not a conversation recording. Test interventions (delayed acquisition, denied permission, mute/device events) are explicitly identified below.

| Check | Actual result | Verdict / evidence |
|---|---|---|
| 390×844 rendering | No horizontal overflow; ready/muted initial UI; no page exceptions | PASS; `browser-results.json:rendering,pageErrors` |
| Secure context/API | Loopback secureContext true, mediaDevices present | PASS on desktop loopback only; not a new HTTPS deployment test |
| Real browser fake microphone | Raw peak 0.0499737374, RMS 0.0354672435, −26.025 peak dBFS, −29.003 RMS dBFS | PASS; generated 1 kHz input peak 0.05, no hardware |
| Continuous processed output | Peak 0.0177691057, −35.007 dBFS, context running, AudioWorkletNode | PASS to post-master measurement; browser audible output intentionally muted |
| Master independence | Master zero: raw peak unchanged; output peak zero | PASS; genuine raw analyser versus output analyser |
| Context suspend/recover in Live | recovery true when suspended; explicit recover returns running | PASS in desktop context, not Safari interruption reproduction |
| Track mute event | Injected event left recovery false and running true | FAIL for explicit-recovery-after-mute expectation, F06; dispatch does not simulate physical route changes |
| Device changes | Two injected events produced one route event; recovery true | First-event recovery works, repeat observation missing, F06 |
| Sequential mode changes | Media/Mixed/Live/Media/Mixed ended with one active track | PASS normal sequential path |
| Ordinary Stop | All tracked capture streams ended, running false | PASS normal completed-start path |
| Stop during pending acquisition | After delayed request completed, running became true with one live track | FAIL F02; Stop not cancellation-safe |
| Concurrent Starts then Stop | One live track remained after Stop | FAIL F03; test forcibly stopped all streams afterward |
| Fresh Multimedia suspension | Context suspended but needsRecovery false | FAIL F07 |
| Local WAV playback | Post-master peak displayed −35 dBFS | PASS local-file processing |
| Live-mode media exclusion | Media seek progressed to 0.27 after Play while Live active | FAIL F12; playback control is not gated to Media/Mixed |
| Injected permission denial | Message shown and Start aria-pressed false | PASS Start error path; no real permission prompt tested |
| Worklet code execution | Saturated input ±4 clamped to ±0.889999986; absent input silent | PASS numerical algorithm test |
| Offline DSP at 44.1/48 kHz | Worklet stayed at 0.889999986; oversampled fallback exceeded unity | FAIL equivalent-limiter protection F04; exact values in report 03 |
| Listener cleanup | Five context listeners after five observe/clear cycles; no AudioSession state listeners | FAIL F05/F07; real EventTarget with simulated objects |
| Explicit-input fallback | Exact fixture input request retried as audio:true | VERIFIED F11; selected-device guarantee lost |

Primary raw evidence: [browser-results.json](evidence/browser-results.json), [logic-results.json](evidence/logic-results.json), [render-results.json](evidence/render-results.json). JSON `null` in zero-level dBFS fields is serialization of negative infinity, **not** 0 dBFS.

## Performance observation

Over a roughly five-second synthetic Live observation, renderer TaskDuration increased from 0.000018 to 0.582663 seconds; JSHeapUsedSize changed from 2,410,404 to 1,937,804 bytes. These are CDP renderer metrics including UI/start work, not audio-thread or total-process CPU consumption. Heap GC can lower the sample; it is not proof of leak-free behavior. Event-listener accumulation is independently reproduced. No battery, thermal, radio, sustained-memory or end-to-end latency benchmark was run. Browser `baseLatency=0.0106667 s` is not capture-to-processor latency.

## Reproduction

From repository root, use existing dependencies and an already installed Playwright:

```bash
npm test
npm run build
./node_modules/.bin/vite --host 127.0.0.1 --port 5177
```

In a separate terminal:

```bash
node audit/evidence/logic-audit.mjs
HEARLINK_PLAYWRIGHT_PATH=/path/to/playwright/index.mjs node audit/evidence/browser-audit.mjs
HEARLINK_PLAYWRIGHT_PATH=/path/to/playwright/index.mjs node audit/evidence/render-audit.mjs
```

Here `/path/to/playwright/index.mjs` was `/home/ziii/.npm/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs`. Harnesses write only audit evidence plus a generated synthetic WAV under the OS temporary directory. They create transient browser contexts and close them. No dependency installation is part of reproduction.

## Not executed

iPhone Safari, Android hardware, Audio2Ear, AudioLink, SONNET, Bluetooth disconnection, screen locking, actual route enumeration, end-to-end latency and implant output assessment all remain **REQUIRES HARDWARE TESTING**. Injected device events are not Bluetooth tests. The historic production deployment was not changed or revalidated during this audit. Existing CSS and JS artifacts built successfully; no live hardware-compatibility claim follows.
