# Architecture

Kilnhouse has a deliberately small control surface:

1. `data/beers.ts` is the typed source of truth for product copy, colours, serving data, and prices.
2. `store/useKilnhouseStore.ts` is a persisted Zustand store for active product selection, single-can quantities, and individually priced six-pack lines. Persisted data is validated before it is restored.
3. `components/KilnhouseExperience.tsx` owns semantic DOM panels, a Lenis/GSAP-ticker scroll director, local pack-builder interactions, navigation, and the accessible drawer UI.
4. `three/SceneCanvas.tsx` owns the one fixed transparent R3F canvas. Its procedural can and glass read a mutable `StoryRig` each frame; the DOM does not call into three.js directly.

The `StoryRig` carries the current story stage, normalized stage progress, active beer index, and scroll velocity. The director caches section geometry on resize and updates the rig from the Lenis scroll event. The renderer dampens its transforms, avoiding a separate animation system fighting scroll. The scene sleeps after the story and wakes when the visitor scrolls back.

The fallback is intentionally complete: all story copy, product data, pricing, controls, cards, cart, and legal status remain meaningful DOM content if WebGL is blocked or fails.
