# Production deployment guide

HearLink is a static Vite application. Vercel builds the `main` branch with `npm ci` and `npm run build`, then serves `dist/` over HTTPS. There is no server runtime, database, authentication, environment variable, analytics service, or audio upload path.

## Vercel project settings

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Root directory | `./` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Production branch | `main` |
| Environment variables | None required |

The checked-in `vercel.json` sets these build values and the security headers. The Vercel Git integration should be connected to `MedFirasBenAmor/BTE` with `main` as the production branch. Future pushes to `main` then create production deployments automatically.

## CLI deployment

```bash
npm ci
npm test
npm run build
npx vercel link
npx vercel --prod
```

Use `npx vercel whoami` to inspect the active account. Never commit `.vercel/` or authentication tokens. The production URL should be added to the README after the first successful deployment.

## Security behavior

The deployment sends a restrictive Content Security Policy that permits same-origin application files, Blob media URLs, and Blob AudioWorklet modules. `Permissions-Policy` permits microphone use for the application origin and disables unrelated camera and geolocation access. HTTPS is required in production for microphone capture.
