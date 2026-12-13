# P3a · Visual Direction

Goal: the user picks one visual direction from 2–3 concrete options; it is frozen into
`.site-brief/tokens.css` and becomes the only allowed palette/type/spacing for the build.
Always pair this guide with [03b-aesthetic-craft.md](03b-aesthetic-craft.md) (Swiss grid, Japanese
*Ma* negative space, optical typography, tinted neutrals, and the 10-point Studio Finish Bar).

## 1. Inputs to collect first
- **Brand VI First (Mandatory)**: Always research and extract the client's existing official brand
  VI colors (primary brand anchor, dark neutral, light canvas, metallic/secondary accent, logo
  geometry) from their current site, brand guide, or published VI awards BEFORE generating Style
  Tiles. All 2–3 Style Tile directions MUST preserve the client's real brand colors while varying
  **layout, atmosphere, typography, and editorial mood** — never overwrite a known brand's palette
  with generic preset blues/greens.
- Industry and buyer: heavy industry, medical, SaaS, logistics, finance, architectural/spatial
  product brands — each implies different trust signals.
- 3 reference sites the client likes and 1 they dislike (ask why).
- Available imagery: real factory/product/project photos? See §6 for visual-first handling.

### 1.5 Cross-Industry Visual Reference Brief (P3.0 — Optional High-Craft Booster)
When the client wants a studio-grade visual ceiling or shares reference sites/templates (e.g., from
MadeOnWeb, Awwwards, or category leaders), do **not** jump straight to generic preset styling:
1. Propose or confirm 2–3 specific benchmark sites/screenshots with the user first.
2. Distill transferable craft into `.site-brief/visual-reference-brief.md` (using
   [templates/visual-reference-brief.template.md](../templates/visual-reference-brief.template.md)):
   Art Direction, Visual System ratios, Page/Module Architecture, Media Framing, and explicit
   **Transfer Boundaries** (what to adopt vs. reject).
3. **Strict Precedence**: Brand VI (§1) and `facts.json` always override reference sites.
   Visual Reference Brief supplies composition, typography scale, and materiality evidence only —
   never copy a reference site's brand colors, fake metrics, or stock photography.

## 2. Direction archetypes for B2B (pick 2–3 presets from `templates/designs/`, adapted to Brand VI)

Each archetype has a complete, opinionated preset in [templates/designs/](../templates/designs/)
with exact light/dark contrast pairs, typography rules, surface recipes, art direction, and **one
sample Home page rhythm (an example, not a contract)**. Read the 2–3 matching presets before
generating Style Tiles:

| Archetype & Preset | Feel | Fits | Type | Color |
|---|---|---|---|---|
| [engineering-precision.md](../templates/designs/engineering-precision.md) | grid, specs, data | manufacturing, components, industrial | grotesk / mono accents | neutral greys + one signal color |
| [calm-authority.md](../templates/designs/calm-authority.md) | generous whitespace, serif headlines | consulting, finance, legal, medical | serif display + sans body | deep navy/green + warm neutral |
| [modern-product.md](../templates/designs/modern-product.md) | bright surfaces, UI-like cards | SaaS, platforms, tech services | geometric sans | brand primary + soft tints |
| [global-trade.md](../templates/designs/global-trade.md) | route/compliance motifs, bilingual | export, logistics, OEM/ODM | humanist sans | maritime navy + signal amber |
| [dark-tech-platform.md](../templates/designs/dark-tech-platform.md) | dark-native, border-contrast depth | AI infra, devtools, cybersecurity | grotesk + mono | obsidian `#0d0f12` + single emerald signal |
| [editorial-research.md](../templates/designs/editorial-research.md) | warm paper, sans-into-serif prose | AI labs, biotech, think tanks, R&D | serif display + sans | ivory `#faf9f5` + oat pills + charcoal |
| [editorial-atelier.md](../templates/designs/editorial-atelier.md) | full-bleed visuals, warm stone, serif/gallery | furniture, cabinetry, architecture, hospitality, luxury OEM | serif/editorial sans | client Brand VI + warm stone + walnut + metallic hairlines |

### 2.1 Dynamic 3-Direction Assembly Rules (Industry-Matched, Never Hardcoded)

Do **not** default every client to the same 3 sample layouts (`engineering-precision` / `editorial-atelier` / `global-trade`), and do **not** hand the same trio to every client in one industry. The table below is a **candidate pool**, not a permanent assignment. Read [03c-design-variation.md](03c-design-variation.md) and write `.site-brief/design-genome.json` before assembling tiles.

1. **Match the client's industry & buyer profile first** (pick 3 complementary presets; never keep off-industry motifs like maritime shipping routes for a SaaS company or CNC cross-sections for a law firm). Rotate within the pool using `seed = hash(domain + goal + YYYY-MM)`; if the sub-segment is ambiguous, swap in one adjacent pool. Reject a trio already used for this industry in the last two projects (`design-history/*.json`):

| Client Industry / Category | Direction A · Category Anchor (行业基准) | Direction B · Brand Elevation (品牌溢价) | Direction C · Contrast / Challenger (差异化破局) |
|---|---|---|---|
| Manufacturing / Hardware / Industrial | `engineering-precision` | `editorial-atelier` (flagship craft) | `global-trade` (if export) *or* `dark-tech-platform` (if smart/automated) |
| New energy / storage / EV charging / grid equipment | `engineering-precision` | `editorial-atelier` (material & installation craft) | `dark-tech-platform` (EMS / telemetry / dispatch software) |
| SaaS / Enterprise Software / Tech Services | `modern-product` | `editorial-research` (thought leadership) | `dark-tech-platform` (technical/developer authority) |
| AI Infra / DevTools / Cybersecurity / Deep Tech | `dark-tech-platform` | `editorial-research` (lab / paper authority) | `modern-product` (bright product-led clarity) |
| Consulting / Finance / Legal / Healthcare / R&D | `calm-authority` | `editorial-research` (insight-led) | `modern-product` (modern digital clarity) |
| Export / Logistics / Supply Chain / OEM-ODM | `global-trade` | `engineering-precision` (factory/spec proof) | `calm-authority` (enterprise reliability) |
| Architecture / Furniture / Lighting / Spatial / Hospitality | `editorial-atelier` | `calm-authority` (understated monograph) | `engineering-precision` (architectural spec & detailing) |

2. **Same Brand VI, three strategic axes**: All 3 directions MUST carry the client's real Brand VI colors (§1) and real P2 copy, while separating cleanly across **surface polarity** (light vs. dark-native vs. warm paper), **typography role** (grotesk/mono vs. editorial serif), and **proof rhythm** (spec/data-led vs. visual/gallery-led vs. editorial narrative-led). Additionally, each pair of directions must differ on at least **three structural axes** from `03c §2` (hero type, rhythm/order, grid, surface sequence, proof device, media treatment, nav) — a palette swap is not a direction. Each direction must have a distinct, client-relevant name on the toolbar tab (not generic boilerplate).

A preset's sample section order is **one worked example**, not the order for this client. Derive each direction's rhythm independently from its genome and reorder the tile blocks accordingly; `check_design_variation.mjs` blocks any tile whose composition sequence matches a shipped showcase (N2).

For a design-acceptance run (not a real client site), deliberately pick one **light**, one **warm paper**, and one **dark-native** direction: the three surfaces are the fastest proof that the output is not one layout re-skinned. Better still, pick **three different design families** (§3.3): editorial/frameless, soft-product/floating, technical/industrial. Keep the same copy and the same fact set across all three so the client compares art direction, not content.

## 3. Constraints (hard red lines vs. open style choices)

Separate **engineering red lines** (never negotiable) from **style decisions** (must be deliberate
and different per direction). Do not turn a preferred aesthetic into a universal law.

### 3.1 Hard red lines (every direction)
- Contrast: body text ≥ 4.5:1, large text/UI ≥ 3:1; verify light-on-dark pairs separately.
- Responsive: no horizontal overflow, no clipped text, no overlapping UI at 390px; tables scroll
  or restack; touch targets ≥ 44px.
- Body size ≥ 16px; line-height 1.6–1.8 for CJK, 1.5–1.65 for Latin; measure 60–75ch.
- Spacing on a 4px/8px scale; section padding ≥ 64px desktop, ≥ 40px mobile.
- Max one accent color for CTAs; CTA color is not reused as decoration.
- Every number/claim traces to `facts.json`; no invented data.
- Visual density floor: ≥ 3–5 real visual/media slots on Home; never more than 2 consecutive
  text/table-only sections.
- Tokens: all colors, type sizes, spacing, radii, and shadows come from `tokens.css`; no stray
  hex values or palette utilities in components.
- No generic AI tropes: purple-blue neon gradients, glassmorphism everywhere, floating 3D blobs,
  emoji icons, stock handshakes.
- **One coherent material language per direction.** Do not mix sharp 0px corners, 24px pills, and
  heavy shadows randomly. Pick a family and apply it consistently.

### 3.2 Open style choices (must be deliberate, not defaulted)
- **Geometry family:** `sharp/hairline` (0–2px), `soft/product` (12–24px), `editorial/frameless`
  (0px + generous whitespace), or `technical/dense` (0–2px + grids). Record it in the genome.
- **Navigation model:** transparent overlay, sticky split, floating pill, utility bar, left rail,
  minimal top. A 64px links-only bar is not the default.
- **Section numbering / eyebrow policy:** technical families may use `01 / SPEC`; editorial families
  often use none; product families may use pill badges. Never put `01 / KICKER` above every section.
- **Image badge policy:** `SHOT XX` tags belong to the placeholder stage only. Delivered editorial
  or product pages use museum placards, captions, or no badge at all.
- **Card model:** bordered cards, frameless plates, soft elevated cards, hairline rows, or tables.
  Do not make every module a rounded card.
- **Type families:** serif display, grotesk, condensed grotesk, humanist sans, mono accents.
  Max 2 families (+1 mono optional); CJK stack required; subset CJK webfonts if used.
- **Section compositions:** §5 is a vocabulary, not a fixed library. Invent a composition when the
  brand's interaction metaphor demands it; document it in `ui-architecture/<page>.md`.

### 3.3 Design families (pick one before generating a direction)

Do not generate every client from the same Swiss-hairline family. Pick a family that matches the
buyer's interaction metaphor, then adapt the client's Brand VI inside it:

| Family | Typical sectors | Geometry | Navigation | Proof device | Media | Avoid |
|---|---|---|---|---|---|---|
| **Editorial / Frameless** | architecture, furniture, hospitality, luxury OEM, design-led products | 0–2px, no borders, huge whitespace, asymmetric bleed | transparent overlay or minimal top | museum placard, project index, material swatch | full-bleed photos, frameless plates, serif captions | numbered engineering labels, glass cards, dense tables above the fold |
| **Soft Product / Floating** | SaaS, platforms, AI product, devtools, fintech apps | 12–24px, pill nav, layered soft shadows, gradient light | floating pill, sticky split, utility bar | live UI canvas, metric cards, interactive demo, bento | product screenshots, UI canvases, soft gradient fields | 1px hairline tables everywhere, mono eyebrows, industrial grids |
| **Technical / Industrial** | manufacturing, equipment, precision components, energy, logistics | 0–2px, sharp, grid/diagram, dense | utility bar, sticky glass, bilingual split | spec matrix, tolerance rail, technical drawing, data chart | drawings, macro photos, diagrams, dark HUD bands | serif editorial headlines, large pill cards, soft blobs |
| **Warm Institutional** | consulting, finance, legal, healthcare, research | 2–8px, calm surfaces, restrained shadows | minimal top, sticky split | credentials dossier, case outcome, certification wall | documentary photography, report covers, data figures | neon gradients, playful pills, dense neon dashboards |

A direction may blend an adjacent family for its C/B challenger, but the **primary family must be
named in `design-genome.json`** and the direction must not silently fall back to the same hairline
template. The three A/B/C directions should normally come from **three different families**, not
three palettes of one family.

## 4. Design system depth (required in every direction)

A palette plus a font stack produces a *clean* site, not a *premium* one. Each direction must
also define, in its style tile and then in `tokens.css`:

1. **Light and dark surfaces.** Define the surface ladder (`surface` / `surface-alt` /
   `surface-dark` / `surface-dark-alt`) and the contrast pairs. A direction may be light-first,
   dark-first, or warm-paper-first; record the deliberate choice.
2. **Fluid type scale.** Use clamp-based `--text-display` … `--text-eyebrow` tokens; do not
   hand-pick font sizes per component. The scale ratio is a family choice (editorial 3.5–5×,
   product 2.5–3.5×, technical 3–4.5×).
3. **Tracking and leading per level.** `--tracking-tight` on display/h1, `--tracking-snug` on
   h2/h3, `--leading-body` for body copy. Display tracking differs by family: editorial serif
   `-0.015em`, condensed grotesk `-0.04em`, technical mono `+0.02em`.
4. **Tabular numerals.** All metrics, spec tables, and prices use `font-variant-numeric: tabular-nums`.
5. **Label policy (not universal eyebrow spam).** Define how sections are introduced for this
   family: editorial may use none or a sentence-case kicker; product may use pill badges;
   technical may use mono `01 / SPEC` on some sections. Never put a mono eyebrow above every
   heading. If numbering is used, it must be meaningful (steps, specs, archive), not decoration.
6. **Icon system.** Pick ONE icon set (Lucide, Tabler, or the client's own SVG set) and stick to
   it. Stroke width follows the family (1.5px for soft/product, 1.25–1.5px for editorial,
   1.5–2px for technical). Never mix sets, never use emoji, never use raster icons.
7. **Material & elevation language.** Choose ONE:
   - `hairline` — 1px rules, flat surfaces, almost no shadow;
   - `soft` — 12–24px radius, layered shadows, subtle gradient light;
   - `technical` — 0–2px radius, grid lines, dark HUD panels, mono metadata;
   - `frameless` — 0px radius, no borders, whitespace and image crops do the hierarchy.
   Define the matching radius scale, shadow tokens, border contrast, and hover behavior. Do not
   apply a 6px cap to a soft product direction, and do not apply 24px pills to an industrial one.

## 5. Section layout vocabulary (patterns, not a shared component library)

AI-written sites fail visually because every section is "centered heading + 3 equal cards".
The table below is a vocabulary of **composition patterns**, not a required import list. The
backticked component name is one possible implementation; you may invent a new section when the
brand's metaphor demands it. Record the actual composition in `data-composition` and in
`ui-architecture/<page>.md`.

Do not place two sections with the same composition back to back.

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
| 9 | Index-first masthead (type-only opening + numbered archive) — `HeroIndex` | Design-led brands, project archives, "no hero photo" |
| 10 | Pinned scroll story (sticky visual + 3–5 scrolling captions) — `PinnedStory` | Process, material transformation, case narrative |
| 11 | Horizontal rail / filmstrip (scroll-snap, 3–5 plates) — `HorizontalRail` | Product family, lookbook, field evidence |
| 12 | Split-screen paired narrative (two columns pinned side by side) — `SplitCompare` | Before/after, problem/solution, two buyer types |
| 13 | Map / route / coverage canvas (SVG geography + nodes) | Export, logistics, service coverage, global delivery |
| 14 | Comparison slider (draggable before/after or spec A/B) — `SplitCompare` variant | Material, finish, performance claims |
| 15 | Dashboard / live panel (tabular data + small chart) — `DashboardPanel` | Telemetry, monitoring, operations, SaaS proof |

Rules:
- Home page must use at least 4 different compositions; a product page at least 3.
- **Never** two consecutive sections with the same composition.
- Every page must include at least one proof/data treatment appropriate to its family: hairline
  metrics, spec matrix, data chart, credentials wall, material swatch, or live UI panel.
- Surface polarity is a family choice. Do not force a dark section into a light editorial page
  unless the genome says so; do not make a product page 100% dark by default.
- Cards are a tool, not a default: at most one card grid per page. Soft/product directions may use
  one bento; editorial directions prefer frameless plates; technical directions prefer tables and
  hairline rows.
- Section numbering (`01 / SPEC`) and `SHOT XX` image badges are **family-specific**, not universal.
  Editorial and product directions usually omit them; technical directions may use them where they
  encode real sequence or spec data.
- Compositions 9–15 exist specifically to break the "hero + proof + 3 cards + CTA" default. Use at
  least one non-linear composition (pinned scroll, horizontal rail, map, slider, or dashboard) on
  every Home page unless the genome records a deliberate reason not to.

## 6. Imagery plan: harvest the legacy site before falling back

Most B2B clients already have real photography on their current site, CMS, WeChat, or a press kit —
they just have not handed it over. **Audit those sources before declaring "no photos"**:

1. Crawl the old site's `/images`, `/uploads`, `wp-content/uploads`, CDN paths, OG images and news
   articles; download the originals, not the thumbnails. The skill ships the harvester:
   ```bash
   node <skill>/scripts/fetch_site_media.mjs --url https://client.example \
     --pages /,/products/,/about/,/news/ --out public/images \
     --assets .site-brief/assets.json --min-width 800 --min-bytes 25000 --max 24
   ```
   It skips logos/icons/thumbnails, reads `srcset` so it gets the original rather than the thumbnail,
   drafts `assets.json`, and writes `.site-brief/legacy-media-contact-sheet.html` for visual review.
   Every candidate stays `pending` until a human confirms rights and alt text. Use `templates/media-plan.template.md` to record sources,
   slot mapping and media debt.
2. Build a contact sheet, dedupe, and tag each usable frame (facility / process / product / team /
   certificate). Record `source`, `license`, `consent`, dimensions and alt in `.site-brief/assets.json`.
3. Use the real frames where trust matters first: hero, capability cards, process, quality.
   Manufacturing, export and spatial brands need at least one real facility/process photo on the
   home page and one on each proof page; a schematic-only manufacturing site is a delivery blocker.
4. Optimize: WebP/AVIF, hero ≈1600–2000px, cards ≈800–1200px, target ≤200KB, explicit width/height,
   `loading="lazy"` below the fold and `fetchpriority="high"` for the LCP hero. Localize alt text.
5. If no usable photography exists after this audit, write a **media debt** line (what is missing,
   who owns it, target date) and only then use the fallbacks below.
6. **Brand assets are not optional.** Pull the client's real header/footer logo, favicon, OG image
   and brand cover from the old site or brand manual. Produce transparent light/dark logo variants,
   a 64px favicon and a 1200×630 OG card. Replace the starter `public/logo.*`, `favicon.*` and
   `og-image.*`; update the JSON-LD `logo`. A text wordmark is a fallback, not a substitute for an
   existing official logo.

Do **not** fill a real gap with stock photos or invented facility renders. Fallbacks, in order:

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
- **SVG scene as a full-bleed band**: when there is no photography, a fully rendered 21:9 SVG scene
  (site at dusk, product in a space) may fill `ImageBand` instead of a grey placeholder. Treat it like
  a photo: dark scrim on the text side, metrics on a readable panel/scrim appropriate to the family,
  a “concept illustration” credit in the style tile, and an alt string beginning “概念示意 illustration”.
  A flat gradient or empty box does not count as a visual slot.
- **`SHOT XX` tags are a style-tile/placeholder device, not delivered chrome.** In the P3 comparison
  viewer they help the client see what to shoot. Before P4 delivery, remove them and use the family's
  caption language (museum placard, product caption, technical figure note) or no badge at all.
- Record the chosen strategy per page in `visual-direction.md` (Gate 3 checklist).

## 6b. Image-led composition patterns (when usable photography or video exists)

B2B buyers scan imagery before they read copy. A text-only hero is a warning sign: if the client can
supply factory, product, project, installation, or site photos (even mediocre ones), **do not ship a
hero made only of headline + paragraph + button**. Plan **3–5 photographic moments** across the home
page: one image-led hero, one image + argument split, and one full-bleed image band at minimum.

| Pattern | Component | Best for | Rules |
|---|---|---|---|
| Full-bleed **carousel** | `HeroCarousel.astro` | spatial / furniture / project brands with 2–4 flagship images | 2–4 slides max; 6–7s interval; pause on hover/focus; no autoplay under `prefers-reduced-motion`; keep **one** stable H1 (captions change, headline does not) |
| Immersive **video hero** | `HeroVideo.astro` | manufacturing, process, scale, factory-floor proof | muted loop 6–15s, ≤5 MB, mandatory poster, visible pause control, no audio, never a stock handshake or model pretending to be staff |
| **Bottom-anchored image** + overlay | `HeroImageOverlay.astro` | export / logistics / single flagship product | copy anchored to the bottom edge, proof panel bottom-right, route/coverage chip; one image (no carousel), scrim must keep body text ≥4.5:1 on the actual photo |
| **Image split 7/5** | `ImageSplit.astro` | capability, quality, service, case narrative | one photo + one argument + optional hairline stats; alternate `reverse`; never place two splits back to back |
| **Full-bleed image band** | `ImageBand.astro` | mid-page proof, closing statement | 60–80svh; short statement + 3 metrics; put metrics on a dark glass panel so they survive bright windows/containers; don't repeat the hero composition |

Rules that apply to every image-led section:
- At least **three** image-led sections on the home page when assets exist (hero + split + band).
- Hero image `loading="eager" fetchpriority="high"`; below-fold images lazy; explicit `width`/`height`.
- Real `alt` text; register every file in `.site-brief/assets.json` with licence + consent. Placeholder
  stock imagery is for demos only — never ship it as the client's facility, product, or people.
- Photographic bands need their own contrast check: translucent dark panels or a stronger scrim, not
  a global `color: white` assumption.
- Compress: hero ≤200–300 KB (WebP/AVIF), gallery ≤120 KB, video ≤5 MB with `+faststart`.

> If the client has **no** usable photography, stay with §6 (SVG schematics, data graphics, ArtPlate)
> — do not fill the gap with stock photos. If they have **any** usable photography, an image-led
> hero is the default, not an enhancement.

## 6c. Mandatory Visual-Slot Quota (Anti-Dryness Rule / 反干巴视觉位硬指标)

A B2B site or Style Tile with only 1 small diagram and 4 text/table bands reads as dry and unfinished,
regardless of typography. Apply this visual density floor across **every** industry (including SaaS,
AI, consulting, finance, and industrial — not only architecture or furniture):

- **Home page minimum**: **3–5 dedicated visual/media slots** distributed across the vertical arc
  (aim for ~35–45% visual area). **Never** stack more than **2 text/table-only sections** in a row
  without inserting a visual/media anchor.
- **Style Tile minimum (`index.html`)**: every direction (`A / B / C`) MUST render **at least 3
  distinct visual/media slots** so the client evaluates real image-to-text balance:
  1. **Hero visual anchor** (full-bleed photo, rich product UI canvas, or editorial visual plate).
  2. **Mid-page visual split or 2–3 up visual showcase** (a real photo / product screen / case
     visual + concise 1-line placard). The composition and class names are the direction's own.
  3. **A full-bleed visual band or equivalent atmospheric plate** (21:9 or wide, with a readable
     scrim/panel and an overlay statement/metric) to break text cadence before the closing CTA.
     A product direction may instead use a full-width UI canvas or a gradient product field.
- **Industry-appropriate visual subjects** (never leave SaaS/consulting dry just because there is no
  factory floor):
  - *SaaS / AI / Dark Tech*: high-resolution product UI canvases, live workflow/telemetry screens,
    tonally unified operations/environment photography, full-bleed architecture showcases.
  - *Consulting / Finance / Research / Legal*: architectural & documentary workspace photography,
    monograph/report cover plates, crisp publication data figures.
  - *Manufacturing / Export / Spatial*: facility/macro photography, port/logistics scenes, spatial
    installations.
- **Placeholder discipline before client shoots**: In Gate 3 Style Tiles (when client photos are not
  yet supplied), still reserve and render full-ratio media frames (`16:10`, `4:3`, `21:9`) with
  cohesive brand-palette visual compositions, UI canvases, or clearly labeled demo photography —
  stamped with a subtle `SHOT XX · <Subject> (<Ratio>)` spec tag so the client sees exactly what
  photography or screenshots to provide.
- **Licensed stand-ins, provenance & real brand icons**:
  - When the client has no usable photography yet, licensed open-collection stand-ins (Wikimedia
    Commons / Unsplash / Pexels) may be used **strictly** for trade context and material atmosphere
    — **never** pass off library frames as the client's own factory, office, staff, or proprietary
    product.
  - Record every stand-in in `.site-brief/assets.json` (`isRealClientAsset: false`, `license`,
    `credit`) and render one subtle, expandable footer credit line listing attributions for any
    CC/open-licensed stand-ins actually used on the site.
  - Never hand-draw look-alike SVG versions of known third-party brand logos (integrations,
    certifications, SDKs); resolve official SVG marks or use clean typographic wordmarks.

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
- Start from [templates/style-tile.template.html](../templates/style-tile.template.html). It is a
  **pure comparison shell**: tabs, isolated `<iframe srcdoc>` panes, side-by-side, desktop/mobile
  scaling, real-height measurement, and live WCAG contrast annotation. It deliberately ships **no
  shared page CSS, no shared fonts, no nav/proof/grid/card/section classes**. Do not reintroduce a
  `#tile-base` component kit.
- **Each direction owns its bones.** Write `<template id="tpl-a/b/c">` as a complete independent
  page fragment: its own `<style>` (tokens, fonts, reset, nav, hero, sections, footer, mobile rules)
  and its own markup. The three directions must differ on **design family + navigation model +
  geometry/radius language + hero composition + proof device + footer model**. Palette swaps are
  not directions.
- **Contrast contract (the only shared hook):** include at least one
  `.swatch[data-swatch][data-fg="#hex"][data-bg="#hex"] > .ratio` block per direction so the shell
  can compute real WCAG ratios. It is a measurement hook, not a layout class.
- Render each direction inside an isolated `<iframe srcdoc="...">` so CSS resets, fonts, and
  `@media` breakpoints never leak across directions.
- Top toolbar with: (a) tab buttons for each direction, (b) **Side-by-Side** toggle, and
  (c) **Desktop 1440 / Mobile 390** toggle.
- **Visual-First, Anti-Dryness Rule (all families)**: each direction must contain **≥3 visual/media
  slots** (hero visual or product canvas; mid-page visual split/showcase; full-bleed band or
  equivalent atmospheric plate). No more than 2 text/table-only sections in a row.
- **Real-height measurement**: after each iframe loads, measure `documentElement.scrollHeight` and
  size the frame to the tallest visible pane. A fixed 1500px board clips real pages.
- **Direction-owned mobile rules**: each direction must contain its own `@media (max-width: 760px)`
  stack. Do not rely on a shared mobile reset. If a desktop override is not inside a media query,
  it will break 390px.
- **Fonts**: each direction self-hosts or system-stacks its own fonts. The shell makes zero external
  requests. Do not link a font CDN and do not force every direction onto the same two faces.

**Each direction inside the viewer must contain:**
1. Name + one-line rationale tied to the buyer/trust gap from P2 and its `design_family`.
2. Palette swatches with hex + contrast ratios — both light and dark surfaces.
3. Type specimen: display/H1/H2/H3/body/label/caption in the real language of the site.
4. **At least 3 visual/media slots (§6c)** appropriate to the family (photo, product UI canvas,
   technical drawing, editorial plate, data figure).
5. One proof device with real verified facts and tabular numerals (metrics, spec matrix, cert wall,
   data chart, material swatch, or live panel).
6. One primary/secondary action pair with hover/focus states plus one structured content module
   (bento, frameless plate, editorial split, spec table, UI canvas) matching the family.
7. **Two adjacent sections using two different compositions** (proves the rhythm works).
8. One motion sample from the motion budget (see 04-motion.md).
9. **Buildable proof, not component parity**: every structural idea must be implementable in Astro
   within the frozen tokens. If it needs a new section component, that is allowed — write it and
   record it in `ui-architecture/<page>.md`. Do **not** flatten the design back to the existing
   `templates/astro/src/sections/*` just to satisfy a 1:1 mapping. A tile that looks better than the
   build is still a failed tile, but the fix is to build the new section, not to shrink the design.

### 8.5 Designer Self-Critique Round (Mandatory Before Gate 3)
Treat AI's first Style-Tile / Design Board generation as a **candidate draft**, not final.
Before presenting Gate 3 to the user, run one focused designer-perspective self-critique pass and
auto-fix obvious craft defects (contrast failures on light/dark pairs, flat H1/body hierarchy,
boxy cards where frameless plates fit better, repeated eyebrow labels, weak section rhythm).
Keep this pass strictly on design-language defects (not production QA), and leave subjective
direction choices to the user.

Then run the anti-clone gate (`03c §6`). If a tile is flagged N1/N2, do **not** tweak colours —
change its hero type, rhythm order, proof device, or media treatment and re-run. If flagged N3/N4,
delete the borrowed sentences and rewrite from `facts.json`.

**Auto-open in browser before stopping at Gate 3 (mandatory):**
When 2–3 directions are ready for selection, immediately open `.site-brief/style-tiles/index.html`
in the user's browser so they can inspect and choose without hunting for files:
- Each direction embeds or system-stacks its own fonts; the viewer makes zero external requests.
  Never link a font CDN.
- Prefer an available browser MCP tool (`chrome-devtools` `new_page` with `file://<abs-path>`),
  which works reliably even inside sandboxed shells.
- Otherwise run the OS default browser command (`open .site-brief/style-tiles/index.html` on macOS,
  `xdg-open` on Linux, `start` on Windows).
- Always also display the exact local file path in the Gate 3 message as a fallback.
- Optionally also run `node <skill>/scripts/screenshot_tile.mjs .site-brief/style-tiles/direction-*.html`
  if headless Playwright screenshots are needed for async review.

## 9. Freeze design contract & tokens (after Gate 3)
1. Copy the chosen `templates/designs/<archetype>.md` preset to `.site-brief/DESIGN.md` (marked as
   **Active Baseline** — controllable evolution only when a systemic issue recurs across ≥ 2
   modules; never mutate global tokens for a single-page exception) and record client-specific
   Brand VI, Motion Foundation (`04-motion.md §0`), and imagery adjustments.
2. Copy [templates/tokens.template.css](../templates/tokens.template.css) to `.site-brief/tokens.css`
   and fill both the `@theme` block (colors, fonts, type scale, radius, shadows, layout) and `:root`
   block (motion tokens). Set `--font-display` / `--font-serif` to the shipped faces only. In the
   build, `src/styles/global.css` imports or embeds these blocks; no hard-coded hex values or
   unapproved Tailwind palette utilities (`bg-blue-*`, etc.) in components.

The token names in `tokens.template.css` and `templates/astro/src/styles/global.css` are
identical by design — replacing the blocks must not orphan any utility class.

### 9.5 Page UI Architecture & Motion Intent (P3.5 — Bridge Before P4 Code)
Do **not** jump straight from frozen tokens into writing Astro markup. Before starting P4, create
`.site-brief/ui-architecture/<page>.md` (using
[templates/ui-architecture.template.md](../templates/ui-architecture.template.md)) for Home and
each flagship landing/product page:
- **No HTML/CSS/JS** in this file — focus purely on the **whole-page visual throughline**, section
  order, composition diversity (`§5`), surface polarity alternation, concrete visual anchor per
  section (real `assets.json` photo, SVG schematic, or semantic table), UI-ready copy slot, and
  per-section **Motion Intent** (`04-motion.md §0`).
- Verify the 5-point rhythm & redline pre-flight check before entering P4 so the coder executes an
  art-directed blueprint instead of stacking generic components.

## 10. Gate 3 checklist (present to user, then stop)
- [ ] `.site-brief/design-genome.json` written; ≥5 axes deviate from the preset's own example
- [ ] Each direction names a **design family** (editorial / soft product / technical / warm institutional) and a geometry language
- [ ] Single-file interactive comparison viewer `.site-brief/style-tiles/index.html` generated and **auto-opened in browser** (with exact path shown as fallback)
- [ ] No shared page CSS or `#tile-base`; each direction owns its nav, grid, radii, type, hero, proof device, and footer
- [ ] The three directions differ on ≥3 **structural** axes (family, hero, rhythm, grid, geometry, surface sequence, proof device, media, nav, footer), not only colour/type
- [ ] `check_design_variation.mjs` passes for all three tiles (0 N1–N7 blockers) and no banned demo sentence remains
- [ ] Contrast table per direction, covering light **and** dark surface pairs
- [ ] Section compositions chosen from §5 or deliberately invented, with the Home page sequence listed
- [ ] Icon set chosen and named; its stroke weight matches the family
- [ ] Motion budget (04-motion.md) proposed for each direction
- [ ] Imagery plan per page: which of the §6 strategies, what must be shot/provided
- [ ] CJK font decision: system stack, or subset face + measured payload
