---
name: b2b-website-builder
description: >-
  Layered workflow for building real export websites for traditional manufacturing
  companies (machinery, equipment, precision parts, OEM/ODM factories, hardware,
  consumer goods, furniture, building materials): verify factory, product and export
  facts with evidence, plan an English-first SEO/GEO sitemap and buyer content, choose
  a restrained manufacturing visual direction, build with Astro + Tailwind, verify in a
  real browser, and deploy to Cloudflare after explicit client authorization. Use when
  the user asks to build, rebuild, or redesign an export / 外贸独立站 / 制造业出海 /
  工厂官网 / B2B manufacturing website for an actual manufacturer. Not for SaaS, AI
  software, consulting, legal, biotech, or pure logistics service brands.
---

# Manufacturing Export Website Builder

A gated, phase-by-phase workflow for **traditional manufacturing exporters**. Each phase
writes a file into the project's `.site-brief/` folder; later phases read **only** from
those files, never from memory.

```
P1 Facts ─[Gate 1]─▶ P2 Sitemap & SEO/GEO ─[Gate 2]─▶ P3 Visual & Motion ─[Gate 3]─▶ P4 Build ─▶ P4.5 Design review ─▶ P5 Verify ─[Gate 4: CF Auth]─▶ P6 Deploy ─▶ P7 Post-launch
```

## Scope

- **Fits:** industrial equipment, machinery, precision components, hardware, auto parts,
  electronics OEM/ODM, new-energy equipment, packaging, furniture, lighting, building
  materials, consumer-goods manufacturers and export-oriented factories.
- **Does not fit:** SaaS, AI platforms, consulting, finance, legal, medical service
  providers, biotech labs, pure logistics/forwarding service brands.
- **Language default:** English-first. Ship an English site by default; add target-market
  languages (e.g. `/de/`, `/es/`, `/fr/`, `/ar/`) only when the client confirms them.
  Chinese is the internal/client-review working language unless Chinese-speaking buyers
  are an explicit target.

## Non-negotiable rules

1. **No fabrication.** Every company claim on the site (numbers, years, export markets,
   capacity, certifications, clients, awards, equipment, MOQ, lead time, team, quotes)
   must trace to a fact in `.site-brief/facts.json` whose status is `verified` or
   `client_confirmed`. Anything else is not rendered. Missing content becomes a visible
   gap reported to the user, not invented copy.
2. **No template cloning.** Presets are grammars, and `templates/pages/*` are worked
   examples — not layout contracts. Every project must write `.site-brief/design-genome.json`,
   derive its own section rhythm, and clear `scripts/check_design_variation.mjs` before
   Gate 3 and again in P4.5. Never copy the markup, class list, section order, or demo copy
   of `docs/showcase/*` or a previous client site.
3. **Stop at gates.** After P1, P2, P3, and **before P6 Cloudflare deployment** (Gate 4),
   present the deliverable / authorization prompt, list open questions, and **end the
   turn**. Continue only after explicit user/client approval. Record approvals in
   `.site-brief/decisions.md` (date + what was approved + changes requested).
4. **Read the phase reference before doing the phase.** References are loaded on demand:

| Phase | Read first | Output in `.site-brief/` |
|---|---|---|
| P1 Company, factory & export facts | [references/01-company-research.md](references/01-company-research.md) | `facts.json`, `research-notes.md` |
| P2 Sitemap, SEO & GEO | [references/02-sitemap-content.md](references/02-sitemap-content.md) | `sitemap.md`, `content/<page>.md` |
| P3 Visual direction, UI architecture & motion | [references/03-visual-direction.md](references/03-visual-direction.md), [references/03b-aesthetic-craft.md](references/03b-aesthetic-craft.md), [references/03c-design-variation.md](references/03c-design-variation.md), [references/04-motion.md](references/04-motion.md), `templates/designs/*.md` | `design-genome.json`, `visual-reference-brief.md` (opt.), `DESIGN.md`, `visual-direction.md`, `tokens.css`, `style-tiles/index.html`, `ui-architecture/<page>.md` |
| P4 Build | [references/05-build-astro.md](references/05-build-astro.md) | the Astro site (`wrangler.jsonc`, `llms.txt`, `llms-full.txt`, JSON-LD), `src/data/site.json`, `src/content/*` |
| P4.5 Design review | [references/04b-design-review.md](references/04b-design-review.md), [references/03c-design-variation.md](references/03c-design-variation.md) | `design-review/report.md`, `design-review/design-variation.md` + screenshots + `record.md` |
| P5 Browser verification | [references/06-browser-verification.md](references/06-browser-verification.md) | `verification/` report + screenshots |
| P6 Cloudflare deploy | [references/07-deploy-cloudflare.md](references/07-deploy-cloudflare.md) | live / preview URL + smoke check |
| P7 Post-launch (production only) | [references/08-post-launch.md](references/08-post-launch.md) | `post-launch.md` (accounts, indexing, inquiry test) |

## Phase summary

> **Design acceptance mode (optional).** When the goal is to evaluate this skill's design
> output (sales demo, pitch, capability review) rather than ship a real client site, follow
> [docs/design-acceptance-method.md](docs/design-acceptance-method.md): pick a manufacturing
> segment and build internally consistent demo facts, produce 3 manufacturing-matched
> directions + 1 full home page, run P4.5/P5, and keep Gate 3 `pending` until the user picks
> a direction. Never deploy.

### P0 Intake (no gate)
Collect: company legal name, primary domain, factory location, main product lines, export
markets and target languages (English is default; ask which extra languages are needed),
client-provided materials (brochures, spec sheets, cert scans, factory photos, existing
site), business goal (RFQ/oem inquiries, distributor recruiting, OEM/ODM projects, brand
upgrade), primary conversion action, deadline, hosting constraints.
Create `.site-brief/` and copy templates from [templates/](templates/). Ask only for what is
missing; do not start research before the company identity (legal name + domain) is unambiguous.
P3 will also use `templates/design-genome.template.json`.

### P1 Company, factory & export facts → Gate 1
Build `facts.json` from client materials, then cross-check against the official site, export
records, certification-body lookups and public sources. Validate with:
```bash
node <skill>/scripts/check_facts.mjs .site-brief/facts.json
```
Gate 1 presents: publishable facts count, `pending` / `conflict` list with the exact question
for each, and which planned sections are blocked by missing facts (capacity, certifications,
export markets, MOQ, lead time, equipment, etc.).

### P1.5 Legacy media audit (before P3)
Ask for the old site URL, CMS/WordPress uploads, trade-show photos, press kit, certification
scans and any client photo folder. Run the media harvester and review its output **before**
deciding on SVG-only visuals:
```bash
node <skill>/scripts/fetch_site_media.mjs \
  --url https://client.example \
  --pages /,/products/,/about/,/news/,/factory/ \
  --out public/images --assets .site-brief/assets.json \
  --min-width 800 --min-bytes 25000 --max 24
```
Open `.site-brief/legacy-media-contact-sheet.html` (the harvester writes it automatically),
reject logos/banners/duplicates, map usable frames to hero / product / production line / QC /
packaging / team / certificate slots, and set `client_confirmed` + `consent: true` + final alt
in `assets.json`. Use `templates/media-plan.template.md` when a slot has no usable photo; do not
start P3 with a schematic-only plan until this audit is done. Manufacturing export sites need
real facility, process, product and QC photography, not only SVG schematics.

**Brand assets are part of the same audit.** Fetch the old site's header/footer logo, favicon,
OG image and brand cover. Rebuild light/dark transparent variants and replace `public/logo.png`,
`public/logo-light.png`, `public/favicon.png`, `public/og-image.png`; update the Organization
JSON-LD `logo`. Never ship the starter `ACME` / `示例工业` placeholders — `verify_site.mjs`
blocks them.

### P2 Sitemap & content → Gate 2
Choose pages from the manufacturing-export page catalog by the site goal, **build the
English search-term & AI prompt-intent mapping first** (references/02 §4), define one primary
CTA per page (usually Request a Quote / RFQ, OEM/ODM inquiry or sample request), and write
**UI-ready** section-level content outlines (references/02 §3.1, enforcing slot budgets and
stripping generic filler without pre-deciding layout/CSS) that cite fact IDs
(`[[fact:company.founded_year]]`). Gate 2 presents the sitemap, term mapping, per-page section
list, CTA map, and content gaps. English is the canonical copy; optional target-language
versions are planned only for confirmed locales, never machine-translated by default.

### P3 Visual direction, UI architecture & motion → Gate 3
Optionally distill 2–3 user-confirmed benchmark sites into `.site-brief/visual-reference-brief.md`
(references/03 §1.5), then **generate `.site-brief/design-genome.json` first** with the seeded
variation engine (references/03c §2):
```bash
node <skill>/scripts/generate_design_genome.mjs \
  --domain <client-domain> --industry <industrial|equipment|precision|oem|export|furniture|materials|...> \
  --goal <lead-gen|oem-inquiries|distributor-recruiting|brand-upgrade> \
  --history .site-brief/../design-history \
  --out .site-brief/design-genome.json
```
Review the 18 axes and each direction's rationale; adjust only with a recorded reason. The
engine rotates the three manufacturing design families (editorial-frameless / technical-industrial /
export-trade), geometry, nav, hero, rhythm, proof device, media, footer, label and card language
— not just colour and type. It guarantees ≥3 structural-axis differences from same-industry
history and forces A/B/C apart. **Before styling, harvest the legacy site/CMS/press kit
(03 §6): real factory / product / QC / packaging photography beats SVG placeholders.** Then
**select and assemble 3 industry-matched directions** using the generated A/B/C genomes and the
candidate pool in `03 §2.1` and bundle them into **one single self-contained HTML comparison
viewer** (`.site-brief/style-tiles/index.html`) with a Motion Foundation (`04-motion.md §0`).
The three directions must differ on ≥3 **structural** axes (family, hero, rhythm, grid, geometry,
surface sequence, proof device, media, nav, footer), not only colour/type. Run one **designer
self-critique pass** (`03 §8.5`) and the anti-clone gate (`03c §6`), then **automatically open**
`.site-brief/style-tiles/index.html` in the user's browser before stopping at Gate 3. After
approval, freeze `.site-brief/DESIGN.md` (Active Baseline) and `tokens.css`, write
`.site-brief/ui-architecture/<page>.md` (`03 §9.5`, no HTML/CSS) to lock each flagship page's
visual throughline, section compositions, visual anchors, and Motion Intent before P4 code
starts, and persist the chosen genome to `design-history/<domain>.json` so the next project
in the same industry is forced to differ.

### P4 Build
Scaffold Astro + Tailwind, then compose the approved Home page from
`templates/astro/src/sections/*` **in the order recorded in `design-genome.json`** and matching
`DESIGN.md` / `ui-architecture/home.md` (`templates/pages/*` are worked examples only — do not
copy their import list or section order). Change at least **five structural axes** and one
signature detail; cosmetic changes (brand colour, font swap) do not count. Replace every
`DEMO_COPY` block and all demo sentences. Export publishable facts into the site data layer:
```bash
node <skill>/scripts/check_facts.mjs .site-brief/facts.json --export src/data/company.json
```
Components read company data **only** from `src/data/company.json`. Implement motion only from
the approved budget. The shipped `src/sections/*` and `src/components/*` are optional reference
blocks: compose from them **or write new section components** when the approved direction needs
a structure that does not exist (e.g. factory process rail, certification matrix, OEM capability
selector, spec table). A new section must use the frozen tokens, set `data-composition`, include
its own mobile rules, and be registered in `ui-architecture/<page>.md`. Never fall back to a
generic card grid just to avoid writing a component. Keep `Header` / `Footer` on their grand
defaults (≈88px bar with 15px links; footer with masthead + contact block + legal bar) — do not
shrink them back to a 64px bar or a 34px legal strip.

**Buyer path (required, [docs/export-site-contract.md](docs/export-site-contract.md)).** Copy
`src/data/site.template.json` to `src/data/site.json`, edit `src/data/navigation.ts` so Products comes
first and every link exists, and keep the shipped `data-*` markers on any custom component. Products
and news are Markdown content collections: copy `templates/content/` to `src/content/`, replace every
sample, and let `src/pages/products/**` generate category, model-comparison and product pages.
`check_export_readiness.mjs` blocks delivery when a buyer cannot find a product or send a drawing.

English is the default locale at the root unless the client confirms a prefixed multilingual
build; optional target-market locales are added as translated routes with reciprocal `hreflang`.

### P4.5 Design review (no gate)
Build, preview, and run the aesthetic + anti-clone gates:
```bash
node <skill>/scripts/check_aesthetics.mjs --url http://localhost:4321 \
  --start "npm run preview" --out .site-brief/design-review --pages / --min-score 85
node <skill>/scripts/check_design_variation.mjs --url http://localhost:4321 --pages / \
  --against <skill>/docs/showcase \
  --history .site-brief/../design-history --genome .site-brief/design-genome.json --direction C --stage site \
  --out .site-brief/design-review
node <skill>/scripts/check_page_architecture.mjs --brief .site-brief --url http://localhost:4321 \
  --pages / --out .site-brief/verification
```
Open the desktop/mobile screenshots, answer the 14 visual questions in
`templates/design-review.template.md`, fix every hard blocker (pure black, eyebrow spam, timid type
scale, card flood, <3 compositions, consecutive repeats, **N1–N7/G1 clone findings, C1–C4 chrome
scale**, **score < 85**, **V1/V6 media deficits**, **V7 covered text**), then re-run. The page-architecture gate is part
of the same contract: update `ui-architecture/<page>.md` when the built sections change. Two rounds
maximum. Record the final score and accepted advisories in `.site-brief/design-review/record.md`.
Only then proceed to P5.

### P5 Browser verification → Gate 4 (Cloudflare authorization)
Run the full verification suite (pass `--start "npm run preview"` so the script starts and stops
the preview server cleanly; it refuses to run if another process already serves that URL). It also runs
the export-readiness (buyer path), aesthetic and anti-clone gates and merges them into the report:
```bash
npm run build && bash <skill>/scripts/run_verification.sh --project . --url http://localhost:4321 --start "npm run preview"
```
Fix every **blocker** (aesthetic hard blockers, score < 85, i18n leaks, missing primary-nav
coverage, page-architecture drift, media deficit), re-run until clean, then present
`verification/report.md` with screenshots, the aesthetic score, and **pause at Gate 4** to request
Cloudflare deployment authorization (account, target domain vs. preview URL, overwrite impact, DNS
ownership). Never run `wrangler deploy` before explicit approval.

### P6 Cloudflare deployment & delivery
After Gate 4 approval, verify `npx wrangler whoami`, deploy to Cloudflare Workers (Static Assets),
and run a post-deploy smoke check on the live URL.
Summarize: deployed URL, pages shipped, languages shipped, verification results (Lighthouse scores,
a11y violations = 0, blockers = 0, SEO/GEO checks), remaining `pending` facts and hidden sections.

### P7 Post-launch (production deploys only)
Follow [references/08-post-launch.md](references/08-post-launch.md): Search Console and Bing, a real
inquiry with an attachment, event tracking, external entity profiles and the review rhythm. Use the
client's own accounts.

## Setup (once per machine)
```bash
cd <skill>/scripts && npm install && npx playwright install chromium
```
`<skill>` = the directory containing this file.
