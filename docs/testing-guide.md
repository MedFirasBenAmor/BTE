# Testing guide

## Automated

Run `npm test` for source and project invariant checks, then `npm run build` for the production bundle. These checks do not simulate a browser microphone, Bluetooth stack, or acoustic output.

## Manual procedure

On Android Chrome, iOS Safari, and desktop Chrome, open the localhost/HTTPS build, verify the initial muted state, start Live listening, deny permission once and confirm a clear error, then grant permission and confirm level movement. Stop and start repeatedly. Load an MP3 or WAV, play/pause and seek it, then exercise all three modes and both source mutes. Confirm replacing files releases the old object URL through browser memory inspection.

Repeat with wired and Bluetooth headphones. Pair a compatible BTE hearing aid through the OS settings and select it as the OS output. Record whether the browser reports a device, whether output is audible, latency, route changes, and microphone behavior. No BTE compatibility result should be inferred from browser behavior alone.

## Measurement bench

Use a calibrated acoustic coupler or hearing-aid test box, a reference signal, and an oscilloscope or audio interface. Timestamp a sharp acoustic/electrical event at the phone input and at the coupler output; average multiple trials to estimate end-to-end latency. Sweep level and frequency while monitoring output SPL and distortion. Keep the prototype output disabled until the bench setup is stable; do not test directly on a person.
