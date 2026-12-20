# DESIGN.md · Engineering Precision (工业精密)

> **Grammar, not a page plan.** The sample rhythm below is one worked example. Write
> `.site-brief/design-genome.json` and re-derive the section order; never reuse this preset's
> sequence verbatim (references/03c-design-variation.md).

**Fits:** Industrial manufacturing, valves/pumps, CNC/precision components, robotics, semiconductors, new materials, OEM/ODM equipment.
**Trust goal:** Signal German/Japanese-grade engineering rigor, verifiable tolerances, and factory-floor reliability — eliminate any "small workshop" impression.

## 1. Color Palette (Light + Dark Alternating)

| Role | Token | Hex | Contrast check |
|---|---|---|---|
| Light canvas | `--color-surface` | `#f2f1ec` | warm stone, never pure #fff |
| Light alt / recessed | `--color-surface-alt` | `#e9e8e2` | — |
| Primary ink | `--color-ink` | `#14181b` | 14.8:1 vs `#f2f1ec` |
| Muted ink | `--color-ink-muted` | `#596269` | 5.6:1 vs `#f2f1ec` |
| Hairline border | `--color-line` / `--color-line-strong` | `#d5d3cb` / `#b7b5ac` | — |
| Dark canvas | `--color-surface-dark` | `#0e1215` | — |
| Dark card | `--color-surface-dark-alt` | `#171d22` | — |
| Dark elevated | `--color-surface-dark-elevated` | `#1f262c` | — |
| Dark primary ink | `--color-ink-on-dark` | `#eef0ee` | 16.1:1 vs `#0e1215` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#98a4a6` | 7.1:1 vs `#0e1215` |
| Brand primary | `--color-brand` / `--color-brand-on-dark` | `#1c4a44` / `#7fb9ae` | 8.8:1 light / 8.2:1 dark |
| Brand tint | `--color-brand-tint` | `#dfe8e4` | — |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#b34e28` / `#963d1f` | 5.2:1 white text on accent |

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
- **Hairline spec rail**: parameters sit in a `1px` rule stack (`.spec-rail`), never inside a rounded dark HUD card.
- **Buttons**: 3px radius, no inner highlight, 160ms `ease-out` hover lift (`-1px`).

## 4. Art Direction (When Client Lacks Studio Photos)
- **Hero right panel**: Use `HeroSpec.astro` with a technical drawing (`slot="drawing"`) and a 4-row hairline spec rail (`tabular-nums`). Never use an empty grey box or a rounded dark HUD card.
- **Capability / Process visuals**: Inline SVG technical schematics (`stroke-width: 1.5`, dashed flow lines, callout nodes) or clean `<table>` spec matrices.
- **Icons**: Lucide 1.5px stroke (`currentColor`, `20px`), mono-colored.

## 5. Home Page Section Rhythm (Zero Consecutive Same-Composition)
1. **Sticky Glass Header** (`Header.astro`) — Logo, ≤ 5 nav links, locale toggle, high-contrast RFQ CTA.
2. **Asymmetric Split Hero (7/5)** (`HeroSpec.astro`) — faint engineering grid, H1, answer-first GEO summary, 1 solid CTA + 1 text link, technical drawing + hairline spec rail.
3. **Hairline Proof Band** (`ProofBand.astro`, `tone="light"`) — 3–4 verified metrics with `asOf` dates, no cards.
4. **Mixed-Span Capability Bento** (`CapabilityBento.astro`) — 7/5 + 5/7 frameless plates, one technical SVG.
5. **Sticky Process Rail** (`ProcessRail.astro`) — numbered rows for DFM → first article → production.
6. **Interactive Spec Selector / Matrix** (`SpecSelector.astro` or `SpecTable.astro`) — semantic `<table>` linking to `/contact/?product=<model>`.
7. **Dark Statement** (`DarkStatement.astro`) — one quality/commitment line + text CTA.
8. **Buyer FAQ** (`FaqSection.astro`) — 4–6 concrete engineering/procurement Q&As matching `FAQPage` JSON-LD verbatim.
9. **Footer** (`Footer.astro`) — Legal name, cert badges, `/llms.txt`, privacy (ICP only if targeting mainland China).

## 6. Do's & Don'ts + Responsive Behavior
- **Do**: Use one dark statement section and one hairline data section; align all numbers with `tabular-nums`; keep borders whisper-quiet.
- **Don't**: Never use pillowy 24px corners, rounded dark HUD cards, generic purple-blue gradients, or empty grey placeholder boxes.
- **Mobile (390px)**: Stack 7/5 hero and 3-col Bento into 1 column; wrap spec tables in `.table-wrap` (`overflow-x: auto`) so the page never overflows horizontally.
