# Performance

## Implemented controls

- One fixed canvas rather than many canvases.
- Procedural geometry, one label texture per active beer, canvas DPR capped at 1.5, and no remote product assets.
- Self-hosted Latin WOFF2 font subsets with `font-display: swap`; no runtime Google Fonts request. Other characters use system fallbacks.
- Cached scroll section geometry, transform/opacity-led CSS motion, and disabled repeated animation under `prefers-reduced-motion`.
- The full semantic DOM remains independent of the canvas.

## Verification status

Playwright browser checks cover desktop and iPhone-sized Chromium viewports, keyboard interaction, cart mutation and persistence, reduced motion, WebGL failure, and local font loading. No device profiler, Lighthouse run, or Safari hardware trace is available in this environment, so no frame-rate, Web Vitals, transfer, or memory numbers are claimed. Run a production preview through Chrome Performance and physical Safari/iOS before a public launch.
