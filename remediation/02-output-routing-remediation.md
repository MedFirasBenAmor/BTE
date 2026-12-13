# Output routing remediation

`AudioOutputRouter` in `src/audio/audio-devices.js` targets `AudioContext.setSinkId` when present and reports unsupported or rejected selection without claiming a physical route. `src/audio/audio-engine.js` mutes before route changes and keeps the gate muted after uncertainty. The UI no longer calls `setSinkId` on the media source element (`src/main.js`). Device enumeration is informational only.
