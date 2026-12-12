# P3b · Restrained Motion

B2B motion exists to **clarify** (state change, hierarchy, feedback), never to entertain. Every
animation must answer "what does this help the visitor understand?" — if nothing, cut it.

## 0. Two-Layer Motion System: Foundation vs. Intent
Separate site-wide motion personality from page-level choreography so motion feels designed rather
than sprinkled ad hoc during P4 coding:

1. **Motion Foundation (Site-wide, frozen in `DESIGN.md` & `tokens.css`)**: Pick ONE motion
   personality that matches the brand archetype:
   - **Precision Mechanical** (`engineering-precision`, `global-trade`): crisp, short settles
     (`--dur-fast: 140ms`, `--dur-reveal: 380ms`, `--reveal-distance: 8px`, sharp deceleration
     `cubic-bezier(0.2, 0.9, 0.3, 1)`). Zero floaty bounce.
   - **Editorial Calm** (`editorial-atelier`, `calm-authority`, `editorial-research`): unhurried,
     architectural settles (`--dur-fast: 200ms`, `--dur-reveal: 620ms`, `--reveal-distance: 14px`,
     silky ease `cubic-bezier(0.22, 1, 0.36, 1)`), optional subtle image zoom `scale(1.03)` on hover.
   - **Kinetic Dark Tech** (`dark-tech-platform`, `modern-product`): responsive interactive feedback
     (`--dur-fast: 150ms`, `--dur-reveal: 440ms`, `--reveal-distance: 10px`, hairline border glow
     shift + crisp state transitions).
2. **Motion Intent (Per-section, recorded in `.site-brief/ui-architecture/<page>.md`)**: Before
   writing HTML/CSS in P4, state *why* each section moves (or stays static — e.g., dense spec tables
   and LCP hero text stay static; proof strip uses staggered reveal; gallery plates use hover settle).

## 0.5 Industry Motion & Dark-Tech Isolation
Do not apply dark-tech visuals or shader effects indiscriminately across industries:
- **Software / AI / DevTools / Technical Hardware (`dark-tech-platform`, `modern-product`)**:
  Dark-native canvases, subtle hairline border glows, telemetry pulses, or WebGL shader grounds
  are allowed **only here** — capped at **≤ 4 WebGL contexts** per page with static mobile and
  `prefers-reduced-motion` fallbacks.
- **Manufacturing / Spatial / Consulting / Export / Service (`engineering-precision`,
  `editorial-atelier`, `calm-authority`, `global-trade`, `editorial-research`)**:
  Stay calm and tactile — zero WebGL shaders, zero floating particle canvases. Rely on real
  photography, sharp typography, flat tinted surfaces, one hero entrance, and disciplined hover
  micro-interactions: linked cards lift `2px`, framed photos zoom `scale(1.02–1.03)` inside
  `overflow: hidden`, buttons step cleanly on hover and press on click.

## 1. Motion budget (write it into `visual-direction.md`)

| Category | Allowed | Limits |
|---|---|---|
| Interaction feedback | hover/focus/press on buttons, links, cards | 120–200ms, `ease-out`; color/shadow/transform only |
| Entry reveal | sections/cards fade + translate on first view | opacity 0→1, translateY ≤ 16px, 400–600ms, once per element, stagger ≤ 60ms, max 6 staggered items |
| Signature moment | **at most one** per site (e.g. hero line draw, metric count-up, process diagram step-through) | ≤ 1.2s, runs once, does not block reading or CTA |
| Navigation | menu open/close, accordion, tabs | 200–300ms |
| Numbers | count-up only for verified metrics | ≤ 1.2s, final value present in HTML (SEO/no-JS) |

## 2. Forbidden
- Scroll-jacking, smooth-scroll libraries overriding native scroll, pinned scroll scenes.
- Parallax on text; parallax on images > 8% displacement.
- Auto-advancing carousels/sliders (allowed only with pause control and ≥ 6s interval — prefer none).
- Animating `width/height/top/left/margin` (layout) — use `transform` and `opacity` only.
- Content hidden until JS runs (no-JS and reduced-motion users must see everything).
- Looping decorative animation in the viewport > 5s; cursor followers; typing effects for headlines.
- Heavy libraries (GSAP, Framer Motion, Lottie) unless the signature moment truly needs it and the
  user approved it at Gate 3.

## 3. Implementation rules
- CSS-first. The only JS is a small IntersectionObserver that adds `.is-visible`
  (see [templates/astro/src/scripts/reveal.ts](../templates/astro/src/scripts/reveal.ts)).
- Initial hidden state is applied **only** when JS is present: `html.js [data-reveal]{opacity:0}`.
- Wrap all non-essential motion in `@media (prefers-reduced-motion: no-preference)`; under
  `reduce`, elements render in final state with no transition.
- Reserve space for anything that animates in (no CLS): fixed aspect-ratio media, no injected
  content above the fold.
- Durations/easings come from tokens (`--dur-fast`, `--dur-base`, `--ease-out`).

## 4. What the verifier checks (P5)
- With `prefers-reduced-motion: reduce`: no running animations/transitions > 50ms after load and all
  `[data-reveal]` elements visible.
- CLS < 0.05 after a full scroll-through.
- No element animates layout properties (heuristic: running `Animation` keyframes containing
  width/height/top/left/margin).
