# Report consistency

The prior reports were inconsistent: `remediation/09-regression-test-results.md` and `remediation-results.json` said 12/12, while the final report said 14/14. The current run of `npm test` reports **14 tests, 14 passed, 0 failed, 0 skipped, exit code 0**, on branch `fix/hearlink-audio-reliability`, commit `f311f2a` with the remediation still uncommitted.

All remediation reports and JSON now use 14/14. The original 7/7 audit result remains historical evidence and was not changed.
