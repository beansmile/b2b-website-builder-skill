# DESIGN.md · Engineering Precision (工业精密)

**Fits:** Industrial manufacturing, valves/pumps, CNC/precision components, robotics, semiconductors, new materials, OEM/ODM equipment.
**Trust goal:** Signal German/Japanese-grade engineering rigor, verifiable tolerances, and factory-floor reliability — eliminate any "small workshop" impression.

## 1. Color Palette (Light + Dark Alternating)

| Role | Token | Hex | Contrast check |
|---|---|---|---|
| Light canvas | `--color-surface` | `#ffffff` | — |
| Light alt / recessed | `--color-surface-alt` | `#f4f5f7` | — |
| Primary ink | `--color-ink` | `#111418` | 18.4:1 vs `#ffffff` |
| Muted ink | `--color-ink-muted` | `#4a525c` | 7.7:1 vs `#ffffff` |
| Hairline border | `--color-line` / `--color-line-strong` | `#dde1e6` / `#c3c9d1` | — |
| Dark canvas | `--color-surface-dark` | `#0f1318` | — |
| Dark card | `--color-surface-dark-alt` | `#171d26` | — |
| Dark elevated | `--color-surface-dark-elevated` | `#1e2632` | — |
| Dark primary ink | `--color-ink-on-dark` | `#f2f4f7` | 16.5:1 vs `#0f1318` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#a7b0bd` | 7.8:1 vs `#0f1318` |
| Brand primary | `--color-brand` / `--color-brand-on-dark` | `#0b4f8a` / `#7fb2e5` | 8.2:1 light / 7.5:1 dark |
| Brand tint | `--color-brand-tint` | `#eef5fc` | — |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#c2410c` / `#9a3412` | 5.1:1 white text on accent |

If the client has an existing brand primary, replace `--color-brand` (and adjust `--color-brand-on-dark` + `--color-brand-tint` to pass ≥ 4.5:1) while keeping the neutral slate scale untouched.

## 2. Typography & Numerals
- **Display / H1–H2**: `"Inter Tight", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif` (or subsetted Source Han Sans Heavy/Bold ≤ 60KB on Windows-heavy CN audiences). Weight `700`, `letter-spacing: -0.025em`, `text-wrap: balance`.
- **Body**: `"Inter", "PingFang SC", ..., sans-serif`, `16px`, `line-height: 1.7` (CJK) / `1.55` (Latin).
- **Mono (codes, model numbers, cert IDs)**: `"JetBrains Mono", ui-monospace, monospace`.
- **Numerals**: `font-variant-numeric: tabular-nums` mandatory on all metrics, spec tables, and tolerances.

## 3. Surface, Border & Elevation Recipe
- **Crisp geometry**: `--radius-sm: 4px`, `--radius-md: 6px`, `--radius-lg: 10px`. Avoid pillowy 20px+ corners.
- **Hairline-first**: Prefer `1px solid var(--color-line)` dividers and `.hairline-grid` over heavy drop shadows.
- **Atmosphere**: Apply `.bg-engineering-grid` (32px, 3.5% ink) + `.bg-ambient-glow` on the Hero section only.
- **Dark HUD cards**: `.card-dark` with subtle `inset 0 1px 0 rgba(242,244,247,0.07)` top highlight.
- **Buttons**: Sharp 6px–8px radius, top inner highlight on `.btn-primary`, 160ms `ease-out` hover lift (`-1px`).

## 4. Art Direction (When Client Lacks Studio Photos)
- **Hero right panel**: Use `HeroSplit.astro` with a **Dark Spec HUD** (`MODEL-CODE`, `VERIFIED` pill, 4 key parameters in `tabular-nums`, and an inline SVG cross-section / fluid-flow / tolerance schematic). Never use an empty grey box.
- **Capability / Process visuals**: Inline SVG technical schematics (`stroke-width: 1.5`, dashed flow lines, callout nodes) or clean `<table>` spec matrices.
- **Icons**: Lucide 1.5px stroke (`currentColor`, `20px`), mono-colored.

## 5. Home Page Section Rhythm (Zero Consecutive Same-Composition)
1. **Sticky Glass Header** (`Header.astro`) — Logo, ≤ 5 nav links, locale toggle, high-contrast RFQ CTA.
2. **Asymmetric Split Hero (7/5)** (`HeroSplit.astro`) — `.bg-engineering-grid` + `.bg-ambient-glow`, `.badge-pill`, H1, answer-first GEO summary, dual CTAs + Dark Spec HUD.
3. **Full-Width Dark Hairline Metrics** (`MetricsBand.astro`) — 3–4 verified metrics (`founded_year`, `countries_served`, `certifications`) with `asOf` dates.
4. **Asymmetric Bento Capabilities** (`BentoCapabilities.astro`) — 1 featured 2-column card (core product line + SVG diagram) + 3 compact cards.
5. **Interactive Spec Selector Table** (`SpecSelector.astro`) — Filterable semantic HTML `<table>` linking directly to `/contact/?product=<model>`.
6. **Buyer FAQ** — 4–6 concrete engineering/procurement Q&As matching `FAQPage` JSON-LD verbatim.
7. **Dark Multi-Column Footer** (`Footer.astro`) — Legal name, cert badges, `/llms.txt`, ICP/privacy.

## 6. Do's & Don'ts + Responsive Behavior
- **Do**: Alternate light grid sections with `#0f1318` dark bands; align all numbers with `tabular-nums`; keep border depth crisp (Supabase-style luminance steps on dark).
- **Don't**: Never use pillowy 24px corners, generic purple-blue gradients, or empty grey placeholder boxes.
- **Mobile (390px)**: Stack 7/5 hero and 3-col Bento into 1 column; wrap spec tables in `.table-wrap` (`overflow-x: auto`) so the page never overflows horizontally.
