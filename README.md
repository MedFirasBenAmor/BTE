# HearLink MVP

HearLink is a local-only Web Audio API proof of concept for experimenting with smartphone microphone passthrough, local multimedia, and mixed playback to the operating system audio route. It is an engineering prototype, not a medical device.

## Run it

```bash
npm install
npm run dev
```

Open the localhost URL. Microphone capture requires a secure context in production; `localhost` is allowed for development. Build with `npm run build` and serve `dist/` from HTTPS.

## Production deployment

Production URL: https://hearlink-mvp.vercel.app

The deployment architecture is GitHub `main` → Vercel build (`npm ci`, `npm run build`) → static HTTPS files from `dist/`. No environment variables are required. Vercel uses the checked-in `vercel.json` for the Vite build settings and security headers. Future pushes to `main` should trigger production deployments through the Git integration.

## Use it

1. Open HearLink on the device that will provide the microphone or local media.
2. Pair headphones or a hearing aid through the operating system Bluetooth settings and select it as the system audio output when supported.
3. Select Live listening, Multimedia, or Mixed mode.
4. Choose a local audio/video file when using Multimedia or Mixed mode.
5. Press Start listening, grant microphone access when requested, and begin with the conservative master volume.
6. Use Stop listening as the immediate mute and shutdown control.

The browser may only expose a system-managed output. HearLink cannot verify a hearing-aid connection or route audio from other applications.

`npm test` runs the dependency-free automated checks for the limiter source and project invariants. Browser and hardware behavior still requires the manual procedure in `docs/testing-guide.md`.

## What is implemented

The app has live listening, multimedia, and mixed modes. A single managed `AudioContext` routes microphone and media sources through independent gain stages, a high/low-pass conversation filter, three-band EQ, compressor, peak limiter, master gain, analyser, and the system destination. Imported files use object URLs only and are never uploaded. `AudioContext.setSinkId` is used when the browser permits it; otherwise the UI reports system-managed output.

The output starts muted and requires an explicit Start action. Stop immediately ends microphone tracks and ramps output to silence. Gain values are bounded and transitions are smoothed. Digital limiting cannot guarantee safe acoustic sound pressure level.

## Limitations

Browser audio routing and Bluetooth behavior vary by platform. Web apps cannot guarantee a selected BTE hearing aid route, measure acoustic output, remove Bluetooth latency, or intercept other applications. The app does not record conversations, transmit audio, use analytics, or claim clinical effectiveness. Test on a measurement bench before human use.

See [architecture](docs/architecture.md), [audio pipeline](docs/audio-pipeline.md), [compatibility](docs/compatibility.md), [testing](docs/testing-guide.md), and [safety limitations](docs/safety-limitations.md).

Deployment operations are documented in [deployment-guide](docs/deployment-guide.md), [production validation](docs/production-validation.md), and [mobile testing](docs/mobile-testing-guide.md).

## Release checks

```bash
npm test
npm run build
```

Generated `node_modules/`, `dist/`, Vite cache, coverage, local environment files, logs, and editor metadata are excluded from Git. No license is included in this prototype release.

The Audio diagnostics panel exports anonymized state and levels only. It never exports raw audio, conversations, credentials or persistent device identifiers. The raw microphone meter is measured before microphone gain and master volume; the processed meter is measured after master volume.

Safari and iOS may couple microphone and Bluetooth routes. HearLink cannot guarantee that the built-in iPhone microphone is retained while an accessory output is active. Audio2Ear and the original MED-EL AudioLink live path require physical validation. Digital limiting does not establish safe acoustic pressure or safe cochlear-implant stimulation.

See [remediation report](remediation/11-final-remediation-report.md) for the current software status.
