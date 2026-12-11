"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { beers, formatINR, packPrice } from "@/data/beers";
import { useKilnhouseStore } from "@/store/useKilnhouseStore";
import { SceneCanvas, type StoryRig, type StoryStage } from "@/three/SceneCanvas";

gsap.registerPlugin(ScrollTrigger);

const stages: { id: StoryStage; nav: string }[] = [
  { id: "hero", nav: "Beers" }, { id: "dive", nav: "Dive in" }, { id: "read", nav: "Dive in" },
  { id: "flavour", nav: "Flavour" }, { id: "cold", nav: "Flavour" }, { id: "pour", nav: "Flavour" },
  { id: "range", nav: "Shop" }, { id: "shop", nav: "Shop" }, { id: "footer", nav: "Shop" },
];

const navTargets = { Beers: "hero", "Dive in": "dive", Flavour: "flavour", Shop: "range" } as const;

function useStoryDirector(rig: React.MutableRefObject<StoryRig>, onNav: (nav: string) => void) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ lerp: reduced ? 1 : 0.085, wheelMultiplier: 0.95, smoothWheel: !reduced, syncTouch: false });
    let previous = 0;
    let currentStage: StoryStage = "hero";
    const stageTops = new Map<StoryStage, { top: number; height: number }>();
    const measure = () => document.querySelectorAll<HTMLElement>("[data-stage]").forEach((node) => stageTops.set(node.dataset.stage as StoryStage, { top: node.offsetTop, height: node.offsetHeight }));
    const update = (y: number) => {
      rig.current.scrollVelocity = y - previous; previous = y;
      let candidate: StoryStage = "hero";
      stages.forEach(({ id }) => { const point = stageTops.get(id); if (point && y + window.innerHeight * 0.46 >= point.top) candidate = id; });
      if (candidate !== currentStage) { currentStage = candidate; rig.current.stage = candidate; onNav(stages.find((stage) => stage.id === candidate)?.nav ?? "Beers"); }
      const point = stageTops.get(candidate);
      rig.current.progress = point ? Math.max(0, Math.min(1, (y + window.innerHeight * 0.25 - point.top) / Math.max(1, point.height))) : 0;
      ScrollTrigger.update();
    };
    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(ticker, true);
    lenis.on("scroll", ({ scroll }) => update(scroll));
    const timeline = gsap.timeline({ paused: true });
    timeline.to(rig.current, { duration: 1, progress: 1, ease: "none" });
    const trigger = ScrollTrigger.create({ animation: timeline, start: 0, end: "max", scrub: true });
    measure(); update(window.scrollY);
    const refresh = () => { measure(); ScrollTrigger.refresh(); update(window.scrollY); };
    window.addEventListener("resize", refresh);
    return () => { window.removeEventListener("resize", refresh); trigger.kill(); timeline.kill(); lenis.destroy(); gsap.ticker.remove(ticker); };
  }, [onNav, rig]);
}

function MiniCan({ beerId, compact = false }: { beerId: string; compact?: boolean }) {
  const beer = beers.find((item) => item.id === beerId) ?? beers[0];
  return <span className={`mini-can ${compact ? "mini-can--compact" : ""}`} style={{ "--can": beer.label, "--ink": beer.accent } as React.CSSProperties}><span>KILN</span><b>{beer.short}</b><i /></span>;
}

function CanBadge() {
  return <span className="brand-can" aria-hidden="true"><span>Kiln</span><strong>house</strong><i /></span>;
}

function Preloader({ done }: { done: () => void }) {
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setProgress(100); const short = window.setTimeout(() => { setClosing(true); window.setTimeout(done, 250); }, 300); return () => window.clearTimeout(short); }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => { const next = Math.min(100, Math.round((1 - Math.exp(-(now - start) / 880)) * 108)); setProgress(next); if (next < 100) frame = requestAnimationFrame(step); else { window.setTimeout(() => { setClosing(true); window.setTimeout(done, 700); }, 480); } };
    frame = requestAnimationFrame(step); return () => cancelAnimationFrame(frame);
  }, [done]);
  return <div className={`preloader ${closing ? "preloader--closing" : ""}`} role="status" aria-live="polite">
    <div className="preloader__pair"><CanBadge /><CanBadge /></div>
    <p className="eyebrow">{progress < 78 ? "Chilling the cans" : progress < 100 ? "Cracking one open" : "Cheers!"}</p>
    <div className="preloader__count">{String(progress).padStart(2, "0")}<sup>%</sup></div>
    <div className="progress"><i style={{ transform: `scaleX(${progress / 100})` }} /></div>
  </div>;
}

export function KilnhouseExperience() {
  const active = useKilnhouseStore((state) => state.active);
  const direction = useKilnhouseStore((state) => state.direction);
  const setActive = useKilnhouseStore((state) => state.setActive);
  const next = useKilnhouseStore((state) => state.next);
  const add = useKilnhouseStore((state) => state.add);
  const cart = useKilnhouseStore((state) => state.cart);
  const toast = useKilnhouseStore((state) => state.toast);
  const setToast = useKilnhouseStore((state) => state.setToast);
  const cartOpen = useKilnhouseStore((state) => state.cartOpen);
  const setCartOpen = useKilnhouseStore((state) => state.setCartOpen);
  const setQuantity = useKilnhouseStore((state) => state.setQuantity);
  const [entered, setEntered] = useState(false);
  const [nav, setNav] = useState("Beers");
  const [menuOpen, setMenuOpen] = useState(false);
  const [openCard, setOpenCard] = useState<string | null>(null);
  const [pack, setPack] = useState<string[]>([]);
  const [flying, setFlying] = useState<string | null>(null);
  const rig = useRef<StoryRig>({ stage: "hero", progress: 0, scrollVelocity: 0, active: 0 });
  const beer = beers[active];
  const cartCount = Object.values(cart).reduce((total, quantity) => total + quantity, 0);
  const cartTotal = Object.entries(cart).reduce((total, [id, quantity]) => total + (beers.find((item) => item.id === id)?.price ?? 0) * quantity, 0);
  const packSubtotal = pack.reduce((total, id) => total + (beers.find((item) => item.id === id)?.price ?? 0), 0);
  const packFinal = pack.length === 6 ? packPrice(packSubtotal) : 0;
  const setCurrentNav = useCallback((value: string) => setNav(value), []);
  useStoryDirector(rig, setCurrentNav);

  useEffect(() => { rig.current.active = active; document.documentElement.style.setProperty("--accent", beer.accent); document.documentElement.style.setProperty("--deep", beer.deep); }, [active, beer]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 2400); return () => window.clearTimeout(timer); }, [setToast, toast]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (event.key === "ArrowLeft") next(-1); if (event.key === "ArrowRight") next(1); if (event.key === "Escape") { setCartOpen(false); setMenuOpen(false); } };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [next, setCartOpen]);

  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); setMenuOpen(false); };
  const addWithFlight = (id: string, source?: HTMLElement) => { setFlying(id); window.setTimeout(() => { add(id); setFlying(null); }, source ? 550 : 0); };
  const addPack = () => { if (pack.length !== 6) { setToast(`Pick ${6 - pack.length} more can${6 - pack.length === 1 ? "" : "s"} for your six-pack`); return; } pack.forEach((id) => add(id, 1, true)); setToast(`Your six-pack is in the cart — ${formatINR(packFinal)}`); setPack([]); };

  return <div className="site-shell" style={{ "--accent": beer.accent, "--deep": beer.deep } as React.CSSProperties}>
    {!entered && <Preloader done={() => setEntered(true)} />}
    <SceneCanvas beer={beer} rig={rig} />
    <header className={`nav ${menuOpen ? "nav--menu" : ""}`}>
      <button className="nav__brand" onClick={() => scrollTo("hero")} aria-label="Go to Kilnhouse home"><CanBadge /><span>KILN<b>HOUSE</b></span></button>
      <nav aria-label="Primary navigation">{Object.entries(navTargets).map(([label, target]) => <button className={nav === label ? "is-active" : ""} onClick={() => scrollTo(target)} key={label}>{label}</button>)}</nav>
      <button className="nav__cart" onClick={() => setCartOpen(true)} aria-haspopup="dialog" aria-expanded={cartOpen}>Cart <b>{cartCount}</b></button>
      <button className="nav__burger" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle navigation" aria-expanded={menuOpen}><i /><i /></button>
    </header>
    <div className={`mobile-menu ${menuOpen ? "mobile-menu--open" : ""}`} aria-hidden={!menuOpen}>{Object.entries(navTargets).map(([label, target], index) => <button onClick={() => scrollTo(target)} key={label}><small>0{index + 1}</small>{label}</button>)}</div>
    <div className={`toast ${toast ? "toast--show" : ""}`} role="status"><i />{toast}</div>
    {flying && <div className="flying-can"><MiniCan beerId={flying} compact /></div>}
    <main aria-busy={!entered}>
      <section id="hero" data-stage="hero" className="hero stage">
        <div className="hero__wash" key={beer.id} />
        <div className="hero__swipes" aria-hidden="true"><i /><i /><i /><i /></div>
        <p className="hero__name" key={`name-${beer.id}`}>{beer.name}</p>
        <div className="hero__garnish" aria-hidden="true">{beer.ingredients.map((ingredient, index) => <span className={`ingredient ingredient--${index}`} key={ingredient}>{ingredient === "hop" ? "✦" : ingredient === "grapefruit" ? "◒" : ingredient === "lime" ? "◐" : ingredient === "coffee" ? "●" : ingredient === "mango" ? "◓" : ingredient === "kokum" ? "✹" : "✿"}</span>)}</div>
        <button className="hero__arrow hero__arrow--prev" onClick={() => next(-1)} aria-label="Previous beer">Prev</button>
        <button className="hero__arrow hero__arrow--next" onClick={() => next(1)} aria-label="Next beer">Next</button>
        <div className="hero__meta"><span>0{active + 1}</span><em>{beer.style}</em><p>{beer.description}</p><b>{beer.abv} ABV · {beer.ibu} IBU · 500 ML</b></div>
        <div className="hero__pager" role="tablist" aria-label="Beer selection">{beers.map((item, index) => <button key={item.id} role="tab" aria-selected={active === index} aria-label={`Select ${item.name}`} className={active === index ? "is-active" : ""} onClick={() => setActive(index, index > active ? 1 : -1)} />)}<small>0{active + 1} / 06</small></div>
        <div className="hero__buy"><strong>{formatINR(beer.price)}</strong><button onClick={(event) => addWithFlight(beer.id, event.currentTarget)}>Add to cart <b>+</b></button></div>
        <p className="hero__hint">Swipe the story <span>↓</span></p>
      </section>

      <section id="dive" data-stage="dive" className="stage dive"><div className="stage__sticky">
        <p className="section-tag">(01) DIVE IN</p><p className="stage-giant">DIVE <em>in.</em></p>
        <div className="dive__copy"><p className="script">unfiltered · unpasteurised · alive —</p><h2>TANK TO FRIDGE <em>in days, not months</em></h2><p>We brew small, can it the day it’s ready and send it out within the week. Nothing filtered out, nothing cooked off.</p></div>
        <div className="dive__bubbles" aria-hidden="true">{Array.from({ length: 26 }, (_, index) => <i key={index} style={{ "--x": `${(index * 37) % 96}%`, "--d": `${2 + (index % 6)}s`, "--s": `${4 + (index % 10) * 2}px` } as React.CSSProperties} />)}</div>
      </div></section>

      <section id="read" data-stage="read" className="stage read"><div className="stage__sticky">
        <p className="section-tag">(02) READ THE CAN</p><div className="read__copy"><p className="script">↻ turn it around —</p><p className="read__spec">BACK OF THE {beer.short} CAN <i /> {beer.style.toUpperCase()} <i /> {beer.abv} ABV</p><h2>{beer.description.split(" ").map((word, index) => <span key={`${word}-${index}`} className={index < 8 ? "is-lit" : ""}>{word} </span>)}</h2><div className="read__notes"><strong>13 <small>/ 29<br />WORDS READ</small></strong><p><b>02</b><em>{beer.marks[1].text}</em><span>{beer.marks[1].note}</span></p></div></div><div className="read__beam" /></div></section>

      <section id="flavour" data-stage="flavour" className="stage flavour"><div className="stage__sticky">
        <p className="section-tag">(03) ON THE PALATE</p><p className="stage-giant">FLAVOUR</p><div className="flavour__copy"><h2>TASTES <em>like</em></h2><p>{beer.description}</p><em>best at {beer.serve}°C →</em></div><div className="flavour__notes">{beer.tasting.map((note, index) => <article className={`splat splat--${index}`} key={note.title} style={{ "--splat": note.tone } as React.CSSProperties}><b>{note.title}</b><p>{note.copy}</p></article>)}</div><div className="wind"><span>WIND SPEED</span><strong>44.5</strong><span>HOPS / SEC</span><i /></div></div></section>

      <section id="cold" data-stage="cold" className="stage cold"><div className="stage__sticky">
        <p className="section-tag">(04) SERVED ICE COLD</p><div className="cold__ticker"><span>repeat ✦ CRACK ✦ POUR ✦</span><span>ICE COLD ✦ EMBER ✦</span></div><div className="cold__temperature"><strong>{beer.serve}</strong><sup>°C</sup></div><div className="cold__copy"><p className="script">cold-conditioned.</p><h2>Never rushed.</h2><p>Bright, crisp and fizzy from the first sip to the last. Good things happen when the temperature behaves.</p></div><div className="cold__flakes" aria-hidden="true">{Array.from({ length: 40 }, (_, index) => <i key={index} style={{ "--x": `${(index * 31) % 100}%`, "--d": `${3 + index % 7}s` } as React.CSSProperties}>✦</i>)}</div></div></section>

      <section id="pour" data-stage="pour" className="stage pour"><div className="stage__sticky">
        <p className="section-tag">(05) THE PERFECT POUR</p><p className="pour__outline" aria-hidden="true">POUR</p><div className="pour__copy"><h2>POUR IT LIKE <em>you mean it</em></h2><ol><li><b>01</b> Tilt the glass to 45°</li><li><b>02</b> Pour hard down the side</li><li><b>03</b> Straighten up for the head</li></ol></div><div className="pour__meter"><span>FILL</span><strong>94<sup>%</sup></strong><span>HEAD</span><strong>1.4<sup>cm</sup></strong><em>ember pours bright gold</em></div><div className="pour__counter" /></div></section>

      <section id="range" data-stage="range" className="range stage"><div className="range__heading"><p className="section-tag">(06) THE RANGE</p><h2>THE <em>line-up</em></h2><p>Six cans. One brewery. Zero filler.</p></div><div className="range__grid">{beers.map((item, index) => <article className={`product-card ${openCard === item.id ? "product-card--open" : ""} ${item.id === beer.id ? "product-card--active" : ""}`} style={{ "--product": item.label, "--product-deep": item.deep } as React.CSSProperties} key={item.id}>
          <button className="product-card__face" onClick={() => { setActive(index); setOpenCard((current) => current === item.id ? null : item.id); }} aria-expanded={openCard === item.id}><h3>{item.name}</h3><MiniCan beerId={item.id} /><span className="product-card__friend" aria-hidden="true">●</span><strong>{formatINR(item.price)}</strong><i>+</i></button>
          <div className="product-card__back"><p>{item.style}</p><div><b>{item.abv}</b><b>{item.ibu} IBU</b><b>{item.serve}°C</b></div><button onClick={(event) => addWithFlight(item.id, event.currentTarget)}>Add {formatINR(item.price)}</button></div>
        </article>)}</div></section>

      <section id="shop" data-stage="shop" className="shop stage"><div className="shop__panel"><div className="shop__heading"><p className="script">can’t pick one?</p><h2>BUILD YOUR <strong>6</strong> PACK <em>& save 12%</em></h2><p>Tap a can, then fill the carrier. This is a fictional demo cart; no payment or delivery is offered.</p></div><div className="shop__choices">{beers.map((item) => <button key={item.id} onClick={() => setPack((current) => current.length < 6 ? [...current, item.id] : current)} aria-label={`Add ${item.name} to pack`}><MiniCan beerId={item.id} compact /><b>{item.name}</b><small>{formatINR(item.price)}</small><i>+</i></button>)}</div><div className="carrier" aria-label={`${pack.length} cans in your six-pack`}><div className="carrier__handle" />{Array.from({ length: 6 }, (_, index) => <button className="carrier__slot" onClick={() => setPack((current) => current.filter((_, packIndex) => packIndex !== index))} key={index} aria-label={pack[index] ? `Remove ${pack[index]} from pack` : "Empty carrier slot"}>{pack[index] && <MiniCan beerId={pack[index]} compact />}</button>)}<b>THE KILNHOUSE SIX</b></div><div className="shop__actions"><button onClick={() => setPack((current) => [...current, ...beers.map((item) => item.id).filter((id) => !current.includes(id))].slice(0, 6))}>One of each</button><button onClick={() => setPack(Array.from({ length: 6 }, () => beers[Math.floor(Math.random() * beers.length)].id))}>Surprise me</button><button onClick={() => setPack([])}>Empty it</button></div><button className="shop__checkout" onClick={addPack}><span>ADD THE SIX-PACK</span>{pack.length === 6 ? <><del>{formatINR(packSubtotal)}</del><strong>{formatINR(packFinal)}</strong></> : <strong>{pack.length} / 6</strong>}</button></div></section>

      <footer id="footer" data-stage="footer" className="footer stage"><div className="footer__top"><div><p className="script">fresh drops, first</p><h2>GET ON THE <em>CAN</em> LIST</h2><div className="newsletter"><input aria-label="Email address" type="email" placeholder="newsletter unavailable" disabled /><button disabled title="A newsletter provider has not been configured">Join</button></div><p className="footer__note">Newsletter collection is intentionally disabled until a real provider and privacy workflow are configured.</p></div><div className="footer__details"><div><small>TAPROOM</small><p>Details awaiting owner verification</p></div><div><small>HOURS</small><p>Operating hours awaiting verification</p></div><div><small>FOLLOW</small><p>Social accounts awaiting verification</p></div></div></div><p className="footer__brand">KILNHOUSE</p><div className="footer__bottom"><span>© 2026 Kilnhouse · Fictional portfolio concept.</span><a href="#credits">Credits</a><span>Please drink responsibly. For adults of legal drinking age only.</span><button onClick={() => scrollTo("hero")}>Back to top</button></div><div id="credits" className="footer__credits">Visual cans are procedural WebGL models created for this demo; no third-party product model, imagery, or real business detail is represented.</div></footer>
    </main>
    <aside className={`cart-drawer ${cartOpen ? "cart-drawer--open" : ""}`} aria-label="Cart" role="dialog" aria-modal="true" aria-hidden={!cartOpen}><div className="cart-drawer__head"><h2>Your cart</h2><button onClick={() => setCartOpen(false)} aria-label="Close cart">×</button></div>{cartCount === 0 ? <p className="cart-drawer__empty">Your cart is waiting for a good can.</p> : <><div className="cart-drawer__items">{Object.entries(cart).map(([id, quantity]) => { const item = beers.find((candidate) => candidate.id === id)!; return <div key={id}><MiniCan beerId={id} compact /><p><b>{item.name}</b><small>{formatINR(item.price)} each</small></p><div className="quantity"><button onClick={() => setQuantity(id, quantity - 1)} aria-label={`Remove one ${item.name}`}>−</button><span>{quantity}</span><button onClick={() => setQuantity(id, quantity + 1)} aria-label={`Add one ${item.name}`}>+</button></div></div>; })}</div><div className="cart-drawer__total"><span>Total</span><b>{formatINR(cartTotal)}</b></div><p className="cart-drawer__legal">Demo cart only. No checkout, payment, delivery, or order confirmation is available.</p></>}</aside><button className={`drawer-scrim ${cartOpen ? "drawer-scrim--show" : ""}`} aria-label="Close cart" onClick={() => setCartOpen(false)} />
  </div>;
}
