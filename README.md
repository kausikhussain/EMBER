<div align="center">

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/hero-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/hero-light.png" />
    <img src="./docs/assets/hero-dark.png" alt="Kilnhouse (EMBER) — One Can. One Scroll. One Story." width="100%" />
  </picture>

  <br /><br />

  <a href="#-architecture--control-surface">
    <img src="https://img.shields.io/badge/Next.js-16.5.1-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.5.1" />
  </a>
  &nbsp;
  <a href="#-architecture--control-surface">
    <img src="https://img.shields.io/badge/React-19.3.1-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 19.3.1" />
  </a>
  &nbsp;
  <a href="#-continuous-scroll-choreography">
    <img src="https://img.shields.io/badge/Three.js%20%C2%B7%20R3F-0.187%20%2F%209.8-D23A22?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js and React Three Fiber" />
  </a>
  &nbsp;
  <a href="#-continuous-scroll-choreography">
    <img src="https://img.shields.io/badge/GSAP%20%2B%20Lenis-ScrollRig-16120E?style=for-the-badge&logo=greensock&logoColor=88CE02" alt="GSAP and Lenis ScrollRig" />
  </a>
  &nbsp;
  <a href="#-product-details-six-pack-builder--demo-cart">
    <img src="https://img.shields.io/badge/Zustand-5.1.0-702014?style=for-the-badge" alt="Zustand 5.1.0" />
  </a>
  &nbsp;
  <a href="#-getting-started--verification">
    <img src="https://img.shields.io/badge/Playwright-1.66.0-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" alt="Playwright 1.66.0" />
  </a>

  <br /><br />

  **[Overview](#-overview)** &nbsp;·&nbsp;
  **[Six-Can Line-Up](#-the-six-can-line-up)** &nbsp;·&nbsp;
  **[Scroll Choreography](#-continuous-scroll-choreography)** &nbsp;·&nbsp;
  **[6-Pack & Demo Cart](#-product-details-six-pack-builder--demo-cart)** &nbsp;·&nbsp;
  **[Architecture](#-architecture--control-surface)** &nbsp;·&nbsp;
  **[Design System](#-design-system--self-hosted-typography)** &nbsp;·&nbsp;
  **[Commands & Tests](#-getting-started--verification)**

</div>

---

## 🔥 Overview

**Kilnhouse (`EMBER`)** is a fictional, Bengaluru-inspired craft brewery concept implemented as a static Next.js 16 and React Three Fiber web experience. Named after its flagship West Coast IPA (**Ember**), the experience keeps **one procedural 500 mL aluminium can** inside a single shared fixed WebGL canvas while the semantic DOM carries editorial storytelling, six distinct beer profiles, an interactive custom six-pack carrier, and a persisted demo cart.

> [!NOTE]
> **Single-Canvas Continuity & Complete Fallbacks:** All product copy, INR pricing (`₹`), keyboard navigation, range cards, and demo cart flows remain 100% functional in semantic HTML even if WebGL is unavailable (`StaticCan` fallback via [`SceneErrorBoundary`](three/SceneCanvas.tsx)) or JavaScript is disabled (`<noscript>` catalog in [`KilnhouseExperience.tsx`](components/KilnhouseExperience.tsx)).

---

## ✨ Key Capabilities

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <h3>🥫 Procedural 3D Can &amp; 2K Labels</h3>
      <p>
        Builds the aluminium cylinder, tapered shoulder/base, rim toruses, pull tab, and per-beer seamless <code>2048×1024</code> <code>CanvasTexture</code> labels (<code>1024×512</code> on phones) directly in <a href="three/SceneCanvas.tsx#L16-L127"><code>makeLabel()</code></a>—requiring zero external 3D models or licensed bitmap textures.
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>🎞️ Unified Lenis + GSAP StoryRig</h3>
      <p>
        <a href="components/KilnhouseExperience.tsx#L31-L97"><code>useStoryDirector()</code></a> caches <code>[data-stage]</code> offsets on resize, binds Lenis smooth scrolling (<code>lerp: 0.085</code>) onto GSAP's ticker, and mutates a shared <code>StoryRig</code> ref without triggering React re-renders on every scroll tick.
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🌊 Custom Shaders, Drops &amp; Pour Mesh</h3>
      <p>
        Features a translucent GLSL wave-and-foam shader (<code>DiveLiquid</code>) in the dive stage, 120 instanced condensation droplets (<code>Drops</code>) on the chilled can, and a live dynamically computed stream <code>BufferGeometry</code> pouring into a translucent pint glass with rising head foam (<code>Pour</code>).
      </p>
    </td>
    <td width="50%" valign="top">
      <h3>📦 Mix-and-Match 6-Pack Engine</h3>
      <p>
        Enforces integer rupee 12% pack discounting rounded up to the next price ending in <code>9</code> (<code>packPrice</code>), canonicalizes sorted six-can mixes into independent cart lines, and sanitizes persisted storage under <code>kilnhouse-cart-v1</code> in <a href="store/useKilnhouseStore.ts"><code>useKilnhouseStore.ts</code></a>.
      </p>
    </td>
  </tr>
</table>

---

## 🍺 The Six-Can Line-Up

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/showcase-lineup-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/showcase-lineup-light.png" />
    <img src="./docs/assets/showcase-lineup-dark.png" alt="Kilnhouse Six-Can Procedural 3D Line-Up — Ember, Tide, Nightjar, Golden Hour, Haze, and Kokum" width="100%" />
  </picture>
</div>

<br />

| # | Beer | Style | ABV · IBU | Serve | Price | Procedural Motif | Tasting Notes |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :--- |
| **01** | **Ember** | West Coast IPA | `6.5%` · `62` | `5°C` | `₹240` | `sunrays` · `#da381b` | Grapefruit, Pine resin, Toasted malt |
| **02** | **Tide** | Coastal Lager | `4.8%` · `18` | `3°C` | `₹190` | `waves` · `#1f56d5` | Sea spray, Lime peel, Cracker malt |
| **03** | **Nightjar** | Coffee Oat Stout | `7.2%` · `35` | `9°C` | `₹260` | `stars` · `#171410` | Roast, Cacao, Oat |
| **04** | **Golden Hour** | Czech Pilsner | `5.0%` · `32` | `4°C` | `₹200` | `rays` · `#efb600` | Saaz, Lemon, Barley |
| **05** | **Haze** | Mango NEIPA | `6.8%` · `25` | `6°C` | `₹250` | `halftone` · `#ff7945` | Mango, Soft citrus, Hops |
| **06** | **Kokum** | Pink-Salt Sour | `4.2%` · `8` | `4°C` | `₹220` | `rings` · `#822269` | Kokum, Pink salt, Berry |

---

## 🌀 Continuous Scroll Choreography

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/showcase-story-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/showcase-story-light.png" />
    <img src="./docs/assets/showcase-story-dark.png" alt="Kilnhouse Scroll-Driven Story Stages — Dive In, Read the Can, Flavour, Served Ice Cold, Perfect Pour, and The Line-Up" width="100%" />
  </picture>
</div>

<br />

| Stage ID | Nav Pill | 3D Canvas &amp; Pose Behavior | DOM &amp; Telemetry Behavior |
| :--- | :--- | :--- | :--- |
| **`hero`** | `Beers` | Gently floating centered can (`rx: .04`, `rz: -.12`) with soft idle sway | Roving `tablist`, `Previous`/`Next` buttons, touch swipe, brush swipes, and flying-can `Add to cart` |
| **`dive`** | `Dive in` | Tilts rightward (`rx: .3`, `rz: -.34`) as `DiveLiquid` wave shader rises across the viewport | Rising beer-tint CSS overlay (`--story-progress`) and 26 floating carbonation bubbles |
| **`read`** | `Dive in` | Rotates `180°` (`ry: Math.PI`) to expose the UV-seam-centered back-label panel | Glowing scan beam sweeps vertically while words light up sequentially (`[data-read-count]`) |
| **`flavour`** | `Flavour` | Re-centers upright with subtle scroll-coupled tilt (`scrollVelocity`) | Three jagged tasting-note splats plus live `WIND SPEED` (`HOPS / SEC`) velocity readout |
| **`cold`** | `Flavour` | Upright macro showcase with `120` instanced `Drops` spheres fading in | Bi-directional marquee ticker, `40` drifting cold flakes, and giant ideal-serve `°C` figure |
| **`pour`** | `Flavour` | Tilts `~68°` (`rz: smooth(progress) * 1.18`), emits dynamic tube stream into pint glass + foam head | Three-step pour instructions alongside animated `FILL %` and `HEAD cm` telemetry |
| **`range`** | `Shop` | Measures `.product-card--active .product-card__face .mini-can` and lands 3D can inside its card | Six-card lineup grid; clicking any card flips open ABV/IBU/serve details and restores focus on close |
| **`shop`** | `Shop` | Retreats off-canvas and sleeps WebGL render loop (`frameloop="never"`) after `1300ms` | Six-pack carrier builder with `One of each`, `Surprise me`, `Empty it`, and live `₹` discount math |
| **`footer`** | `Shop` | Canvas remains asleep until visitor scrolls back up | Coming-soon newsletter notice (zero data collected), Bengaluru concept notes, `/legal/` &amp; `/privacy/` links |

---

## 🛒 Product Details, Six-Pack Builder & Demo Cart

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/showcase-commerce-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/showcase-commerce-light.png" />
    <img src="./docs/assets/showcase-commerce-dark.png" alt="Kilnhouse 6-Pack Carrier Builder, Persisted Slide-Over Cart Drawer, and Mobile Responsive View" width="100%" />
  </picture>
</div>

<br />

- **Deterministic Six-Pack Pricing ([`beers.ts`](data/beers.ts#L31-L35))**: `packPrice(subtotal)` applies a `12%` discount rounded up to the next whole rupee ending in `9` (`Math.ceil((subtotal * 88 + 100) / 1000) * 10 - 1`). For example, one of each beer totals `₹1,360` regular and `₹1,199` as a custom six-pack (`₹161` saved).
- **Canonical Pack Merging & Sanitization ([`useKilnhouseStore.ts`](store/useKilnhouseStore.ts#L30-L119))**: Any six-can mix is sorted alphabetically by beer ID into a canonical `PackLine` key so equivalent combinations increment quantity rather than duplicating rows; persisted `kilnhouse-cart-v1` payloads validate IDs, 6-item pack lengths, and integer quantities (`1–999`) during hydration and version migration.
- **Accessible Drawers & Motion Respect**: Both the mobile drawer and slide-over cart drawer trap `Tab`/`Shift+Tab` focus, restore focus to their trigger on `Escape`, lock background scrolling while open, and disable animated can flight (`animate()`) and loops under `prefers-reduced-motion: reduce`.

---

## 🧱 Architecture & Control Surface

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/architecture-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./docs/assets/architecture-light.png" />
    <img src="./docs/assets/architecture-dark.png" alt="Kilnhouse Three-Layer Architecture — DOM Story Director, Shared Fixed R3F Canvas, and Validated Zustand Store" width="100%" />
  </picture>
</div>

### How the Pieces Connect

1. **Zero-Re-Render Rig Bridge**: [`KilnhouseExperience.tsx`](components/KilnhouseExperience.tsx) passes a mutable `StoryRig` ref (`{ stage, progress, scrollVelocity, active }`) into a dynamically imported `SceneCanvas` (`ssr: false`). Scroll events update DOM variables and `StoryRig` directly while [`SceneCanvas.tsx`](three/SceneCanvas.tsx) interpolates transforms via `THREE.MathUtils.damp`.
2. **Power & Lifecycle Guardrails**: Beyond `#shop` (or when `document.hidden` becomes true), `SceneCanvas` sets `frameloop="never"` to pause continuous GPU rendering and wakes automatically when scrolling back up. `dpr` is clamped to `[1, 1.5]`.
3. **Graceful Degradation**: Chunk load failures are caught by `SceneChunkBoundary`, WebGL context creation/loss (`webglcontextlost`) is caught by `SceneErrorBoundary` + `StaticCan`, and non-JS agents render a complete styled `<noscript>` six-beer grid with `/legal/` and `/privacy/` navigation.

---

## 🎨 Design System & Self-Hosted Typography

<details>
<summary><b>Inspect Self-Hosted OFL Typefaces &amp; Six-Beer Color Tokens</b></summary>

<br />

All six Latin WOFF2 font families are self-hosted in [`public/fonts/`](public/fonts/) under the **SIL Open Font License 1.1** (notices in [`public/fonts/licenses/`](public/fonts/licenses/)), avoiding third-party runtime font requests:

| Font Family | Weights / Styles | Role in Experience |
| :--- | :--- | :--- |
| **`Big Shoulders Display`** | `600–900` | Giant stage titles, prices, cart totals, carrier headings, `KILNHOUSE` footer wordmark |
| **`Fraunces`** | `400–700` Normal &amp; Italic | Editorial style subtitles, script eyebrows, illuminated back-can prose |
| **`Sedgwick Ave Display`** | `400` | Hand-brushed hero beer wordmarks behind the 3D can |
| **`Anybody`** | `400–900` | Giant background typography (`DIVE in.`, `FLAVOUR`) |
| **`Fredoka`** | `500–700` | Pill navbar wordmark &amp; animated preloader countdown |
| **`Inter Tight`** | `400–800` | Body copy, telemetry tags, buttons, legal notices, accessibility labels |

| Beer | Accent (`--accent`) | Deep (`--deep`) | Label Base (`label`) | Liquid (`liquid`) |
| :--- | :---: | :---: | :---: | :---: |
| **Ember** | `#d23a22` | `#702014` | `#da381b` | `#b65b20` |
| **Tide** | `#2457d6` | `#102d76` | `#1f56d5` | `#dbc95d` |
| **Nightjar** | `#c9962f` | `#241b13` | `#171410` | `#39251a` |
| **Golden Hour** | `#e9a800` | `#76510a` | `#efb600` | `#e2b529` |
| **Haze** | `#ff7a45` | `#9d3625` | `#ff7945` | `#e59a3b` |
| **Kokum** | `#9b2f7c` | `#4e1641` | `#822269` | `#c94b6e` |
| **Shared Paper / Ink** | `--paper: #f2ece1` | `--ink: #16120e` | — | — |

</details>

<details>
<summary><b>Browse Project Directory Structure</b></summary>

```text
EMBER/
├── app/
│   ├── globals.css                    # Brand tokens, responsive stages, carrier & drawer styles
│   ├── icon.svg                       # SVG can favicon
│   ├── layout.tsx                     # Root metadata, Open Graph, Twitter cards & viewport
│   ├── page.tsx                       # Entry route mounting <KilnhouseExperience />
│   ├── robots.ts / sitemap.ts         # Static crawler metadata routes
│   ├── legal/page.tsx                 # Fictional concept & creative credits page
│   └── privacy/page.tsx               # Local-storage cart & self-hosted font privacy notice
├── components/
│   └── KilnhouseExperience.tsx        # Preloader, Lenis/GSAP ScrollRig director, 9 stages & cart UI
├── three/
│   └── SceneCanvas.tsx                # Shared R3F canvas, procedural can, DiveLiquid, Drops, Pour
├── data/
│   └── beers.ts                       # Typed 6-beer catalog, INR formatter & packPrice() math
├── store/
│   └── useKilnhouseStore.ts           # Validated Zustand store & kilnhouse-cart-v1 persistence
├── public/
│   ├── _headers                       # Static cache & security headers (Cloudflare export)
│   ├── og-kilnhouse.png               # Open Graph share image
│   └── fonts/                         # Self-hosted Latin WOFF2 fonts & OFL-1.1 license files
├── scripts/
│   ├── serve-static.mjs               # Local Node static file server for exported out/
│   └── profile-performance.mjs        # Automated 390×844 4×-CPU trace & heap profiler
├── tests/
│   ├── commerce.spec.ts               # Unit tests for packPrice(), cartTotals(), and pack lines
│   ├── experience.spec.ts             # Hero keyboard nav, cart flow, scroll reversal & no-WebGL
│   ├── pack-flow.spec.ts              # 6-pack reload persistence & legacy cart state migration
│   ├── accessibility-flow.spec.ts     # Roving tabs, card focus restore, mobile Escape & noscript
│   ├── fonts.spec.ts                  # Verifies local WOFF2 loading without Google Fonts CDN
│   └── production.spec.ts             # Exhaustive 46,656 six-pack mix verification & stall caps
└── docs/
    ├── assets/                        # Dual-theme dark & light README showcase visuals
    ├── ARCHITECTURE.md                # System control-surface overview
    ├── 3D_QUALITY_REPORT.md           # Implemented 3D features & known limitations
    ├── PERFORMANCE_REPORT.md          # Lighthouse & CDP trace findings and next steps
    ├── ACCESSIBILITY_REPORT.md        # Keyboard/fallback coverage & audit scope
    ├── PRODUCTION_READINESS.md        # Pre-launch blockers & legal requirements
    ├── QUALITY_AUDIT.md               # Multi-viewport visual QA summary
    └── ASSET_CREDITS.md               # Procedural art & font licensing attribution
```

</details>

---

## 🧰 Getting Started & Verification

### Tech Stack

| Layer | Packages &amp; Versions (`package.json`) |
| :--- | :--- |
| **Framework &amp; Language** | `next 16.5.1` (Static Export) · `react 19.3.1` · `react-dom 19.3.1` · `typescript 7.0.2` (`strict`) |
| **3D &amp; Motion** | `three 0.187.0` · `@react-three/fiber 9.8.2` · `@react-three/drei 10.7.9` · `gsap 3.15.1` · `lenis 1.3.30` |
| **State &amp; Verification** | `zustand 5.1.0` (`persist`) · `@playwright/test 1.66.0` |

### Local Setup & Build

```bash
# 1. Clone and install dependencies
git clone https://github.com/kausikhussain/EMBER.git
cd EMBER
npm ci

# 2. Start development server (http://localhost:3000)
npm run dev

# 3. Build static export to out/
npm run build

# 4. Serve the built static export locally
npm run start
```

> [!TIP]
> To serve the static export on port `3001` in PowerShell (also used by `npm run profile`):
> ```powershell
> $env:PORT = '3001'
> npm run start
> ```

### Testing & Profiling Commands

```bash
# Install Chromium browser binary once if needed
npx playwright install chromium

# Run unit tests for pack pricing & Zustand store invariants
npx playwright test -c playwright.unit.config.ts

# Run full Playwright browser suite (Desktop Chrome + Mobile iPhone 13)
npm run test

# Profile exported build on port 3001 (writes trace/metrics to outputs/performance/)
npm run profile
```

<details>
<summary><b>Test Suites &amp; Documentation Index</b></summary>

<br />

- [`tests/commerce.spec.ts`](tests/commerce.spec.ts): Unit verification of `packSubtotal()`, `packPrice()`, invalid input rejection, canonical pack merging, and quantity updates (verified `3/3` passing via `playwright.unit.config.ts`).
- [`tests/production.spec.ts`](tests/production.spec.ts): Exhaustive validation across all `46,656` ordered six-can mixes, wrapping hero selector without console/asset errors, preloader timeout cap on stalled `document.fonts.ready`, and chunk failure recovery.
- [`tests/experience.spec.ts`](tests/experience.spec.ts): Hero keyboard navigation, demo cart drawer flow, mobile navigation drawer, forward/reverse scroll telemetry (`read` &amp; `pour`), disabled-WebGL fallback, and `/legal/` + `/privacy/` routes.
- [`tests/pack-flow.spec.ts`](tests/pack-flow.spec.ts): Reload persistence of custom six-packs and legacy local-storage cart migration (`v0` → `v1`).
- [`tests/accessibility-flow.spec.ts`](tests/accessibility-flow.spec.ts): Roving `tablist` keyboard behavior, card detail focus restoration, mobile menu `Escape` focus return, and full `<noscript>` catalog rendering.
- [`tests/fonts.spec.ts`](tests/fonts.spec.ts): Confirms all six brand font families load locally with zero `fonts.googleapis.com` or `fonts.gstatic.com` network calls.

| Report | Summary |
| :--- | :--- |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Deliberately small control surface &amp; `StoryRig` data flow |
| [`docs/3D_QUALITY_REPORT.md`](docs/3D_QUALITY_REPORT.md) | Procedural 3D features completed vs. photorealistic/fluid scope limits |
| [`docs/PERFORMANCE_REPORT.md`](docs/PERFORMANCE_REPORT.md) | Headless Lighthouse mobile runs &amp; `390×844` CDP trace caveats |
| [`docs/PRODUCTION_READINESS.md`](docs/PRODUCTION_READINESS.md) | Legal, age-gating, licensing &amp; commerce prerequisites before real launch |

</details>

---

## ⚖️ Fictional Status & Credits

> [!IMPORTANT]
> **Kilnhouse is a fictional portfolio concept.** No real payment processing, order confirmation, shipping, active newsletter collection, taproom address, hours, or commercial social accounts are offered or represented. All six brand typefaces are used under SIL Open Font License 1.1 ([`docs/ASSET_CREDITS.md`](docs/ASSET_CREDITS.md)).

<div align="center">

**Kilnhouse (`EMBER`)** · *One Can. One Scroll. One Story.*

</div>
