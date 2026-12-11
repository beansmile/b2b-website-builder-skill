# Aesthetic Upgrade — Verification

Date: 2026-12-11
Branch: `feat/aesthetic-upgrade`
Fixture: Astro 7 + Tailwind 4 scratch project (not committed)

## What was verified

- Five page recipes build successfully and replace all `DEMO_COPY` blocks.
- `check_aesthetics.mjs` scores 100/100 with 0 hard blockers on all five pages.
- axe-core reports 0 accessibility issues on the five pages.
- All self-hosted fonts load with zero failed requests.
- No horizontal overflow at 390px.
- P3 style-tile viewer makes zero external requests and computes contrast from swatches.
- `check_aesthetics.mjs --start` starts and stops the preview server cleanly.
- A deliberately bad fixture produces 6 hard blockers and exit code 1.

## Commands and results

```bash
# Build
cd <fixture> && npm run build
# → Complete! 5 page(s) built

# Aesthetic gate
node scripts/check_aesthetics.mjs \
  --url http://localhost:4322 \
  --out /tmp/final-review \
  --pages /,/atelier,/export,/product-detail,/about
# → Overall: 100/100 · hard blockers: 0
# → each page: score 100 · blockers 0 · advisories 0

# Browser verification (no Lighthouse, fixture-only link/geo blockers expected)
bash scripts/run_verification.sh \
  --url http://localhost:4322 \
  --out /tmp/a11y-final \
  --pages /,/atelier,/export,/product-detail,/about \
  --no-lighthouse
# → a11y issues: 0
# → report includes "Aesthetic review: 100/100, hard blockers: 0"

# Bad-fixture negative test
node scripts/check_aesthetics.mjs --url http://localhost:4322 --pages /bad
# → 6 hard blockers, exit code 1

# P3 viewer
# → console errors: none
# → external requests: none
# → contrast values computed: 15.79:1 AAA, 14.54:1 AAA, 8.79:1 AAA
```

## Page scores

| Page | Score | Blockers | Advisories | H1/body | Compositions | Eyebrows | Cards |
|---|---|---|---|---|---|---|---|
| `/` (industrial) | 100 | 0 | 0 | 7.42× | 8 | 3 | 0 |
| `/atelier` | 100 | 0 | 0 | 8.73× | 8 | 3 | 0 |
| `/export` | 100 | 0 | 0 | 4.80× | 7 | 3 | 0 |
| `/product-detail` | 100 | 0 | 0 | — | 8 | 3 | 0 |
| `/about` | 100 | 0 | 0 | — | 6 | 3 | 0 |

## Font loading

| Page | Inter | Inter Tight | Instrument Serif | JetBrains Mono | Failed requests |
|---|---|---|---|---|---|
| `/` | ✓ | ✓ | unused | ✓ | 0 |
| `/atelier` | ✓ | ✓ | ✓ | ✓ | 0 |
| `/export` | ✓ | ✓ | ✓ (wordmarks) | ✓ | 0 |
| `/product-detail` | ✓ | ✓ | unused | ✓ | 0 |
| `/about` | ✓ | ✓ | ✓ (quote) | ✓ | 0 |

## Fixture-only blockers (not caused by this change)

The scratch project has no `/capabilities/`, `/contact/` etc., and still uses the example
domain in `llms.txt`. `verify_site.mjs` correctly reports 12 link blockers and 4 GEO blockers.
These are expected until real pages and a real domain are supplied; they are not aesthetic
regressions.

## Artifacts

- `templates/astro/src/sections/` — 13 composition components.
- `templates/pages/` — 5 page recipes.
- `templates/astro/public/fonts/` — Instrument Serif (2 files), JetBrains Mono, Inter, Inter Tight.
- `scripts/check_aesthetics.mjs` — 16 checks, screenshots, report.
- `references/04b-design-review.md` + `templates/design-review.template.md` — P4.5 loop.
- `templates/style-tile.template.html` — rebuilt viewer with embedded fonts, zero external requests.

## Remaining risks

- The automated score is a floor, not a substitute for human art direction. The P4.5 review still
  requires opening the screenshots and answering the 10 questions.
- The three page recipes are reference implementations. Shipping them verbatim would recreate the
  template problem; P4 requires changing brand colour, font role and visual anchor.
- Four non-priority presets share the same section library but do not have dedicated page recipes.
