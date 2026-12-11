# P3c · Universal Aesthetic Craft (Studio Finishing Principles)

Good B2B websites are compliant; **memorable** B2B websites feel like they were art-directed by a
human design studio (Swiss modernist clarity, Japanese spatial restraint, editorial pacing, and
Linear/Aesop-grade micro-craft). Apply these 7 universal principles across **every** preset
(`engineering-precision`, `calm-authority`, `editorial-atelier`, `modern-product`, `global-trade`,
`dark-tech-platform`, `editorial-research`).

## 1. Swiss Grid & Mathematical Discipline (Müller-Brockmann / Vignelli)
- **Strict 12-column asymmetrical grid**: Prefer `7/5`, `5/7`, `8/4`, and `4/8` splits over timid
  50/50 or 3-equal-column repetition.
- **Wide outer margins as a confidence signal**: Give desktop layouts generous outer margins
  (`--container-pad: clamp(1.25rem, 4.5vw, 3.5rem)`). Crowded edges signal anxiety; calm margins
  signal authority.
- **Vignelli Hairlines (`1px` rules)**: Use thin structural rules as grounding baselines under
  images, section dividers, and table mastheads. **Rule of thumb**: if a border is the first thing
  your eye notices, it is too harsh — lower its contrast.
- **One earned grid break**: Break the grid intentionally at most once per page (e.g. a `100vw`
  full-bleed hero, an edge-bleed visual, or a staggered vertical gallery offset) to create tension.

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
- **Swiss hairline tables**: Horizontal `1px` rules only (never vertical cell grids), `11–12px`
  tracked uppercase column headers, right-aligned numeric columns in `tabular-nums`, generous
  `14–16px` vertical cell padding.
- **Tactile form inputs**: Slightly recessed/clean surface, `1px` border with crisp focus ring,
  `12–14px` vertical padding, clear accessible labels above each field.
- **Adaptive header**: `72–80px` height, ≤ 6 links. On full-bleed hero pages, float transparently
  over the hero (supply a light/inverted logo via `overlayLogoSrc`) and transition smoothly to
  frosted surface on scroll.

## 6. De-Boxed Media & One Domain Signature Detail
- **Frameless imagery**: Present real photography directly on the canvas (`0–4px` radius) with
  museum-placard captions (hairline + mono metadata + serif/grotesk title) underneath — never trap
  editorial photos inside white bordered boxes with heavy drop shadows.
- **One signature moment per site**: Define one memorable, domain-authentic detail (never generic
  purple gradients or floating 3D blobs) — e.g., a Ken Burns `1.1s` hero settle + subtle CSS
  scroll-driven parallax (`@supports (animation-timeline: view())`), an interactive finish/spec
  selector, or a bespoke technical SVG schematic.

## 7. Studio Finish Bar (10-Point Polish Check Before Gate 4)
1. Hero H1 creates ≥ 3.5× scale contrast (or decisive typographic tension) vs body copy.
2. Zero `#000000` or untinted sterile grays; neutrals harmonize with the brand's temperature.
3. Borders are whisper-quiet; depth comes from surface shifts and hairlines, not muddy shadows.
4. Quiet visual breather sections alternate with dense spec/data sections (Japanese *Ma*).
5. Zero eyebrow spam (≤ 3 kickers per page).
6. Photography is frameless/de-boxed with consistent aspect ratios and tone.
7. Primary solid CTA paired with understated text-underline secondary action.
8. True punctuation (`—`, `·`), `text-wrap: balance`, and `tabular-nums` applied everywhere.
9. Tables use Swiss horizontal hairlines only (zero heavy grid cages).
10. Exactly one domain-authentic signature detail elevates the page beyond a template.


## 8. Post-Build Visual Review (P4.5)

The bar above is only real if it is checked after the site is built. Before P5:

1. Run `node <skill>/scripts/check_aesthetics.mjs --url http://localhost:4321 --out .site-brief/design-review`.
2. Open the desktop (1440) and mobile (390) full-page screenshots.
3. Answer the 10 questions in `references/04b-design-review.md` and fill
   `templates/design-review.template.md`.
4. Fix every hard blocker: pure black surfaces, >4 eyebrows, H1/body <3.0×, >8 card-chrome
   elements, <3 compositions, consecutive duplicate compositions.
5. Re-run once. Record the final score and accepted advisories.

A site with a 100/100 automated score can still be boring. The score is a floor, not a substitute
for looking at the screenshots.
