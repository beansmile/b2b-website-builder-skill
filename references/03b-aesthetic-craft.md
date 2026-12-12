# P3c · Family-Aware Aesthetic Craft (Studio Finishing Principles)

Good B2B websites are compliant; **memorable** B2B websites feel like they were art-directed by a
human design studio. This file is a **craft bar**, not a single visual style. The design family
chosen in `03-visual-direction.md §3.3` determines which principles dominate:

- **Editorial / Frameless** → whitespace, serif scale, image pacing, optical typography.
- **Soft Product / Floating** → soft depth, layered surfaces, motion, product-canvas composition.
- **Technical / Industrial** → grid discipline, hairline data, density, drawing precision.
- **Warm Institutional** → calm surfaces, narrative pacing, credential weight, restraint.

Do not apply one family's rules as universal law. The red lines (contrast, responsive, no clipping,
facts, no AI tropes) are in `03-visual-direction.md §3.1`; everything below is craft guidance that
must be adapted, not copied.

## 1. Grid Discipline (family-specific, not one universal grid)
- **Editorial / Technical:** strict asymmetric grid (`7/5`, `5/7`, `8/4`, `4/8`) with generous outer
  margins (`--container-pad: clamp(1.25rem, 4.5vw, 3.5rem)`). Crowded edges signal anxiety.
- **Soft Product:** a centered 12-column canvas with a wide product field is valid; asymmetry can
  come from a floating pill nav and a large UI canvas rather than from text columns.
- **Warm Institutional:** 12-column but calmer; consistent left alignment and fewer grid breaks.
- **Vignelli hairlines:** a tool, not a law. Hairline rules suit editorial/technical families; soft
  product may use soft shadows and surface separation instead. If a border is the first thing the eye
  notices, lower its contrast or remove it.
- **One earned grid break**: break the grid intentionally at most once per page (full-bleed hero,
  edge-bleed visual, staggered gallery, or a full-width product canvas).

## 2. Japanese *Ma* (間) — Active Negative Space & Pacing (Aesop / Pentagram)
- **Density alternation**: Never stack two dense text/table sections back to back. Alternate a
  **quiet visual/editorial breather** (1 headline + 1 visual + 1 short line, `110–150px` vertical
  padding) with a **structured information zone** (metrics strip, spec table, or numbered rail).
- ** ruthless copy economy on visual sections**: Cap card/gallery captions to **1–2 lines**
  (`≤ 18 words` EN / `≤ 28 chars` CJK). Move dense specs and long-form GEO copy into semantic tables,
  dedicated selection guides, and FAQ sections below the visual arc.

## 3. Typographic Architecture & Optical Polish
- **Decisive scale & weight contrast**: Avoid timid 1.5× jumps. Aim for **3.5×–4.5× display-to-body
  jump** on editorial/brand sites (e.g. `64–80px` Hero H1 vs `16px` body), pairing light/regular
  display serifs (`300`/`400`) or tight geometric grotesks (`600`/`700`, `-0.03em`) against calm
  `16px` body copy.
- **Optical micro-craft**:
  - `text-wrap: balance` on all headings; `text-wrap: pretty` on body paragraphs (zero orphan words).
  - `font-variant-numeric: tabular-nums` on every metric, year, price, and table cell.
  - True typographic punctuation in headlines and copy (`—` em-dash, `·` middle dot, `’` / `“ ”` —
    never raw `--` or sloppy straight quotes).
  - Optical left margin alignment (`margin-left: -0.04em` on oversized display headlines so wide
    letters like `W`, `T`, `A`, `V` align optically with the body column below).
- **Zero Eyebrow Spam**: Never place an ALL-CAPS eyebrow label above every section heading. Use at
  most 2–3 kickers per page; rely on scale, whitespace, and hairline numerals (`01`) instead.

## 4. Perceptual Color & Materiality (60-30-10 + Tinted Neutrals)
- **Never use pure `#000000` or dead neutral grays**: Always tint light and dark neutrals slightly
  toward the brand's color temperature (warm stone/espresso for architectural, furniture, or
  heritage brands; cool ink-slate for engineering, SaaS, or maritime brands) using `oklch()` or
  `color-mix()` so surfaces read like tactile materials (travertine, paper, anodized aluminum,
  smoked glass).
- **60-30-10 rule**: 60% calm primary canvas, 30% recessed alt or deep anchor surface, ≤ 10% brand
  and single CTA accent.
- **Whisper-quiet elevation**: Build depth via subtle surface luminance steps and hairlines rather
  than heavy gray drop shadows. On dark cards, add a 1px top inner light edge
  (`inset 0 1px 0 color-mix(in srgb, white 7%, transparent)`).

## 5. Component Craft Anatomy (Stripe / Linear / Vercel Bar)
- **CTA pairing**: Pair **one** solid primary CTA with a **minimal underlined text secondary action**
  (`Explore Global Projects —`) rather than two competing boxed buttons side by side. Keep button
  labels in calm sentence case (reserve uppercase strictly for tiny `11–12px` tracked labels).
- **Tables follow the family**: technical/editorial use horizontal `1px` rules and no vertical grid;
  soft product may use a filled table or a comparison card with soft row separators; warm
  institutional uses restrained hairlines. Always use `tabular-nums` and a readable cell rhythm.
  Never use a heavy grid cage just because it is a table.
- **Tactile form inputs**: Slightly recessed/clean surface, `1px` border with crisp focus ring,
  `12–14px` vertical padding, clear accessible labels above each field.
- **Institutional header (not a petting-zoo bar)**: Desktop height `80–96px` (overlay `96px`,
  shrinking to `72–76px` on scroll), logo `32–40px` tall, primary links `15–16px` with `32–44px`
  gaps, CTA `≥44px` tall with `24px` horizontal padding. Optional `36–40px` utility strip above the
  main bar for phone/email/certifications/locale. Never use `12–13px` links or a `28px` button in the
  primary header — it reads as a small workshop, not an institution. Mobile: `68–76px` bar and a
  full-screen menu with `22–24px` links, not a cramped dropdown.
- **Grand footer (not a link dump)**: A premium B2B footer is a closing act, not an afterthought.
  Structure it as: (1) a masthead with the wordmark and a `40–64px` closing statement or positioning
  line; (2) a prominent contact block with `20–26px` email/phone; (3) 3–4 link columns at `15–16px`;
  (4) a legal bar with `12–13px` meta and `/llms.txt`; (5) optional oversized brand watermark at
  `6–10%` opacity. Desktop padding `≥96px` top and `≥32px` bottom. If the footer is shorter than
  `320px` on desktop, it is almost certainly too small.
- **Consistent chrome**: Header and footer share the same container width, link hover language, and
  hairline contrast. A grand hero followed by a `34px`-tall footer is the classic "虎头蛇尾" failure.

## 6. De-Boxed Media, Visual Quota & One Domain Signature Detail
- **Media treatment follows the family**: editorial uses frameless plates (`0–2px`) with museum
  placards; soft product may use a 12–24px rounded product canvas or screenshot; technical uses
  technical drawings, macro photography, and figure notes. Never trap editorial photos inside white
  bordered boxes with heavy drop shadows, and never force a product screenshot into an industrial
  `SHOT XX` frame.
- **Visual density floor (Anti-Dryness)**: Every Home page and Style Tile must carry **3–5
  dedicated visual/media moments** (~35–45% visual area) across **all** industries — never stack
  more than 2 text/table-only sections consecutively. For SaaS, AI, and consulting sites without
  factory photography, fill visual slots with product UI canvases, tonally unified scenario
  photography, publication covers, and full-bleed atmospheric visual bands (see `03 §6c`).
- **One signature moment per site**: Define one memorable, domain-authentic detail (never generic
  purple gradients or floating 3D blobs) — e.g., a Ken Burns `1.1s` hero settle + subtle CSS
  scroll-driven parallax (`@supports (animation-timeline: view())`), an interactive finish/spec
  selector, or a bespoke technical SVG schematic.
- **No template echo**: The page skeleton must be re-derived per project (see
  [03c-design-variation.md](03c-design-variation.md)). Reusing a preset's section order, a
  showcase's markup, or demo copy is a blocker even when the colours and fonts differ. Run
  `scripts/check_design_variation.mjs`; a "clean" page that mirrors a shipped demo is a failed page.

## 7. Studio Finish Bar (11-Point Polish Check Before Gate 4)
1. Hero H1 creates ≥ 3.5× scale contrast (or decisive typographic tension) vs body copy.
2. Zero `#000000` or untinted sterile grays; neutrals harmonize with the brand's temperature.
3. Borders are whisper-quiet; depth comes from surface shifts and hairlines, not muddy shadows.
4. Quiet visual breather sections alternate with dense spec/data sections (Japanese *Ma*).
5. Zero eyebrow spam (≤ 3 kickers per page).
6. Visual density meets the anti-dryness floor (≥ 3–5 visual/media slots, no >2 consecutive text-only bands), and photography/UI plates are frameless with consistent ratios and tone.
7. Primary solid CTA paired with understated text-underline secondary action.
8. True punctuation (`—`, `·`), `text-wrap: balance`, and `tabular-nums` applied everywhere.
9. Tables and cards match the family's material language (hairline, filled, bordered, or frameless); no heavy grid cages and no universal 6px radius.
10. Exactly one domain-authentic signature detail elevates the page beyond a template, and the page skeleton is not a clone of a shipped demo (`check_design_variation.mjs` clean).
11. Header and footer carry the same weight as the hero: desktop header ≥80px, footer ≥320px with a masthead/contact block, and no 12px primary navigation or footer links.


## 8. Post-Build Visual Review (P4.5)

The bar above is only real if it is checked after the site is built. Before P5:

1. Run `node <skill>/scripts/check_aesthetics.mjs --url http://localhost:4321 --out .site-brief/design-review`.
2. Open the desktop (1440) and mobile (390) full-page screenshots.
3. Answer the 14 questions in `references/04b-design-review.md` and fill
   `templates/design-review.template.md`.
4. Fix every hard blocker: pure black surfaces (`A1`), >4 eyebrows (`A2`), H1/body <3.0× (`A3`),
   >8 card-chrome elements (`A4`), <3 compositions (`A5`), consecutive duplicate compositions (`A6`),
   <3 real visual/media slots on Home (`V1`), desktop L/R margin drift ≥32px (`V2`), and mobile
   390px edge-touching text <12px (`V3`).
5. Re-run once. Record the final score and accepted advisories.

A site with a 100/100 automated score can still be boring. The score is a floor, not a substitute
for looking at the screenshots.
