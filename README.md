# Kilnhouse — One Can, One Scroll, One Story

A fictional craft-brewery concept implemented as a static Next.js/R3F experience. It keeps one procedural can in a shared fixed canvas while the DOM carries the accessible story, products, and demo commerce interactions.

## Stack

Next.js 16, React 19, TypeScript (strict), Three.js/R3F/Drei, GSAP/ScrollTrigger, Lenis, and Zustand.

## Commands

```bash
npm install
npm run dev
npm run build
npm run test
```

`npm run build` produces `out/` for static Cloudflare hosting. The Site manifest is in `.openai/hosting.json`.
Run `npm run start` after the build to serve the export locally. To select port 3001 in PowerShell, run `$env:PORT = '3001'` first.

## Deployment

Deploy only the generated `out/` directory. Before public release, configure the final domain/canonical URL, cache headers, Open Graph artwork, and any real integration. See `docs/PRODUCTION_READINESS.md`.

## Tests

Playwright covers hero and menu keyboard navigation, product details, the six-pack and persistent demo cart, scroll behavior, WebGL fallback, privacy pages, and local font loading. Run `npx playwright install chromium` once if the browser is not installed, then run `npm run test`.

For repeatable local profiling, start the built export on port 3001 and run `npm run profile`. The script writes an automated Chromium trace and heap samples to `outputs/performance/`. See `docs/PERFORMANCE_REPORT.md` for limitations and measured results.

## Licensing and fictional status

Kilnhouse is fictional. No payment, shipping, order confirmation, newsletter subscription, address, hours, or social account is represented. See `docs/ASSET_CREDITS.md` before introducing external creative assets.
