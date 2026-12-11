# Performance

## Implemented controls

- One fixed canvas rather than many canvases.
- Procedural low-complexity geometry, one label texture per active beer, adaptive canvas DPR capped at 1.75, and no remote product assets.
- Cached scroll section geometry, transform/opacity-led CSS motion, and disabled repeated animation under `prefers-reduced-motion`.
- The full semantic DOM remains independent of the canvas.

## Verification status

`npm run build` completed successfully on 11 December 2026. Playwright browser checks covered the desktop and iPhone-sized Chromium viewports for keyboard beer selection, cart mutation, and mobile navigation. No device profiler, Lighthouse run, or Safari hardware trace is available in this environment, so no frame-rate, Web Vitals, transfer, or memory numbers are claimed. Run a production preview through Chrome Performance and physical Safari/iOS before a public launch.
