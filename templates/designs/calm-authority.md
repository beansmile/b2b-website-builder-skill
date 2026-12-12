# DESIGN.md · Calm Authority (沉稳权威)

> **Grammar, not a page plan.** The sample rhythm below is one worked example. Write
> `.site-brief/design-genome.json` and re-derive the section order; never reuse this preset's
> sequence verbatim (references/03c-design-variation.md).

**Fits:** Consulting, legal, finance/wealth, enterprise medical/medtech, biopharma, architecture, executive advisory.
**Trust goal:** Convey institutional stability, clinical/regulatory credibility, and unhurried expertise — avoid flashy startup tropes or aggressive sales banners.

## 1. Color Palette (Warm Neutral + Deep Anchor)

| Role | Token | Hex | Contrast check |
|---|---|---|---|
| Light canvas | `--color-surface` | `#fbfaf8` | warm alabaster |
| Light alt / recessed | `--color-surface-alt` | `#f2efe9` | warm stone |
| Primary ink | `--color-ink` | `#161a1d` | 17.1:1 vs `#fbfaf8` |
| Muted ink | `--color-ink-muted` | `#4f565d` | 7.1:1 vs `#fbfaf8` |
| Hairline border | `--color-line` / `--color-line-strong` | `#e4dfd7` / `#cbc4b8` | — |
| Dark canvas | `--color-surface-dark` | `#10231e` | deep forest/slate (or `#102236` navy) |
| Dark card | `--color-surface-dark-alt` | `#173029` | — |
| Dark elevated | `--color-surface-dark-elevated` | `#1f3d35` | — |
| Dark primary ink | `--color-ink-on-dark` | `#f5f3ee` | 14.8:1 vs `#10231e` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#b8c4be` | 7.9:1 vs `#10231e` |
| Brand primary | `--color-brand` / `--color-brand-on-dark` | `#14533c` / `#7bc9a7` | 8.8:1 light / 8.1:1 dark |
| Brand tint | `--color-brand-tint` | `#ebf5f0` | — |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#9a3412` / `#7c2d12` | 7.0:1 white text on accent |

## 2. Typography & Editorial Hierarchy
- **Display / H1–H2**: Serif display — `"Instrument Serif", "Songti SC", "Noto Serif SC", Georgia, serif` (Instrument Serif ships self-hosted; CJK falls back to Songti). Weight `400`, `letter-spacing: -0.015em`, line-height `1.05`.
- **Body**: `"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`, `17px` (`1.0625rem`), `line-height: 1.78` (CJK) / `1.62` (Latin), measure capped at `62ch`.
- **Eyebrows**: `0.75rem`, uppercase, `letter-spacing: 0.12em`, muted warm ink.

## 3. Surface, Border & Elevation Recipe
- **Generous whitespace**: `--section-pad-y: clamp(4rem, 7vw, 7rem)`. Let content breathe; never crowd cards.
- **Restrained radius**: `--radius-sm: 2px`, `--radius-md: 6px`, `--radius-lg: 10px`.
- **No grid/neon clutter**: Skip `.bg-engineering-grid`; use clean warm stone surfaces and subtle top border rules (`border-t-2 border-brand` on featured editorial callouts).
- **Minimal shadows**: Rely on surface tint shifts (`#fbfaf8` ↔ `#f2efe9` ↔ `#10231e`) rather than drop shadows.

## 4. Art Direction (When Client Lacks Studio Photos)
- **Hero right panel**: An **Editorial Credentials Dossier** — clean dark card showing registration/licensing numbers, key practice areas, and a calm typographic pull-quote or minimalist line-art diagram.
- **Case studies**: 60/40 editorial two-column layout with Challenge → Approach → Verified Outcome, plus an `Article` JSON-LD author/date block for E-E-A-T.
- **Team / Leadership**: Only real, permissioned portraits with consistent warm desaturation (`filter: saturate(0.85) contrast(1.04)`). If no photos exist, omit portrait boxes and use clean typographic bio cards.

## 5. Home Page Section Rhythm
1. **Calm Header** — Clean white/alabaster bar, subtle bottom border, restrained text CTA.
2. **Editorial Split Hero (7/5)** — Serif headline, concise positioning summary, primary consultation CTA + Dark Credentials Dossier.
3. **Hairline Proof Band (Dark)** — 3 institutional metrics (years operating, regulated jurisdictions, active certifications).
4. **Sticky Left Rail + Scrolling Practice Areas** — Sticky H2 overview on left; numbered practice/service blocks with `border-t` hairlines on right.
5. **Featured Case Narrative (60/40)** — Verifiable client outcome with pull quote.
6. **Compliance / Accreditation Wall** — Hairline-separated certification & regulatory registry list.
7. **Dark Authority Footer** — Formal legal entity name, registered address, privacy/terms, `/llms.txt`.

## 6. Do's & Don'ts + Responsive Behavior
- **Do**: Keep section padding generous (`≥ 64px` desktop); use warm surface shifts (`#fbfaf8` ↔ `#f2efe9`) instead of heavy drop shadows.
- **Don't**: Never use neon accents, dense 4-column card grids, or unpermissioned stock portraits.
- **Mobile (390px)**: Turn sticky left rail into a clean top heading above the numbered hairline list.
