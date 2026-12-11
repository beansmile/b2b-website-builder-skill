# B2B Aesthetic Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Raise the default visual ceiling of the b2b-website-builder skill by shipping real fonts, 13 composition sections, 5 page recipes, and an automated aesthetic gate.

**Architecture:** Replace the generic card/hero component layer with composition components that emit `data-composition` / `data-surface`. Ship three art-directed home recipes (industrial, atelier, export) plus product/about recipes. Add a Playwright-based `check_aesthetics.mjs` and a mandatory P4.5 screenshot self-review before P5.

**Tech Stack:** Astro 5 + Tailwind v4, self-hosted OFL woff2, Playwright, Node 20.

**Design source of truth:** `docs/superpowers/specs/2026-12-11-b2b-aesthetic-upgrade-design.md` and `docs/design-preview/index.html`.

---

### Task 1: Fonts + design tokens

**Files:**
- Copy: `docs/design-preview/fonts/instrument-serif*.woff2`, `jetbrains-mono-var.woff2` → `templates/astro/public/fonts/`
- Create: `templates/astro/public/fonts/OFL-instrument-serif.txt`, `OFL-jetbrains-mono.txt`
- Modify: `templates/astro/src/styles/fonts.css`, `templates/astro/src/styles/global.css`, `templates/tokens.template.css`, `templates/astro/src/layouts/BaseLayout.astro`

- [x] Copy the three woff2 files and add OFL licence texts.
- [x] Add `@font-face` blocks for Instrument Serif (normal/italic) and JetBrains Mono variable.
- [x] Replace the `@theme` / `:root` blocks in both token files with the §4.2 values, keeping names identical.
- [x] Change `.btn-secondary` into `.link-underline` (text + underline), update `.btn-primary` radius/shadow.
- [x] Add shared section styles: `.section`, `.container`, `.eyebrow`, `.section-head`, `.hairline-list`, `.data-num`, `.placard`, `.art-plate` tones.
- [x] Preload only Inter Tight + Inter by default; recipes may add the serif preload via a `preloadFonts` prop.
- [x] Verify: `node -e "..."` font files exist; `git grep -n "#000000" templates/astro/src/styles` is empty.

### Task 2: ArtPlate + first four sections

**Files:**
- Create: `templates/astro/src/sections/ArtPlate.astro`
- Create: `templates/astro/src/sections/HeroEditorial.astro`
- Create: `templates/astro/src/sections/HeroSpec.astro`
- Create: `templates/astro/src/sections/ProofBand.astro`

Contracts (from spec §5):
- Every section root has `data-composition` and `data-surface`.
- Props are typed interfaces; no hard-coded hex.
- `ArtPlate` renders `<img>` when `src` exists, otherwise a CSS/SVG material plate with `data-art-plate` and an explicit "abstract material study" label.

- [x] Implement `ArtPlate` with tones `steel | stone | walnut | plaster | ink`.
- [x] Implement `HeroSpec` (7/5 split, hairline spec rail, optional drawing slot).
- [x] Implement `HeroEditorial` (full-bleed plate, serif display, bottom caption).
- [x] Implement `ProofBand` (4–6 metrics, light/dark tone, vertical hairlines).
- [x] Verify with a scratch page: `npm run build` passes; each root attribute exists.

### Task 3: Information-zone sections

**Files:**
- Create: `CapabilityBento.astro`, `ProcessRail.astro`, `SpecTable.astro`, `DarkStatement.astro` in `templates/astro/src/sections/`

- [x] `CapabilityBento`: mixed spans 7/5 + 5/7, index numerals, no border/radius/shadow triple.
- [x] `ProcessRail`: sticky left 5 cols, numbered hairline rows on the right; no cards.
- [x] `SpecTable`: semantic table, horizontal hairlines only, right-aligned numeric columns, mobile overflow wrapper, sticky first column.
- [x] `DarkStatement`: full-bleed dark, one display line, one underlined text CTA, optional note.
- [x] Verify: build scratch page with all four; confirm `data-composition` values and no vertical table borders.

### Task 4: Editorial + trust sections

**Files:**
- Create: `EditorialSplit.astro`, `GalleryStagger.astro`, `TrustWall.astro`, `ProjectIndex.astro`, `CtaClose.astro` in `templates/astro/src/sections/`

- [x] `EditorialSplit`: 5/7 split, pull quote, material/spec list.
- [x] `GalleryStagger`: `1.35fr/1fr`, offset second plate, frameless plates, placard captions, hover zoom.
- [x] `TrustWall`: 4-column hairline wall for logo wordmarks or authorised logo images.
- [x] `ProjectIndex`: numbered rows, hover shift, arrow.
- [x] `CtaClose`: closing CTA with restrained typography.
- [x] Verify: build; accessible names on every link; images have alt.

### Task 5: Remove deprecated components and update references

**Files:**
- Delete: `HeroSplit.astro`, `HeroFullBleed.astro`, `MetricsBand.astro`, `BentoCapabilities.astro`, `ProcessSticky.astro`, `LogoWall.astro`, `EditorialGallery.astro`, `ProjectCards.astro`
- Modify: `references/02-sitemap-content.md`, `references/03-visual-direction.md`, `references/05-build-astro.md`, `templates/designs/*.md`

- [x] Remove the files.
- [x] Replace every reference with the new section name and add the three page recipes.
- [x] Verify: `grep -rn "HeroSplit\|MetricsBand\|BentoCapabilities\|ProcessSticky\|LogoWall\|EditorialGallery\|ProjectCards\|HeroFullBleed" --exclude-dir=node_modules .` returns only this plan (if any).

### Task 6: Page recipes

**Files:**
- Create: `templates/pages/home-industrial.astro`, `home-atelier.astro`, `home-export.astro`, `product-detail.astro`, `about.astro`

- [x] Each recipe imports `BaseLayout`, `Header`, `Footer`, the sections, and uses `DEMO_COPY` markers for sample copy.
- [x] Follow the section order in spec §6.
- [x] Add a top comment: "Reference implementation. Change at least 3 things: brand colour, type role, visual anchor."
- [x] Verify: copy each to a scratch `src/pages/index.astro`, build, screenshot, run the aesthetic script.

### Task 7: Preset docs

**Files:**
- Modify: `templates/designs/engineering-precision.md`, `editorial-atelier.md`, `global-trade.md`, `modern-product.md`, `dark-tech-platform.md`, `calm-authority.md`, `editorial-research.md`

- [x] Bind each preset to real shipped families (Instrument Serif / Inter Tight / Inter / JetBrains Mono).
- [x] Add a "Section recipe" block naming the exact components and order.
- [x] Remove references to fonts that are not shipped.
- [x] Verify: grep for `Cormorant|Baskerville|Didot|Plus Jakarta` in presets returns nothing unless the face is whitelisted as a system fallback.

### Task 8: P3 style-tile rebuild

**Files:**
- Modify: `templates/style-tile.template.html`

- [x] Keep the toolbar, iframe `srcdoc`, side-by-side and viewport toggles, contrast calculation.
- [x] Replace the three direction bodies with miniatures of the three page recipes.
- [x] Embed Instrument Serif + JetBrains Mono as base64; use system Inter fallback.
- [x] Add the anti-template self-check list to the viewer footer.
- [x] Verify: open locally, screenshot desktop/mobile, no external requests (`page.on('request')` only file://).

### Task 9: Aesthetic gate + P4.5

**Files:**
- Create: `scripts/check_aesthetics.mjs`
- Create: `templates/design-review.template.md`
- Create: `references/04b-design-review.md`
- Modify: `SKILL.md`, `references/03b-aesthetic-craft.md`, `references/05-build-astro.md`, `references/06-browser-verification.md`, `scripts/run_verification.sh`, `README.md`

- [x] Implement the 14 checks and the report/screenshot output from spec §8.1.
- [x] Exit 0/1/2 as specified; `--pages` defaults to `/`; `--start` starts and stops preview.
- [x] Add the 10-question design review template and the 2-round loop.
- [x] Wire P4.5 into `SKILL.md` and append the aesthetic score to P5 reports.
- [x] Verify: run against a deliberately bad fixture (old components) → at least 2 blockers; against the new recipes → 0 blockers, score ≥85.

### Task 10: End-to-end validation

**Files:**
- Create: `docs/superpowers/verification/2026-12-11-aesthetic-upgrade.md`

- [x] Create a scratch Astro project, copy the recipes, replace `DEMO_COPY`, build.
- [x] Run `check_aesthetics.mjs` on the three home pages at 1440 and 390.
- [x] Run `run_verification.sh` (a11y, SEO, links) and record results.
- [x] Confirm `grep -rn "DEMO_COPY" src/` is empty.
- [x] Record screenshots and scores in the verification doc, then commit.
