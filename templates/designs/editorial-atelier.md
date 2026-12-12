# DESIGN.md · Editorial Atelier (品牌高定画廊)

> **Grammar, not a page plan.** The sample rhythm below is one worked example. Write
> `.site-brief/design-genome.json` and re-derive the section order; never reuse this preset's
> sequence verbatim (references/03c-design-variation.md).

**Fits:** Whole-house custom furniture/cabinetry, architectural materials, hospitality joinery, lighting, sanitary ware, luxury OEM/ODM, and design-led physical-product B2B brands.
**Reference Craft Benchmark:** Poliform, Boffi, Molteni&C, Rimadesio.
**Trust goal:** Communicate architectural permanence, material mastery, and global landmark-project authority—completely eliminating sterile SaaS boxes, eyebrow spam, and rigid PPT-like card grids.

## 1. Brand VI First (Color Palette Contract)
Always extract and preserve the client's real Brand VI colors (primary brand anchor, dark natural neutral, warm light canvas, and metallic/secondary accent). Default reference palette (replace `--color-accent` and `--color-brand` with the client's official VI colors while verifying ≥ 4.5:1 contrast):

| Role | Token | Default Hex | Contrast check |
|---|---|---|---|
| Light canvas | `--color-surface` | `#f8f4ec` | warm alabaster / travertine |
| Light alt / recessed | `--color-surface-alt` | `#efe7da` | warm stone |
| Primary ink | `--color-ink` | `#1b1612` | 15.9:1 vs `#f8f4ec` |
| Muted ink | `--color-ink-muted` | `#6a5d51` | 5.9:1 vs `#f8f4ec` |
| Hairline border | `--color-line` / `--color-line-strong` | `#e0d4c3` / `#c7b5a0` | — |
| Dark canvas | `--color-surface-dark` | `#16110e` | deep smoked walnut |
| Dark card | `--color-surface-dark-alt` | `#221a15` | — |
| Dark elevated | `--color-surface-dark-elevated` | `#2c211a` | — |
| Dark primary ink | `--color-ink-on-dark` | `#f7f1e8` | 16.9:1 vs `#16110e` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#bfb0a1` | 8.9:1 vs `#16110e` |
| Brand / metallic accent | `--color-brand` / `--color-brand-on-dark` | `#8a6838` / `#d8b784` | 4.6:1 light / 9.4:1 dark |
| Brand tint | `--color-brand-tint` | `#eee3d2` | — |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#731f24` / `#5c171b` | 10.8:1 white text on accent |

## 2. Editorial Typography (Anti-Template Rules)
- **Display / H1–H2**: High-contrast architectural serif (`"Instrument Serif", "Songti SC", "Noto Serif SC", Georgia, serif`), **weight `400` only (Instrument Serif has one weight), never heavy bold blocks**, `letter-spacing: -0.015em`, `line-height: 0.98`.
- **Scale Jump (≥ 3.5x)**: Hero display headline `clamp(2.85rem, 2rem + 4.2vw, 5rem)` (`~80px` desktop) vs `16px` body. Strong scale contrast signals editorial luxury immediately.
- **Body**: Clean humanist/geometric sans (`"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`), `16px`, `line-height: 1.65` (Latin) / `1.78` (CJK), measure capped at `58ch`.
- **Zero Eyebrow Spam**: Never stack an ALL-CAPS eyebrow label above every section heading. Use generous whitespace, delicate section numerals (`01`), or sentence-case kickers sparingly (max 2–3 per page).
- **Minimal Text Links**: Prefer crisp underlined editorial links (`Explore the Collection —`) alongside one primary brand CTA; never make every button all-caps.

## 3. Frameless, Magazine-Paced Layout Recipe
- **Transparent Overlay Header on Hero**: On full-bleed hero pages, float the header transparently over the top of the `88–92svh` hero image (with white ink and a 1px translucent hairline), transitioning smoothly to frosted alabaster (`backdrop-filter: blur(14px)`) only after scrolling past the hero.
- **Magazine Whitespace**: `--section-pad-y: clamp(4.5rem, 8.5vw, 8.5rem)` (`~120px–136px` desktop). Let photography and typography breathe.
- **De-Boxed / Frameless Photography**: Never wrap luxury architectural photos in white bordered cards with drop shadows. Place photos directly on the warm stone canvas with razor-clean `0–2px` corners, paired with museum-placard captions (title + hairline + location/unit metric) underneath.
- **Asymmetric Bleed & Rhythm**: Alternate `100vw` full-bleed hero, minimal dark hairline proof bar, asymmetric `1.4fr / 1fr` lookbook gallery with staggered vertical offset, 5/7 editorial narrative + hairline specs, and frameless 3-column landmark plates. Keep dense SEO/GEO tables and FAQs below the visual storytelling arc or on dedicated pages.

## 4. Refined Motion Signatures (CSS-First, Reduced-Motion Safe)
1. **Hero Slow Settle**: Hero image eases from `scale(1.06)` to `scale(1)` over `1100ms cubic-bezier(0.22, 1, 0.36, 1)` on initial load (runs once).
2. **Masked Headline Reveal**: Display headlines reveal via `clip-path: inset(0 0 100% 0) → inset(0)` + subtle `translateY(14px → 0)` over `650ms`.
3. **Progressive Scroll Parallax**: Under `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`, architectural imagery shifts subtly (`≤ 6%` vertical transform, zero JS, zero layout thrash).

## 5. Companion Astro Components
Use `HeroEditorial.astro`, `GalleryStagger.astro`, `ProjectIndex.astro`, `EditorialSplit.astro`, and `<Header overlay={true} />`. Start from `templates/pages/home-atelier.astro`.
