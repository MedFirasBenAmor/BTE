# Baseline validation

Baseline commit: `f311f2aca55c631e69a073ada854c1ab0c42d852`. The pre-existing `audit/` directory was preserved. The remediation branch is `fix/hearlink-audio-reliability`.

Before remediation, `npm test` passed 7/7 and `npm run build` passed. The audit evidence reproduced F01, F02, F03, F04, F06, F07, F11 and F12; the exact values and scripts remain in `audit/evidence/`. No iPhone, Bluetooth, Audio2Ear, AudioLink or SONNET hardware was used.
