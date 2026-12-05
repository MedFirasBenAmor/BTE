# Production validation

## Automated checks

Run from the repository root:

```bash
npm ci
npm test
npm run build
```

Inspect `dist/` for `index.html`, the bundled JavaScript, and the bundled CSS. Confirm `node_modules/`, `dist/`, and `.vercel/` remain ignored by Git.

## Browser checks

Open the production HTTPS URL in desktop Chrome and a mobile browser. Verify that the document loads with HTTP 200, the page renders, the console has no application errors, and the network panel has no missing assets. Inspect response headers for CSP, Permissions-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and HSTS.

After an explicit user action, verify Web Audio API initialization, microphone permission handling, AudioWorklet loading where supported, local file playback, mode switching, source mute controls, and Stop behavior. A browser test cannot prove acoustic safety, Bluetooth routing, or BTE compatibility.

## Release evidence

Current production URL: https://hearlink-mvp.vercel.app

Record the Vercel deployment URL, deployed Git SHA, build status, browser/version, and any manual result. Keep hardware results separate from automated browser results.
