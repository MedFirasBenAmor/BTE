# F09 error injection

`verification/run-f09-error-injection.mjs` injects failures at context construction, resume, getUserMedia, AudioWorklet loading, graph construction, processor runtime, media error, output routing, mode transition, recovery and destruction. Raw results are in `verification/f09-error-injection-results.json`.

Initialization, capture, worklet, graph, resume, transition and recovery failures finish in `ERROR`, with no live tracks, a muted gate and a closed/reset context. Processor and media runtime errors finish in `ERROR`, retain no live tracks and keep the gate muted for explicit recovery. Destruction finishes in `DESTROYED` with a closed context. No failure produced unprotected audible output.
