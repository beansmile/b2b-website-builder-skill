# Page UI Architecture & Motion Intent — `<page-slug>` (P3.5)

> Purpose: Lock the **whole-page visual throughline**, per-section composition, visual anchors,
> and Motion Intent BEFORE writing Astro/HTML/CSS in P4.
> Boundary: **No HTML, CSS, JS, or framework code in this file.**
> Upstream inputs: `.site-brief/design-genome.json` (axis values + rhythm array — the layout
> contract), `.site-brief/DESIGN.md` (visual rules), `.site-brief/content/<page>.md`
> (UI-ready copy & facts), `.site-brief/assets.json` (real media inventory), and optional
> `.site-brief/visual-reference-brief.md` (composition reference only).

## 1. Page Mission & Whole-Page Visual Throughline
- **Page**: `/<slug>`
- **Primary buyer task & single primary CTA**:
- **Visual throughline** (1–2 sentences describing the emotional & visual arc from top to bottom,
  e.g., *"Opens with quiet architectural scale, grounds trust in a dark precision metric strip,
  unfolds material craft through staggered frameless plates, and closes with a decisive dark RFQ band."*):
- **Motion Foundation** (inherited from `DESIGN.md`): `Precision Mechanical` | `Editorial Calm` | `Kinetic Dark Tech`
- **Signature moment** (at most ONE across the entire site; write `None` on secondary pages):

## 2. Section-by-Section Architecture Map

| # | Section | Surface Polarity | Composition (`03 §5`) | Visual Anchor (Photo / SVG / Table / Micro-UI) | UI-Ready Copy Slot & Fact IDs | Motion Intent (`04-motion.md`) | Mobile (390px) Collapse |
|---|---|---|---|---|---|---|---|
| 1 | Hero | Dark / Full-bleed | #1 Split or Full-bleed | `assets.json` ID or SVG schematic | H1 (≤8 EN / ≤14 CJK) + 1-line subline + primary CTA | Immediate visibility (no reveal delay on LCP); optional subtle settle | Stack; CTA visible above fold |
| 2 | Proof Strip | Dark | #2 Hairline data band | Tabular numerals + 1px rules | 4 verified metrics (`[[fact:...]]`) | Staggered `data-reveal` (60ms, ≤4 items) | 2×2 grid |
| 3 | Core Offer | Light alt | #3 Bento or Gallery | Real product plates / micro-diagrams | Concise titles + 1–2 line captions | Subtle image zoom `scale(1.03)` on hover | Single column |
| 4 | Specs / Process | Light | #4 Sticky rail or #5 Table | Semantic `<table>` with hairline rules | Verified specs (`[[fact:...]]`) | Zero motion on dense data | Horizontal scroll table |
| 5 | Closing CTA | Dark | #6 Full-bleed dark statement (`cta-close`) | Clean typography + hairline accent | 1 decision line + primary CTA | Single `data-reveal` | Compact vertical padding |

> The Composition column must name the exact `data-composition` ID in backticks. The P3.5 gate
> (`check_page_architecture.mjs`) reads this table and compares it with the built page. Free-form
> names are mapped by keyword as a fallback, but exact IDs keep the contract unambiguous.

## 3. Rhythm & Redline Pre-Flight Check
- [ ] **Genome-derived order**: the section order matches `design-genome.json.axes.rhythm`, not a preset example or a `templates/pages/*` recipe.
- [ ] **Composition diversity**: ≥ 4 distinct compositions on Home (≥ 3 on product pages); zero consecutive duplicates.
- [ ] **Card restraint**: At most ONE card grid on this page.
- [ ] **Polarity & hairlines**: ≥ 1 dark-surface section and ≥ 1 hairline/data treatment included.
- [ ] **No text walls**: Every section has either a real visual anchor (registered in `assets.json` or planned SVG/table) or deliberate editorial negative space.
- [ ] **Zero eyebrow spam**: Eyebrow labels appear only where hierarchy genuinely needs them (not above every heading).

## 4. Handoff Notes for P4 (Allowed Implementation Refinements)
- **Locked decisions** (do not alter in P4 without updating this doc):
- **Flexible in P4** (spacing micro-tuning, line-break balancing, responsive breakpoints):
