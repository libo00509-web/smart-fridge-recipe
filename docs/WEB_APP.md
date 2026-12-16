# Stage 10.2 web app preparation

**Stage 10.5 update.** The [hosted app](https://smart-fridge-recipe.vercel.app) is available. The owner confirmed browser inventory and phone recognition. See [final results](STATUS.md). The preparation and release checklist below records the earlier Stage 10.2 scope.

The local branch `mobile/stage-10-2` starts at the sanitized published commit `a5a2f43`. Never merge the private local main into it. No cloud accounts, deployments or live recognition requests were made in this stage.

## Build and assets

- Vercel Other preset, repository root, Node 24.x (at least 24.3), `npm ci` with optional packages, `npm run build`, output `dist`. Use the sanitized GitHub history only. Keep production secrets out of previews. No catch-all rewrite is needed.
- The build runs Expo export and then `scripts/web-head.mjs`. Inspect the exported HTML, not the Metro development server, for the manifest, app title, viewport-fit, theme and Apple metadata. Expo's root safe-area provider handles the page. Web modal backdrops also read safe-area insets. No service worker.
- [Original artwork](../assets/fridge.svg) uses only vector primitives drawn for this project. [Apple 180](../public/icons/apple-touch-icon.png), [192](../public/icons/fridge-192.png) and [512](../public/icons/fridge-512.png) are opaque PNG exports. The accepted revision scales the standard fridge to 133% of the first design. The separate [maskable 512](../public/icons/fridge-maskable-512.png) uses a smaller fridge and tighter shadow. Its visible foreground extends less than 200 px from center, inside the 204.8 px safe radius. The Apple link, manifest paths, dimensions, opaque PNGs and final Web export passed inspection. See [manual acceptance](MANUAL_TESTING.md#stage-102-icon-acceptance). Regenerate the three standard icons with the existing Sharp dependency.

```sh
node -e "const sharp=require('sharp'); for(const n of [180,192,512]) sharp('assets/fridge.svg').resize(n,n).removeAlpha().png().toFile('public/icons/'+(n===180?'apple-touch-icon':'fridge-'+n)+'.png')"
```

For the maskable export, use an in-memory copy of the SVG with scale 0.99 instead of 1.33 and set the shadow ellipse to cx 256, cy 424, rx 104, ry 10. Export at 512 px without alpha. Keep the full background and verify the foreground against the circular safe zone after any artwork change.

## Stage 10.2 service boundaries (historical)

[Stage 10.3](SUPABASE.md) supersedes the storage and configuration details below. [Stage 10.4](CLOUD_RECOGNITION.md) adds a disabled-by-default recognition handler and Turnstile preparation.

- GET /api/config is a Vercel Node function. The frontend does not depend on it yet. Storage is always local and cloud recognition is always false. An optional Supabase URL and publishable key pair is returned only when both pass the public format checks. Other or incomplete values return null. Never use a service key in public fields. No SDK or database connection yet.
- HTTP localhost and 127.0.0.1 on port 8081 retain the consent-gated Mac workflow. All other web origins have bilingual device-only notices and local preview without photo transfer. Manual input and sample data remain available. A phone must never use its own loopback address to reach the Mac.
- Keep server credentials out of Git, public assets and Expo. Do not configure a Gemini secret for this stage. The final cloud service must verify authorized users before accepting photos.

## Evidence and release gates

Local Mac, 2026-12-15. TypeScript, ESLint, formatting and Expo Web export passed. The initial 36 output files and final 37 files after adding the separate maskable icon were scanned for the local key, injected dummy markers and credential patterns. No matches. All 17 WebP files and the manifest and icon exports were present. No lockfile change.

- 28 Vitest cases in webApp.test.ts and localization.test.ts plus the mocked browser network case in recognition.test.ts passed. The existing Vitest config-loader warning remains.
- Five Chrome cases in tests/e2e/webApp.spec.ts passed against intercepted local export files, including both languages at 320, 360, 390 and 430 CSS pixels, simulated 44/34 px top/bottom insets, preview and manual entry, manifest links, decoding icons, local consent and mocked quota handling. No public network or real AI used. The 276 Stage 8 results are historical.
- No usable isolated Linux environment was identified. Verify a clean Linux installation, dependency tree, typecheck, build and Sharp decode using synthetic data before release. Recheck the three moderate findings and optional platform dependencies in [security notes](SECURITY.md).
- See [Stage 10.3](SUPABASE.md) for real Supabase isolation, conflict and deduction checks. Verify the HTTPS production domain, asset MIME types, no-cache config response, absence of client secrets and preview isolation on Vercel. Require explicit consent, eligible classroom access, server-side authentication, durable limits, payload bounds and provider terms review before live phone recognition.
- On a real iPhone open the stable URL in Safari, Share → Add to Home Screen → Open as Web App if offered → Add. Launch from the icon. Check standalone display, safe areas, keyboard, language, camera, image formats, inventory persistence and the authorized recognition workflow. Browser and standalone sessions may differ. No cross-device synchronization is planned.
