---
name: b2b-website-builder
description: >-
  Layered workflow for building real B2B company websites: verify company facts
  with evidence, plan SEO/GEO-friendly sitemap and content, choose a restrained
  visual direction and motion budget, build with Astro + Tailwind, verify in a
  real browser, and deploy to Cloudflare after explicit client authorization.
  Use when the user asks to build, rebuild, or redesign a corporate / B2B /
  企业官网 / 公司官网 / 品牌官网 site for an actual company.
---

# B2B Website Builder

A gated, phase-by-phase workflow. Each phase writes a file into the project's
`.site-brief/` folder; later phases read **only** from those files, never from memory.

```
P1 Facts ─[Gate 1]─▶ P2 Sitemap & SEO/GEO ─[Gate 2]─▶ P3 Visual & Motion ─[Gate 3]─▶ P4 Build ─▶ P4.5 Design review ─▶ P5 Verify ─[Gate 4: CF Auth]─▶ P6 Deploy
```

## Non-negotiable rules

1. **No fabrication.** Every company claim on the site (numbers, years, clients, certifications,
   awards, locations, team, quotes) must trace to a fact in `.site-brief/facts.json` whose status is
   `verified` or `client_confirmed`. Anything else is not rendered. Missing content becomes a
   visible gap reported to the user, not invented copy.
2. **No template cloning.** Presets are grammars, and `templates/pages/*` are worked examples — not
   layout contracts. Every project must write `.site-brief/design-genome.json`, derive its own
   section rhythm, and clear `scripts/check_design_variation.mjs` before Gate 3 and again in P4.5.
   Never copy the markup, class list, section order, or demo copy of `docs/showcase/*`,
   `demo-preview/*`, or a previous client site.
3. **Stop at gates.** After P1, P2, P3, and **before P6 Cloudflare deployment** (Gate 4), present
   the deliverable / authorization prompt, list open questions, and **end the turn**. Continue only
   after explicit user/client approval. Record approvals in `.site-brief/decisions.md` (date + what
   was approved + changes requested).
4. **Read the phase reference before doing the phase.** References are loaded on demand:

| Phase | Read first | Output in `.site-brief/` |
|---|---|---|
| P1 Company facts | [references/01-company-research.md](references/01-company-research.md) | `facts.json`, `research-notes.md` |
| P2 Sitemap, SEO & GEO | [references/02-sitemap-content.md](references/02-sitemap-content.md) | `sitemap.md`, `content/<page>.md` |
| P3 Visual direction, UI architecture & motion | [references/03-visual-direction.md](references/03-visual-direction.md), [references/03b-aesthetic-craft.md](references/03b-aesthetic-craft.md), [references/03c-design-variation.md](references/03c-design-variation.md), [references/04-motion.md](references/04-motion.md), `templates/designs/*.md` | `design-genome.json`, `visual-reference-brief.md` (opt.), `DESIGN.md`, `visual-direction.md`, `tokens.css`, `style-tiles/index.html`, `ui-architecture/<page>.md` |
| P4 Build | [references/05-build-astro.md](references/05-build-astro.md) | the Astro site (`wrangler.jsonc`, `llms.txt`, `llms-full.txt`, JSON-LD) |
| P4.5 Design review | [references/04b-design-review.md](references/04b-design-review.md), [references/03c-design-variation.md](references/03c-design-variation.md) | `design-review/report.md`, `design-review/design-variation.md` + screenshots + `record.md` |
| P5 Browser verification | [references/06-browser-verification.md](references/06-browser-verification.md) | `verification/` report + screenshots |
| P6 Cloudflare deploy | [references/07-deploy-cloudflare.md](references/07-deploy-cloudflare.md) | live / preview URL + smoke check |

## Phase summary

> **Design acceptance mode (optional).** When the goal is to evaluate this skill's design output
> (sales demo, pitch, capability review) rather than ship a real client site, follow
> [docs/design-acceptance-method.md](docs/design-acceptance-method.md): pick a new industry, build
> internally consistent demo facts, produce 3 industry-matched directions + 1 full home page, run
> P4.5/P5, and keep Gate 3 `pending` until the user picks a direction. Never deploy.

### P0 Intake (no gate)
Collect: company name, primary domain, target markets/languages, client-provided materials
(brochures, decks, existing site), business goal of the site (lead gen, distributor recruiting,
hiring, investor trust…), primary conversion action, deadline, hosting constraints.
Create `.site-brief/` and copy templates from [templates/](templates/). Ask only for what is
missing; do not start research before the company identity (legal name + domain) is unambiguous.
P3 will also use `templates/design-genome.template.json`.

### P1 Company facts → Gate 1
Build `facts.json` from client materials, then cross-check against the official site and public
sources. Validate with:
```bash
node <skill>/scripts/check_facts.mjs .site-brief/facts.json
```
Gate 1 presents: publishable facts count, `pending` / `conflict` list with the exact question for
each, and which planned sections are blocked by missing facts.

### P1.5 Legacy media audit (before P3)
Ask for the old site URL, CMS/WordPress uploads, WeChat articles, press kit and any client photo
folder. Run the media harvester and review its output **before** deciding on SVG-only visuals:
```bash
node <skill>/scripts/fetch_site_media.mjs \
  --url https://client.example \
  --pages /,/products/,/about/,/news/ \
  --out public/images --assets .site-brief/assets.json \
  --min-width 800 --min-bytes 25000 --max 24
```
Open `.site-brief/legacy-media-contact-sheet.html` (the harvester writes it automatically), reject
logos/banners/duplicates, map usable frames to hero / capability / process / product / certificate
slots, and set `client_confirmed` + `consent: true` + final alt in `assets.json`. Use `templates/media-plan.template.md` when a slot has no usable photo; do not start
P3 with a schematic-only plan until this audit is done. Manufacturing, export and spatial sites need
real facility/process photography, not only SVG schematics.

**Brand assets are part of the same audit.** Fetch the old site's header/footer logo, favicon, OG
image and brand cover. Rebuild light/dark transparent variants and replace `public/logo.png`,
`public/logo-light.png`, `public/favicon.png`, `public/og-image.png`; update the Organization
JSON-LD `logo`. Never ship the starter `ACME` / `示例工业` placeholders — `verify_site.mjs` now
blocks them.

### P2 Sitemap & content → Gate 2
Choose pages from the B2B page catalog by the site goal, **build the search-term & AI prompt-intent
mapping first** (references/02 §4), define one primary CTA per page, and write **UI-ready**
section-level content outlines (references/02 §3.1, enforcing slot budgets and stripping generic
filler without pre-deciding layout/CSS) that cite fact IDs (`[[fact:company.founded_year]]`). Gate 2
presents the sitemap, the term mapping, per-page section list, CTA map, and content gaps.

### P3 Visual direction, UI architecture & motion → Gate 3
Optionally distill 2–3 user-confirmed benchmark sites into `.site-brief/visual-reference-brief.md`
(references/03 §1.5), then **generate `.site-brief/design-genome.json` first** with the seeded
variation engine (references/03c §2):
```bash
node <skill>/scripts/generate_design_genome.mjs \
  --domain <client-domain> --industry <furniture|industrial|saas|export|...> \
  --goal <lead-gen|distributor|hiring|investor-trust> \
  --history .site-brief/../design-history \
  --out .site-brief/design-genome.json
```
Review the 18 axes and each direction's rationale; adjust only with a recorded reason. The engine
rotates the design family (editorial / soft product / technical / warm institutional), geometry,
nav, hero, rhythm, proof device, media, footer, label and card language — not just colour and type.
It also rotates presets, type pairings, surface sequences, and signature details, and guarantees
≥3 structural-axis differences from same-industry history. **Before styling, harvest the legacy
site/CMS/press kit (03 §6): real facility/product/people photography beats SVG placeholders.** Then **select and assemble 3
industry-matched directions** using the generated A/B/C genomes and the candidate pool in
`03 §2.1` — never reuse the same trio for the same industry — and bundle them into **one single
self-contained HTML comparison viewer** (`.site-brief/style-tiles/index.html`) with a Motion
Foundation (`04-motion.md §0`). The three directions must differ on ≥3 **structural** axes
(family, hero, rhythm, grid, geometry, surface sequence, proof device, media, nav, footer), not only
colour/type. Run one **designer self-critique pass** (`03 §8.5`) and the anti-clone gate (`03c §6`),
then **automatically open** `.site-brief/style-tiles/index.html` in the user's browser before
stopping at Gate 3. After approval, freeze `.site-brief/DESIGN.md` (Active Baseline) and
`tokens.css`, write `.site-brief/ui-architecture/<page>.md` (`03 §9.5`, no HTML/CSS) to lock each
flagship page's visual throughline, section compositions, visual anchors, and Motion Intent before
P4 code starts, and persist the chosen genome to `design-history/<domain>.json` so the next project
in the same industry is forced to differ.

### P4 Build
Scaffold Astro + Tailwind, then compose the approved Home page from
`templates/astro/src/sections/*` **in the order recorded in `design-genome.json`** and matching
`DESIGN.md` / `ui-architecture/home.md` (`templates/pages/*` are worked examples only — do not copy
their import list or section order). Change at least **five structural axes** and one signature
detail; cosmetic changes (brand colour, font swap) do not count as variation. Replace every
`DEMO_COPY` block and all demo sentences. Export publishable facts into the site data layer:
```bash
node <skill>/scripts/check_facts.mjs .site-brief/facts.json --export src/data/company.json
```
Components read company data **only** from `src/data/company.json`. Implement motion only from the
approved budget. The shipped `src/sections/*` and `src/components/*` are optional reference blocks:
compose from them **or write new section components** when the approved direction needs a structure
that does not exist. A new section must use the frozen tokens, set `data-composition`, include its
own mobile rules, and be registered in `ui-architecture/<page>.md`. Never fall back to a generic
card grid just to avoid writing a component. Keep `Header` / `Footer` on their grand defaults
(≈88px bar with 15px links; footer with masthead + contact block + legal bar) — do not shrink them
back to a 64px bar or a 34px legal strip.

### P4.5 Design review (no gate)
Build, preview, and run the aesthetic + anti-clone gates:
```bash
node <skill>/scripts/check_aesthetics.mjs --url http://localhost:4321 \
  --start "npm run preview" --out .site-brief/design-review --pages / --min-score 85
node <skill>/scripts/check_design_variation.mjs --url http://localhost:4321 --pages / \
  --against <skill>/docs/showcase,<skill>/demo-preview \
  --history .site-brief/../design-history --genome .site-brief/design-genome.json --direction C --stage site \
  --out .site-brief/design-review
node <skill>/scripts/check_page_architecture.mjs --brief .site-brief --url http://localhost:4321 \
  --pages / --out .site-brief/verification
```
Open the desktop/mobile screenshots, answer the 14 visual questions in
`templates/design-review.template.md`, fix every hard blocker (pure black, eyebrow spam, timid type
scale, card flood, <3 compositions, consecutive repeats, **N1–N7/G1 clone findings, C1–C4 chrome
scale**, **score < 85**, **V1/V6 media deficits**), then re-run. The page-architecture gate is part
of the same contract: update `ui-architecture/<page>.md` when the built sections change. Two rounds
maximum. Record the final score and accepted advisories in `.site-brief/design-review/record.md`.
Only then proceed to P5.

### P5 Browser verification → Gate 4 (Cloudflare authorization)
Run the full verification suite (pass `--start "npm run preview"` so the script starts and stops the preview server cleanly). It re-runs the aesthetic review + anti-clone gate and merges both scores into the report:
```bash
npm run build && bash <skill>/scripts/run_verification.sh --project . --url http://localhost:4321 --start "npm run preview"
```
Fix every **blocker** (aesthetic hard blockers, score < 85, i18n leaks, missing primary-nav coverage,
page-architecture drift, media deficit), re-run until clean, then present
`verification/report.md` with screenshots, the aesthetic score, and **pause at Gate 4** to request Cloudflare deployment authorization (account, target domain vs.
preview URL, overwrite impact, DNS ownership). Never run `wrangler deploy` before explicit approval.

### P6 Cloudflare deployment & delivery
After Gate 4 approval, verify `npx wrangler whoami`, deploy to Cloudflare Workers (Static Assets),
and run a post-deploy smoke check on the live URL.
Summarize: deployed URL, pages shipped, verification results (Lighthouse scores, a11y violations =
0, blockers = 0, SEO/GEO checks), remaining `pending` facts and hidden sections.

## Setup (once per machine)
```bash
cd <skill>/scripts && npm install && npx playwright install chromium
```
`<skill>` = the directory containing this file.
