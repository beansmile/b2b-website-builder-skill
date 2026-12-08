# P3a · Visual Direction

Goal: the user picks one visual direction from 2–3 concrete options; it is frozen into
`.site-brief/tokens.css` and becomes the only allowed palette/type/spacing for the build.

## 1. Inputs to collect first
- Existing brand assets: logo (SVG preferred), brand colors (exact values), fonts, brand guide.
  If the brand guide exists, directions vary **layout and tone**, not brand colors.
- Industry and buyer: heavy industry, medical, SaaS, logistics, finance — each implies different
  trust signals.
- 3 reference sites the client likes and 1 they dislike (ask why).
- Available imagery: real factory/product/team photos? See §6 for what to do when there are none.

## 2. Direction archetypes for B2B (pick 2–3 presets from `templates/designs/`)

Each archetype has a complete, opinionated preset in [templates/designs/](../templates/designs/)
with exact light/dark contrast pairs, typography rules, surface recipes, art direction, and a
Home page section rhythm. Read the 2–3 matching presets before generating Style Tiles:

| Archetype & Preset | Feel | Fits | Type | Color |
|---|---|---|---|---|
| [engineering-precision.md](../templates/designs/engineering-precision.md) | grid, specs, data | manufacturing, components, industrial | grotesk / mono accents | neutral greys + one signal color |
| [calm-authority.md](../templates/designs/calm-authority.md) | generous whitespace, serif headlines | consulting, finance, legal, medical | serif display + sans body | deep navy/green + warm neutral |
| [modern-product.md](../templates/designs/modern-product.md) | bright surfaces, UI-like cards | SaaS, platforms, tech services | geometric sans | brand primary + soft tints |
| [global-trade.md](../templates/designs/global-trade.md) | route/compliance motifs, bilingual | export, logistics, OEM/ODM | humanist sans | maritime navy + signal amber |
| [dark-tech-platform.md](../templates/designs/dark-tech-platform.md) | dark-native, border-contrast depth | AI infra, devtools, cybersecurity | grotesk + mono | obsidian `#0d0f12` + single emerald signal |
| [editorial-research.md](../templates/designs/editorial-research.md) | warm paper, sans-into-serif prose | AI labs, biotech, think tanks, R&D | serif display + sans | ivory `#faf9f5` + oat pills + charcoal |

## 3. Constraints (all directions)
- Contrast: body text ≥ 4.5:1, large text/UI ≥ 3:1 (verify with the token pairs you define).
  Dark-surface pairs need their own check — light-on-dark contrast does not follow from light-on-light.
- Type scale: max 2 families (+ 1 mono optional). CJK: specify a CJK stack
  (`"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif`); don't load
  full CJK webfonts unless subset. See §7 for the subset option.
- Body size ≥ 16px; line-height 1.6–1.8 for CJK, 1.5–1.65 for Latin; measure 60–75ch.
- Spacing on a 4px/8px scale; section padding ≥ 64px desktop, ≥ 40px mobile (use `--section-pad-y`).
- Max 1 accent color for CTAs; CTA color is not reused for decoration.
- Avoid generic "AI landing page" tropes: purple-blue gradients, glassmorphism everywhere, floating
  3D blobs, emoji icons, stock handshake photos.

## 4. Design system depth (required in every direction)

A palette plus a font stack produces a *clean* site, not a *premium* one. Each direction must
also define, in its style tile and then in `tokens.css`:

1. **Light and dark surfaces.** Premium B2B sites alternate light and dark sections (dark hero,
   dark proof band, dark footer) to create rhythm. Define `--color-surface-dark`,
   `--color-surface-dark-alt`, `--color-ink-on-dark`, `--color-ink-on-dark-muted`,
   `--color-line-dark`, `--color-brand-on-dark`. A direction with no dark surface is allowed but
   must be a deliberate choice stated in `visual-direction.md`.
2. **Fluid type scale.** Use the clamp-based `--text-display` … `--text-eyebrow` tokens; do not
   hand-pick font sizes per component.
3. **Tracking and leading per level.** `--tracking-tight` on display/h1, `--tracking-snug` on
   h2/h3, `--leading-body` for body copy.
4. **Tabular numerals.** All metrics, spec tables, and prices use `font-variant-numeric: tabular-nums`
   (already applied to `table` cells via `global.css`; add `.tabular` for standalone figures).
5. **Eyebrow / kicker style.** Every section heading may carry one `.eyebrow` label or
   `.badge-pill` above it. Define its size, tracking, and color; do not style it ad hoc.
6. **Icon system.** Pick ONE icon set and stick to it: Lucide (default), Tabler, or the client's
   own SVG set. Rules: 1.5px stroke, 20/24px grid, `currentColor`, `aria-hidden="true"` when
   decorative. Never mix sets, never use emoji, never use raster icons.
7. **Elevation & atmospheric texture.** Define `--shadow-card`, `--shadow-raised`,
   `--shadow-on-dark`, plus the 3-layer surface tokens (`surface` / `surface-elevated` /
   `surface-alt` and `surface-dark` / `surface-dark-alt` / `surface-dark-elevated`). Use
   `.bg-engineering-grid` + `.bg-ambient-glow` for subtle CSS-only hero depth, `.nav-glass`
   for sticky headers, and `.card-dark` for precision HUD/spec panels.

## 5. Section layout vocabulary (required — this is what makes the site look designed)

AI-written sites fail visually because every section is "centered heading + 3 equal cards".
Each direction must choose its layout vocabulary from this list and **must not place two
sections with the same composition back to back**:

| # | Composition | Use for |
|---|---|---|
| 1 | Asymmetric split hero (7/5 or 8/4), headline left, visual right | Home hero, product hero |
| 2 | Hairline data band (full-width, 4–6 metrics, thin dividers, no cards) | Proof strip, capacity numbers |
| 3 | Bento grid (mixed spans: 2×2 + 1×1 + 1×2) | Capability matrix, product family overview |
| 4 | Sticky left rail + scrolling right list | Process steps, spec groups, industry list |
| 5 | Comparison table (semantic `<table>`, sticky first column on mobile) | A vs B, material/grade selection |
| 6 | Full-bleed dark statement + single CTA | Mid-page proof, closing CTA |
| 7 | Editorial two-column text (60/40) with pull quote | About, case narrative |
| 8 | Logo / certification wall with hairline separators | Trust, partners, certs |

Rules:
- Home page must use at least 4 different compositions; a product page at least 3.
- **Never** two consecutive sections with the same composition.
- Every page must include at least one dark-surface section (unless the direction explicitly
  forbids dark surfaces) and at least one hairline/data treatment.
- Cards are a tool, not a default: at most one card grid per page.

## 6. Imagery plan when the client has no good photos (the common case)

Most B2B clients cannot supply usable photography. Do **not** fill the gap with stock photos or
invented facility renders. Pick from these, in order of preference:

1. **Technical SVG diagrams** — process flow, system architecture, cross-section, exploded view.
   Inline SVG, `role="img"` + `<title>`/`<desc>`, drawn with the token colors (brand, line,
   ink-muted). These age well and are the highest-trust asset for engineering buyers.
2. **Data graphics** — bar/line comparisons, tolerance ranges, capacity charts. Use real verified
   numbers from `facts.json` only; label axes and units. Prefer inline SVG or CSS over a chart
   library (zero JS budget).
3. **Icon-led capability tiles** — one Lucide/Tabler icon + heading + 2 lines. Only where a
   diagram would be meaningless.
4. **Spec tables as the visual** — a well-typeset `<table>` with tabular numerals and hairline
   rules reads as premium in industrial/engineering contexts.
5. **Treated real photos** — if the client has mediocre photos: crop tight on the subject, apply
   a consistent duotone or slight desaturation via CSS (`filter`), add generous padding, and use
   the same treatment on every photo. Never mix treated and untreated photos.
6. **Generated concept visuals** — only with explicit client consent, never presented as the
   company's real facility/product/people, and always labeled as an illustration in the alt text.

Imagery rules that always apply:
- No stock photos of handshakes, generic offices, or models pretending to be staff.
- No fabricated factory or team photos.
- Every informative image needs meaningful `alt`; decorative images get `alt=""`.
- Record the chosen strategy per page in `visual-direction.md` (Gate 3 checklist).

## 7. CJK typography option (Windows matters)

System fonts are the safe default, but Microsoft YaHei at large sizes reads as a government
portal on Windows. When the client wants a more premium feel, offer this option explicitly:

- **Display / headings**: a subsetted free-for-commercial-use CJK face — 思源黑体 (Source Han
  Sans) Heavy/Bold, 鸿蒙黑体 (HarmonyOS Sans), or 霞鹜文楷 (LXGW WenKai) for a warmer tone.
  Subset to the characters actually used on the site (e.g. `pyftsubset` with the site's text),
  target ≤ 60KB per weight, serve as `woff2` with `font-display: swap`, self-hosted
  (never Google Fonts — blocked in mainland China).
- **Numerals / Latin**: pair with a geometric sans (Inter, Inter Tight, Manrope) so metrics and
  model numbers look intentional.
- **Body**: keep the system CJK stack — no webfont needed, zero cost.

Record the choice and the measured font payload in `visual-direction.md`. If the subset budget
is exceeded, fall back to the system stack rather than shipping a 1MB+ CJK font.

## 8. Interactive Style-Tile Comparison Viewer (`.site-brief/style-tiles/index.html`)

Do **not** leave 2–3 disconnected HTML files for the client to open one by one. Bundle all 2–3
directions into **one single self-contained HTML comparison viewer** at
`.site-brief/style-tiles/index.html` (zero build step, zero external assets; individual direction
HTMLs may still be saved alongside it for reference/screenshotting).

**Viewer requirements:**
- Render each direction inside an isolated `<iframe srcdoc="...">` so palettes and CSS resets never
  leak across directions and `@media` breakpoints remain authentic.
- Top toolbar with: (a) tab buttons for each direction (`Direction A`, `Direction B`, `Direction C`),
  (b) a **Side-by-Side** toggle to compare all directions in one view, and (c) a **Desktop (1440px)
  / Mobile (390px)** viewport width toggle.

**Each direction inside the viewer must contain:**
1. Name + one-line rationale tied to the buyer/trust gaps from P2.
2. Palette swatches with hex + contrast ratios of text pairs — **both light and dark surfaces**.
3. Type specimen: display/H1/H2/H3/body/eyebrow/caption in the real language of the site.
4. A real hero using actual P2 copy, real logo, subtle grid/glow atmosphere, and a real
   technical SVG schematic or dark Spec HUD panel — **never an empty grey placeholder box**.
5. One proof component (metrics strip or certification row) with real verified facts, tabular numerals.
6. One card + one primary/secondary button with hover/focus states.
7. **Two adjacent sections using two different compositions from §5** (proves the rhythm works).
8. One motion sample from the motion budget (see 04-motion.md).

**Auto-open in browser before stopping at Gate 3 (mandatory):**
When 2–3 directions are ready for selection, immediately open `.site-brief/style-tiles/index.html`
in the user's browser so they can inspect and choose without hunting for files:
- Prefer an available browser MCP tool (`chrome-devtools` `new_page` with `file://<abs-path>`),
  which works reliably even inside sandboxed shells.
- Otherwise run the OS default browser command (`open .site-brief/style-tiles/index.html` on macOS,
  `xdg-open` on Linux, `start` on Windows).
- Always also display the exact local file path in the Gate 3 message as a fallback.
- Optionally also run `node <skill>/scripts/screenshot_tile.mjs .site-brief/style-tiles/direction-*.html`
  if headless Playwright screenshots are needed for async review.

## 9. Freeze design contract & tokens (after Gate 3)
1. Copy the chosen `templates/designs/<archetype>.md` preset to `.site-brief/DESIGN.md` and
   record any client-specific brand-color or imagery adjustments.
2. Copy [templates/tokens.template.css](../templates/tokens.template.css) to `.site-brief/tokens.css`
   and fill both the `@theme` block (colors, fonts, type scale, radius, shadows, layout) and `:root`
   block (motion tokens). In the build, `src/styles/global.css` imports or embeds these blocks; no
   hard-coded hex values or unapproved Tailwind palette utilities (`bg-blue-*`, etc.) in components.

The token names in `tokens.template.css` and `templates/astro/src/styles/global.css` are
identical by design — replacing the blocks must not orphan any utility class.

## 10. Gate 3 checklist (present to user, then stop)
- [ ] Single-file interactive comparison viewer `.site-brief/style-tiles/index.html` generated and **auto-opened in browser** (with exact path shown as fallback), referencing the chosen `templates/designs/*.md` presets
- [ ] Contrast table per direction, covering light **and** dark surface pairs
- [ ] Section layout vocabulary chosen from §5, with the Home page composition sequence listed
- [ ] Icon set chosen and named
- [ ] Motion budget (04-motion.md) proposed for each direction
- [ ] Imagery plan per page: which of the §6 strategies, what must be shot/provided
- [ ] CJK font decision: system stack, or subset face + measured payload
