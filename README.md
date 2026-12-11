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

## Deployment

Deploy only the generated `out/` directory. Before public release, configure the final domain/canonical URL, cache headers, Open Graph artwork, and any real integration. See `docs/PRODUCTION_READINESS.md`.

## Tests

Playwright covers hero keyboard selection, local demo-cart mutation, and mobile menu accessibility. Install the Playwright Chromium browser when prompted, then run `npm run test`.

## Licensing and fictional status

Kilnhouse is fictional. No payment, shipping, order confirmation, newsletter subscription, address, hours, or social account is represented. See `docs/ASSET_CREDITS.md` before introducing external creative assets.
