# P3b · Restrained Motion

B2B motion exists to **clarify** (state change, hierarchy, feedback), never to entertain. Every
animation must answer "what does this help the visitor understand?" — if nothing, cut it.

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
