# iOS diagnostics implementation

The diagnostics card reports coarse platform/security state, engine state, context timing values, protection mechanism, raw input metrics, processed metrics, effective track settings, routing API state, session state and a bounded event history. `AudioEngine` redacts keys containing device IDs, group IDs, labels, credentials, account or serial information. Copy/download exports contain measurements and state only; no PCM or recordings are retained or transmitted.
