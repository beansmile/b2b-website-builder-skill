# DESIGN.md · Modern Product (现代产品)

> **Grammar, not a page plan.** The sample rhythm below is one worked example. Write
> `.site-brief/design-genome.json` and re-derive the section order; never reuse this preset's
> sequence verbatim (references/03c-design-variation.md).

**Fits:** B2B SaaS, AI/data platforms, developer tools, enterprise software, cloud/API services.
**Trust goal:** Demonstrate product maturity, speed, and integration clarity — show how the product actually works without generic purple-blue AI slop.

## 1. Color Palette (High-Clarity Light + Crisp Obsidian)

| Role | Token | Hex | Contrast check |
|---|---|---|---|
| Light canvas | `--color-surface` | `#ffffff` | — |
| Light alt / recessed | `--color-surface-alt` | `#f6f8fa` | — |
| Primary ink | `--color-ink` | `#0f172a` | 17.8:1 vs `#ffffff` |
| Muted ink | `--color-ink-muted` | `#475569` | 7.3:1 vs `#ffffff` |
| Hairline border | `--color-line` / `--color-line-strong` | `#e2e8f0` / `#cbd5e1` | — |
| Dark canvas | `--color-surface-dark` | `#090d16` | — |
| Dark card | `--color-surface-dark-alt` | `#111827` | — |
| Dark elevated | `--color-surface-dark-elevated` | `#1e293b` | — |
| Dark primary ink | `--color-ink-on-dark` | `#f8fafc` | 18.1:1 vs `#090d16` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#94a3b8` | 7.4:1 vs `#090d16` |
| Brand primary | `--color-brand` / `--color-brand-on-dark` | `#0f52ba` / `#60a5fa` | 7.4:1 light / 7.2:1 dark |
| Brand tint | `--color-brand-tint` | `#eff6ff` | — |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#0f52ba` / `#0c4094` | 7.4:1 white text on accent |

Note: For SaaS, `--color-accent` may share the brand cobalt (`#0f52ba`) so CTAs feel native to the product UI, provided no decorative elements reuse it.

## 2. Typography & Code Aesthetics
- **Display / H1–H2**: `"Inter Tight", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`, weight `700`, `letter-spacing: -0.03em`.
- **Body**: `"Inter", "PingFang SC", ..., sans-serif`, `16px`, `line-height: 1.68` (CJK) / `1.55` (Latin).
- **Mono (API endpoints, CLI, SLA numbers)**: `"JetBrains Mono", ui-monospace, monospace`.

## 3. Surface, Border & Elevation Recipe
- **Modern radius**: `--radius-sm: 6px`, `--radius-md: 10px`, `--radius-lg: 16px`.
- **Liquid Glass 2.0**: Use `.nav-glass` (`backdrop-filter: blur(12px)`) for the sticky top bar; keep cards crisp and opaque.
- **Atmosphere**: Combine `.bg-ambient-glow` (top-right cobalt tint at 8% opacity) with `.bg-engineering-grid` faded via radial mask.
- **Layered elevation**: Use `.card-elevated` with hover border highlight (`brand` at 35% mix) and `--shadow-raised` for interactive capability cards.

## 4. Art Direction (When Client Lacks Screenshots)
- **Hero right panel**: Build a **Product UI Mockup Card** in HTML/CSS + inline SVG (e.g., an API response preview, workflow node graph, or live metric dashboard populated strictly from verified `company.json` facts).
- **Bento Grid**: Keep 1 dominant `2×1` or `2×2` card featuring a clean SVG architecture diagram or workflow step-through; pair with 3 compact feature tiles using Lucide `1.5px` icons.
- **Strictly forbidden**: Purple-pink gradients, floating 3D blobs, fake `aggregateRating` stars, unverified uptime/customer logos.

## 5. Home Page Section Rhythm
1. **Sticky Glass Header** (`Header.astro`) — Product links, Docs/Resources, Demo/Trial CTA.
2. **Asymmetric Hero (7/5)** (`HeroSpec.astro`) — bold H1, 1-sentence GEO value prop, primary Demo CTA + text Spec link, product UI mockup in `slot="drawing"`.
3. **Mixed-Span Capability Bento** (`CapabilityBento.astro`) — scan-friendly outcome plates, one dominant architecture diagram.
4. **Dark Architecture & SLA Proof Band** (`ProofBand.astro`, `tone="dark"`) — verified scale/security metrics.
5. **Plan / Deployment Comparison Table** (`SpecTable.astro`) — semantic `<table>` comparing editions, deployment modes, and security controls.
6. **Buyer & Security FAQ** (`FaqSection.astro`) — procurement/IT questions mapped 1:1 to `FAQPage` JSON-LD.
7. **Closing CTA** (`CtaClose.astro`) + **Footer** (`Footer.astro`).

## 6. Do's & Don'ts + Responsive Behavior
- **Do**: Use tight negative display tracking (`-0.03em`) on H1s, keep 1 dominant 2-column Bento card, and use border-contrast depth on dark sections.
- **Don't**: Never make all Bento cards equal size, never reuse the CTA accent for decorative badges, and never ship purple-pink AI gradients.
- **Mobile (390px)**: Collapse `md:col-span-2` Bento cards to full width and stack comparison tables cleanly.
