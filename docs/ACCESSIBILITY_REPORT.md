# Accessibility report

## Implemented and checked

- Semantic product information remains in HTML; a static range and legal links are available without JavaScript.
- The WebGL fallback preserves the story, navigation and demo cart.
- Keyboard tests cover beer-tab selection, focus restoration when product details close, mobile-menu focus containment and Escape, and cart interaction.
- Navigation and controls have labels, visible focus treatment, a skip link, and reduced-motion behavior. The preloader has a bounded wait even when a readiness signal stalls.

## Remaining work

Automated tests and visual inspection are not a full WCAG audit. Screen-reader testing across VoiceOver, TalkBack and desktop assistive technology, keyboard testing in Safari, contrast measurement across all six product colours, zoom/reflow and physical touch-device testing remain outstanding.
