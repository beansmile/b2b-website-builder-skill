# DESIGN.md · Editorial Research (极简科研/智库)

> **Grammar, not a page plan.** The sample rhythm below is one worked example. Write
> `.site-brief/design-genome.json` and re-derive the section order; never reuse this preset's
> sequence verbatim (references/03c-design-variation.md).

**Fits:** AI labs, biotech/life sciences, policy/strategy think tanks, university spin-outs, R&D-led B2B deep tech.
**Trust goal:** Project intellectual rigor, transparency, and calm authority — reads like a respected research publication rather than a sales funnel.
**Inspiration:** Anthropic's editorial research-lab aesthetic — warm ivory paper, sans lead-ins running into serif sentences, oat-toned pills, and near-black framing bands.

## 1. Color Palette (Warm Ivory Paper + Oat Pills + Charcoal Frame)

| Role | Token | Hex | Contrast check |
|---|---|---|---|
| Light canvas | `--color-surface` | `#faf9f5` | warm ivory paper |
| Light card | `--color-surface-elevated` | `#ffffff` | — |
| Light alt / oat pill | `--color-surface-alt` | `#f2efe7` | warm oat |
| Primary ink | `--color-ink` | `#141413` | 17.6:1 vs `#faf9f5` |
| Muted ink | `--color-ink-muted` | `#575652` | 6.9:1 vs `#faf9f5` |
| Hairline border | `--color-line` / `--color-line-strong` | `#dedcd1` / `#c2c0b6` | — |
| Dark framing canvas | `--color-surface-dark` | `#141413` | near-black charcoal |
| Dark card | `--color-surface-dark-alt` | `#222220` | — |
| Dark elevated | `--color-surface-dark-elevated` | `#2d2d2a` | — |
| Dark primary ink | `--color-ink-on-dark` | `#faf9f5` | 17.6:1 vs `#141413` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#b5b3aa` | 8.5:1 vs `#141413` |
| Brand primary | `--color-brand` / `--color-brand-on-dark` | `#9a3412` / `#ea8c68` | warm terracotta |
| Brand tint | `--color-brand-tint` | `#f4ebe6` | — |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#141413` / `#2d2d2a` | 17.6:1 white text on charcoal |

## 2. Typography & Editorial Contrast
- **Display / H1**: `"Instrument Serif", "Songti SC", "Noto Serif SC", Georgia, serif` (weight `400`, `letter-spacing: -0.015em`, `line-height: 1.02`). Instrument Serif ships self-hosted; CJK falls back to Songti.
- **Lead-in pattern**: Use a sans-serif bold lead-in phrase (`font-sans font-semibold`) flowing directly into a serif or clean sans sentence for research summaries.
- **Body**: `"Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`, `17px`, `line-height: 1.75`, measure `60ch`.

## 3. Surface, Border & Elevation Recipe
- **Zero drop-shadow noise**: Rely on `#faf9f5` ↔ `#f2efe7` ↔ `#141413` canvas shifts and `1px solid #dedcd1` hairlines.
- **Oat-toned pills & tabs**: `--radius-pill: 9999px`, background `#f2efe7`, border `1px solid #dedcd1`, text `#141413`.
- **Generous vertical rhythm**: `--section-pad-y: clamp(4rem, 7.5vw, 7.5rem)`.

## 4. Art Direction
- **Hero visual**: Clean **Editorial Research Diagram / Publication Card** — minimalist monochrome line-art schematic with terracotta (`#9a3412`) highlight nodes, or a structured key-findings summary card.
- **Publications / Case Studies**: Date, author/team, and methodology summary in clean `Article` JSON-LD format for strong E-E-A-T citation.

## 5. Home Page Section Rhythm
1. **Quiet Alabaster Header** — Brand wordmark left, 4–5 clean links, charcoal pill CTA.
2. **Editorial Split Hero (7/5)** — Oat pill tag, serif H1, answer-first summary, dual CTAs + minimalist schematic card.
3. **Near-Black Framing Band** (`#141413`) — 3 verified institutional/R&D milestones.
4. **Sticky Left Rail + Research/Capability Pillars** — Numbered hairline rows (`01`, `02`, `03`).
5. **Selected Publications / Case Notes** — 2–3 structured editorial cards with `dateModified`.
6. **Procurement & Technical FAQ** — Visible Q&A pairs.
7. **Charcoal Footer** (`#141413`) — Formal legal entity, registry info, `/llms.txt`.

## 6. Do's & Don'ts + Responsive Behavior
- **Do**: Let whitespace and serif/sans contrast do the heavy lifting; keep color concentrated in diagram accents and status dots.
- **Don't**: Never use tech-bro neon glows, floating cards with heavy shadows, or salesy urgency banners.
- **Mobile (390px)**: Collapse 7/5 hero and sticky rail cleanly into single-column flow with `>= 40px` section padding.
