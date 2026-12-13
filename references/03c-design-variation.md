# P3d · Design Variation (Anti-Template Contract)

Goal: two clients in the same industry must not receive the same page with different colours.
This file is a **hard gate**, not advice. Read it together with
[03-visual-direction.md](03-visual-direction.md) and [03b-aesthetic-craft.md](03b-aesthetic-craft.md).

## 0. Why sites converge (the failure mode this prevents)

AI-generated sites converge because the workflow accidentally hands the model a **finished page**
and asks it to "adapt" it. The page order, section count, section recipes, copy cadence, and even
the demo sentences survive. The result is a reskin, not a design.

The three concrete leaks in this skill were:

1. `templates/pages/home-*.astro` are complete pages in a fixed section order. Agents copied the
   imports and JSX order wholesale.
2. `templates/designs/*.md` described a fixed "Home page section rhythm". Every project using the
   same preset inherited the same six-band sequence.
3. The industry matrix always assigned the same three presets to the same industry, and the build
   rule only required "change three things: colour, font, visual anchor" — all cosmetic.

**New rule: presets are grammars, page recipes are one worked example, and neither is a layout
contract.** The layout contract is the project's `design-genome.json`, derived per project.

## 1. Never start from finished markup

Do **not** copy the markup, class list, or section order of:

- `docs/showcase/*.html` (these are capability demos, not templates)
- `demo-preview/index.html` (a verification artifact)
- any previous client project
- a `templates/pages/*.astro` recipe's section order

You may reuse the **section components** (`templates/astro/src/sections/*`) and the **token
contract**. You may not reuse a page skeleton. If a candidate page's markup skeleton is a near-match
to any of the above, the build is rejected by `scripts/check_design_variation.mjs`.

## 2. Write `.site-brief/design-genome.json` before any tile or page

Run the seeded engine first — do not hand-pick from the preset:

```bash
node <skill>/scripts/generate_design_genome.mjs \
  --domain <client-domain> --industry <industry> --goal <goal> \
  --history .site-brief/../design-history \
  --out .site-brief/design-genome.json
```

It rotates presets and all 18 axes from the pools below, guarantees ≥5 deviations from the preset
example and ≥3 from same-industry history, and forces the three directions apart. You may adjust a
value only with a recorded rationale. Then record the final value per axis:

| # | Axis | Pool (pick one, do not default to the first) |
|---|---|---|
| 1 | **Page model** (narrative arc) | `monograph`, `spec-dossier`, `problem-to-proof`, `product-led`, `case-index`, `field-notes`, `dispatch-log`, `atelier-process`, `comparison-led` |
| 2 | **Hero composition** | `asymmetric-split-7-5`, `full-bleed-image`, `bottom-anchored-overlay`, `editorial-type-only`, `product-ui-canvas`, `diagram-led`, `video-loop`, `carousel`, `index-led` (no hero image; a typographic masthead) |
| 3 | **Rhythm** | An ordered array of 5–8 composition IDs. Build it from the section inventory; never copy the preset's example order. |
| 4 | **Grid system** | `12-col-asymmetric`, `16-col-modular`, `baseline-editorial`, `full-bleed-stack`, `bento-modular`, `two-rail`, `offset-marginalia` |
| 5 | **Type pairing** | `grotesk+inter`, `editorial-serif+inter`, `serif+mono`, `condensed-grotesk+inter`, `humanist+mono`; record the display/body scale ratio (3.2–4.8) |
| 6 | **Surface polarity sequence** | e.g. `dark→light→alt→dark→light`, `light→warm→dark→light`, `dark→dark-alt→light→alt`; at least one dark section |
| 7 | **Proof device** | `hairline-metrics`, `spec-table`, `cert-wall`, `timeline`, `quote-led`, `data-chart`, `before-after`, `process-diagram`, `material-swatch`, `pipeline-matrix`, `voyage-log`, `instrument-gauges`, `inline-numbers`, `scrapbook-cards` |
| 8 | **Media treatment** | `full-bleed`, `frameless-placard`, `duotone`, `plate-grid`, `ui-canvas`, `diagram`, `mixed` |
| 9 | **Navigation model** | `overlay-transparent`, `sticky-split`, `left-rail`, `minimal-top`, `utility-bar`, `mega-menu`, `black-bar`, `thin-sticky-bar`, `document-bar`, `three-column-bar`, `centered-masthead` |
| 10 | **Signature detail** | One domain-authentic moment (interactive spec selector, exploded SVG, route map, material sample rack, live telemetry panel, archive index). Must be specific to this client. |
| 11 | **Copy voice** | `engineer-precise`, `editorial-restrained`, `founder-letter`, `field-report`, `spec-sheet`, `buyer-guide` |
| 12 | **Density curve** | Where the quiet breathers sit, e.g. `quiet-open→dense-proof→quiet-visual→dense-spec→quiet-close` |
| 13 | **Footer model** | `masthead+columns`, `statement+contact`, `index+legal`, `minimal`, `watermark`, `ticket-stub`, `mission-patch`, `colophon`, `giant-wordmark`; grand means ≥320px desktop, never a 34px legal strip |
| 14 | **Design family** | `editorial-frameless`, `soft-product`, `technical-industrial`, `warm-institutional`, `editorial-maximalist`, `technical-brutalist`, `technical-spaceage`, `swiss-index`, `scientific-dossier`, `documentary-journal` |
| 15 | **Geometry / radius** | `sharp-0-2`, `soft-12-24`, `warm-2-8`, `frameless-0`, `technical-0-2` |
| 16 | **Label policy** | `none`, `sentence-kicker`, `mono-spec`, `pill-badge`, `mono-tape`, `mono-figures`, `mono-index`; no `01 / KICKER` on every section |
| 17 | **Image badge policy** | `none`, `museum-placard`, `figure-note`, `placeholder-only` (SHOT tags never ship) |
| 18 | **Card model** | `frameless-plate`, `hairline-row`, `soft-bento`, `table`, `mixed` |

Minimum genome quality:

- **≥ 5 axes must deviate from the preset's own example page.** Colour/font alone do not count.
- **≥ 3 axes must deviate from every prior project in the same industry** (see §5).
- The three A/B/C directions must differ on at least **three** of axes 2, 3, 4, 6, 7, 8, 9 — not
  just palette and type.
- **A/B/C should come from three different design families** (editorial / soft product / technical /
  warm institutional / maximalist / space-age / Swiss index / dossier / documentary). Three palettes
  of one family is one direction, not three.
- **A preset is a bias, not a lock.** It may supply at most half of the visual signature. Even under
  `editorial-atelier`, the genome can choose a grotesk display, a 16-column modular grid, a
  light-first surface sequence, a spec-table proof device, and a top utility nav. If all three
  directions share the same type pairing, surface ratio, and corner language, they are one
  direction with three palettes.

## 3. Derive the rhythm, do not inherit it

Build the Home page rhythm as a constraint-satisfaction exercise:

1. Pick the page model and the buyer's decision sequence (what must be proven, in what order).
2. Choose 5–8 composition IDs from the section inventory
   (`hero-*`, `hero-index`, `proof-band`, `process-rail`, `bento`, `spec-table`, `gallery-stagger`,
   `horizontal-rail`, `pinned-story`, `split-compare`, `dashboard-panel`, `editorial-split`,
   `image-split`, `image-band`, `project-index`, `trust-wall`, `dark-statement`, `cta-close`,
   `masthead-hero`, `collage-gallery`, `pipeline-matrix`, `voyage-log`, `departures-board`,
   `instrument-gauges`, `figure-full`, `references`).
3. Apply constraints:
   - no two consecutive sections share a composition;
   - at least 3 distinct compositions;
   - no more than 2 consecutive text/table-only sections;
   - exactly one dark statement / full-bleed visual band at the emotional midpoint;
   - the proof device sits where the buyer's scepticism peaks, not automatically at position 2.
4. Write the resulting array into `design-genome.json` **before** writing markup. This rhythm is the
   **Home** contract; each secondary page gets its own exact map in `ui-architecture/<page>.md` and is
   checked by `check_page_architecture.mjs`.
5. In P4, render sections in that order. Do not reorder back to the recipe's order "because it
   flows better".

## 4. Copy is content, not decoration

Demo sentences are the strongest template tell because they survive every reskin. Rules:

- Every visible claim must trace to `facts.json` (verified / client_confirmed), client copy, or a
  neutral UI label. No "borrowed" sentences from presets, showcases, or previous projects.
- The preset and showcase copy is **sample data**, not a copy bank. Sentences such as
  "1:1 真实样块，寄到设计桌面", "48 小时内顺丰寄出", "Westlake Residence", "Detail Study 07",
  "没有多余线条" are banned in delivered sites.
- Replace all `DEMO_COPY` markers. Run the banned-phrase check before Gate 3 and before Gate 4.
- Keep the same fact set across the three directions so the client compares art direction, not
  content.

## 5. Rotate the industry matrix (no fixed trio)

The matrix in [03-visual-direction.md §2.1](03-visual-direction.md) is a **candidate pool**, not a
permanent assignment. For each new project:

1. Compute `seed = hash(company domain + primary goal + YYYY-MM)`.
2. Use the seed to rotate within the industry's candidate pool (and, when the sub-segment is
   ambiguous, swap in one adjacent pool). Do not always take the first row's A/B/C.
3. Reject any trio whose three presets were used for the same industry in the last two projects
   (read `design-history/*.json`).
4. Keep A/B/C separated on **surface polarity**, **type role**, and **proof rhythm**, not only
   colour.
5. If two consecutive projects use the same preset, the second must invert its surface polarity
   (light-first vs dark-first) and change its type pairing or grid. Same preset does not mean same
   visual signature.

After Gate 3, persist the chosen fingerprint so the next project can compare against it:

```bash
mkdir -p design-history
cp .site-brief/design-genome.json design-history/<domain>.json
```

You may also write markup fingerprints with `--write-history` when you want N1/N3 comparisons,
not just rhythm/axis comparison.

```bash
node <skill>/scripts/check_design_variation.mjs \
  --candidate .site-brief/style-tiles/index.html \
  --against <skill>/docs/showcase \
  --write-history .site-brief/../design-history \
  --stage tile --out .site-brief/design-review
```

`design-history/*.json` may hold either a full fingerprint (written by `--write-history`) or a
`design-genome.json`; the checker uses the `axes.rhythm.value` array when only a genome is present.

**Worked example — two furniture clients must not look alike:**

| Axis | Client A (premium whole-house joinery) | Client B (younger DTC cabinetry) |
|---|---|---|
| Design family | `editorial-frameless` | `soft-product` |
| Geometry | `frameless-0` | `soft-12-24` |
| Label policy | `none` | `pill-badge` |
| Card model | `frameless-plate` | `soft-bento` |
| Page model | `atelier-process` | `case-index` |
| Hero | `bottom-anchored-overlay` | `index-led` (type masthead, no hero photo) |
| Rhythm | `hero-image-overlay → material-swatch → process-rail → gallery-stagger → spec-table → project-index → cta-close` | `hero-index → proof-band → image-split → comparison-slider → gallery-stagger → project-index → dark-statement → cta-close` |
| Grid | `12-col-asymmetric` | `16-col-modular` |
| Type | `editorial-serif+inter` | `grotesk+inter` |
| Surfaces | `dark→light→alt→dark` | `light→alt→dark→light` |
| Proof device | `material-swatch` | `before-after` |
| Media | `frameless-placard` | `plate-grid` |
| Nav | `left-rail` | `minimal-top` |
| Footer | `statement+contact` | `masthead+columns` |

Both are valid `editorial-atelier`-adjacent directions, yet they share almost no structural axis.
That is the target.

## 6. Automated anti-clone gate

Run before showing tiles (Gate 3) and again after the build (P4.5):

```bash
node <skill>/scripts/check_design_variation.mjs \
  --candidate .site-brief/style-tiles/index.html \
  --against <skill>/docs/showcase,<skill>/demo-preview \
  --history .site-brief/../design-history \
  --stage tile \
  --out .site-brief/design-review
```

The viewer file is split automatically into `#tpl-a`, `#tpl-b`, `#tpl-c` and each direction is
compared against the references **and against its siblings** (N7). You can also pass a directory of
`direction-*.html` files.

For a built site:

```bash
node <skill>/scripts/check_design_variation.mjs \
  --url http://localhost:4321 --pages / \
  --against <skill>/docs/showcase,<skill>/demo-preview \
  --history .site-brief/../design-history \
  --genome .site-brief/design-genome.json \
  --stage site \
  --out .site-brief/design-review
```

The checker extracts a structural fingerprint (composition sequence, tag/class skeleton, visible
copy n-grams) and fails on:

| ID | Check | Threshold |
|---|---|---|
| N1 | Markup skeleton similarity to a reference (order-weighted) | ≥ 0.90 = blocker; ≥ 0.82 = advisory |
| N2 | Identical composition sequence | LCS ratio ≥ 0.99 with ≥4 sections = blocker |
| N3 | Visible copy overlap with a reference | ≥ 0.12 = blocker; ≥ 0.06 = advisory |
| N4 | Banned demo phrases | Any = blocker in `site` stage, advisory in `tile` stage |
| N5 | Internal monotony | <3 distinct compositions, or consecutive duplicates, or <4 sections = blocker |
| N6 | Missing `data-composition` | >50% sections = advisory |
| N7 | Sibling directions A/B/C share a sequence or skeleton | LCS ≥99% or skeleton ≥90% = blocker |
| G1 | Built page follows the genome rhythm | <50% LCS = blocker; <75% = advisory |

A passing score does not mean the design is good. It means it is not a clone. Subjective direction
choice still belongs to the client at Gate 3.

## 7. Gate 3 additions

Present, alongside the existing checklist:

- [ ] `.site-brief/design-genome.json` written; ≥5 axes deviate from the preset example.
- [ ] The three directions differ on ≥3 structural axes (not only colour/type).
- [ ] `check_design_variation.mjs` passes for all three tiles (0 N-blockers).
- [ ] No banned demo sentence in any tile.
- [ ] Home rhythm is the genome's array, not the recipe's order.
