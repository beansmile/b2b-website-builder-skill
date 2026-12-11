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
2. **Stop at gates.** After P1, P2, P3, and **before P6 Cloudflare deployment** (Gate 4), present
   the deliverable / authorization prompt, list open questions, and **end the turn**. Continue only
   after explicit user/client approval. Record approvals in `.site-brief/decisions.md` (date + what
   was approved + changes requested).
3. **Read the phase reference before doing the phase.** References are loaded on demand:

| Phase | Read first | Output in `.site-brief/` |
|---|---|---|
| P1 Company facts | [references/01-company-research.md](references/01-company-research.md) | `facts.json`, `research-notes.md` |
| P2 Sitemap, SEO & GEO | [references/02-sitemap-content.md](references/02-sitemap-content.md) | `sitemap.md`, `content/<page>.md` |
| P3 Visual direction, UI architecture & motion | [references/03-visual-direction.md](references/03-visual-direction.md), [references/03b-aesthetic-craft.md](references/03b-aesthetic-craft.md), [references/04-motion.md](references/04-motion.md), `templates/designs/*.md` | `visual-reference-brief.md` (opt.), `DESIGN.md`, `visual-direction.md`, `tokens.css`, `style-tiles/index.html`, `ui-architecture/<page>.md` |
| P4 Build | [references/05-build-astro.md](references/05-build-astro.md) | the Astro site (`wrangler.jsonc`, `llms.txt`, `llms-full.txt`, JSON-LD) |
| P4.5 Design review | [references/04b-design-review.md](references/04b-design-review.md) | `design-review/report.md` + screenshots + `record.md` |
| P5 Browser verification | [references/06-browser-verification.md](references/06-browser-verification.md) | `verification/` report + screenshots |
| P6 Cloudflare deploy | [references/07-deploy-cloudflare.md](references/07-deploy-cloudflare.md) | live / preview URL + smoke check |

## Phase summary

### P0 Intake (no gate)
Collect: company name, primary domain, target markets/languages, client-provided materials
(brochures, decks, existing site), business goal of the site (lead gen, distributor recruiting,
hiring, investor trust…), primary conversion action, deadline, hosting constraints.
Create `.site-brief/` and copy templates from [templates/](templates/). Ask only for what is
missing; do not start research before the company identity (legal name + domain) is unambiguous.

### P1 Company facts → Gate 1
Build `facts.json` from client materials, then cross-check against the official site and public
sources. Validate with:
```bash
node <skill>/scripts/check_facts.mjs .site-brief/facts.json
```
Gate 1 presents: publishable facts count, `pending` / `conflict` list with the exact question for
each, and which planned sections are blocked by missing facts.

### P2 Sitemap & content → Gate 2
Choose pages from the B2B page catalog by the site goal, **build the search-term & AI prompt-intent
mapping first** (references/02 §4), define one primary CTA per page, and write **UI-ready**
section-level content outlines (references/02 §3.1, enforcing slot budgets and stripping generic
filler without pre-deciding layout/CSS) that cite fact IDs (`[[fact:company.founded_year]]`). Gate 2
presents the sitemap, the term mapping, per-page section list, CTA map, and content gaps.

### P3 Visual direction, UI architecture & motion → Gate 3
Optionally distill 2–3 user-confirmed benchmark sites into `.site-brief/visual-reference-brief.md`
(references/03 §1.5), then pick 2–3 matching presets from `templates/designs/` (adapted to Brand VI)
and bundle them into **one single self-contained HTML comparison viewer** (`.site-brief/style-tiles/index.html`)
with a Motion Foundation (`04-motion.md §0`). Run one **designer self-critique pass** (`03 §8.5`)
to fix obvious craft flaws, then **automatically open `.site-brief/style-tiles/index.html` in the
user's browser** before stopping at Gate 3. After approval, freeze `.site-brief/DESIGN.md` (Active
Baseline) and `tokens.css`, and write `.site-brief/ui-architecture/<page>.md` (`03 §9.5`, no
HTML/CSS) to lock each flagship page's visual throughline, section compositions, visual anchors,
and Motion Intent before P4 code starts.

### P4 Build
Scaffold Astro + Tailwind, copy the closest page recipe from `templates/pages/` (industrial,
atelier, or export; `product-detail` / `about` for inner pages), and change at least three things
(brand colour, font role, visual anchor). Replace every `DEMO_COPY` block. Export publishable
facts into the site data layer:
```bash
node <skill>/scripts/check_facts.mjs .site-brief/facts.json --export src/data/company.json
```
Components read company data **only** from `src/data/company.json`. Implement motion only from the
approved budget. Copy `templates/astro/src/sections/*` and `src/components/*`; do not write bare
wireframe HTML or reintroduce rounded card grids as the default hierarchy.

### P4.5 Design review (no gate)
Build, preview, and run the aesthetic gate:
```bash
node <skill>/scripts/check_aesthetics.mjs --url http://localhost:4321 \
  --start "npm run preview" --out .site-brief/design-review --pages /
```
Open the desktop/mobile screenshots, answer the 10 visual questions in
`templates/design-review.template.md`, fix every hard blocker (pure black, eyebrow spam, timid type
scale, card flood, <3 compositions, consecutive repeats), then re-run. Two rounds maximum. Record
the final score and accepted advisories in `.site-brief/design-review/record.md`. Only then proceed
to P5.

### P5 Browser verification → Gate 4 (Cloudflare authorization)
Run the full verification suite (pass `--start "npm run preview"` so the script starts and stops the preview server cleanly). It re-runs the aesthetic review and merges the score into the report:
```bash
npm run build && bash <skill>/scripts/run_verification.sh --project . --url http://localhost:4321 --start "npm run preview"
```
Fix every **blocker** (including aesthetic hard blockers), re-run until clean, then present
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
