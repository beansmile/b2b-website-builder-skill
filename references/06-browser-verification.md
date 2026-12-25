# P5 · Browser Verification

Goal: prove in a real browser that the site works, is accessible, respects the motion budget, and
says only what the fact base allows. The site is not "done" until the report has **0 blockers**.

## 1. Run
```bash
npm run build
bash <skill>/scripts/run_verification.sh --project . --url http://localhost:4321 \
     --start "npm run preview" \
     [--facts .site-brief/facts.json] [--out .site-brief/verification] [--no-lighthouse] \
     [--direction C] [--skip-coverage]
```

`--direction` selects the active A/B/C genome for G1; if omitted, the script reads it from
`DESIGN.md`/`decisions.md`. Never let it silently default to A. `--skip-coverage` is only for a
deliberate partial audit; it disables the primary-nav coverage blocker.
Passing `--start "npm run preview"` starts the preview server and terminates it automatically when
verification finishes (no orphan processes). Steps run by the script:
1. `verify_site.mjs` — crawls same-origin pages from the base URL (or `--pages /,/about`) with
   Playwright Chromium and checks everything in §2 except Lighthouse.
2. `run_lighthouse.mjs` — Lighthouse (mobile preset) per page.
3. `check_export_readiness.mjs` — buyer path across the whole sitemap: Products in nav, quote path, RFQ form
   with country and drawings, direct contact channel, consent ([contract](../docs/export-site-contract.md)).
4. Merges all results into `verification/report.md` + `report.json`; screenshots in
   `verification/screenshots/<page>__<viewport>.png`.

Exit code `1` if any blocker exists.

### Page architecture gate

`check_page_architecture.mjs` makes the P3.5 Section Map executable. It reads
`.site-brief/ui-architecture/<page>.md`, parses the Section Map table, and compares the expected
composition order with the built page's `data-composition` attributes. A missing or reordered
section is a blocker; one extra section is allowed for legitimate additions (e.g. a visible FAQ),
two or more is drift. When you change a page's sections, update its architecture doc in the same
change — post-hoc "realised as" prose is not a substitute for the map.

The checker runs automatically inside `run_verification.sh` when `ui-architecture/` exists, and
writes `page-architecture.json` / `.md` into the verification output.

## 2. Checks and severity

| Area | Check | Severity |
|---|---|---|
| Viewports | Full-page screenshots at desktop 1440×900, tablet 768×1024, mobile 390×844 | evidence |
| Layout | Horizontal overflow (`scrollWidth > innerWidth`) at any viewport; hidden mobile nav without working menu toggle | blocker |
| Layout | Primary CTA below the fold on desktop (1440×900) or mobile (390×844) | warning |
| Runtime | Console errors, page errors, failed requests (4xx/5xx) for same-origin assets, broken `<img>` (`naturalWidth === 0`) | blocker |
| Lighthouse | Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95 (mobile) | below ⇒ warning; Performance < 75 or Accessibility/Best Practices/SEO < 90 ⇒ blocker |
| A11y | axe-core WCAG 2.1 A/AA violations with impact `serious`/`critical` | blocker; `moderate/minor` warning |
| Keyboard | Skip link exists and is first focusable; first 15 Tab stops each show a visible focus indicator | blocker |
| Motion | With `prefers-reduced-motion: reduce`: no running animations > 50ms; all `[data-reveal]` visible | blocker |
| Motion | CLS after full scroll ≥ 0.05 | blocker (≥ 0.1) / warning |
| Motion | Running keyframes animate layout props (width/height/top/left/margin) | warning |
| Assets | Every rendered `/images/*` registered in `.site-brief/assets.json` as `verified`/`client_confirmed` (with `consent: true` for real client photos); same `src` never used with conflicting `alt` texts **within one locale** (zh/en translations are allowed); unused files in `public/images/` | unregistered/unverified/conflicting alt: blocker; unused file: warning |
| i18n | A non-English locale page contains untranslated English-only H2/H3/paragraph/FAQ blocks (H1 display type is exempt); the canonical English page contains CJK-heavy blocks | locale leak: blocker; English-page CJK leak: warning |
| Brand | Header logo, favicon or OG image is still the skill starter placeholder; visible `ACME Industrial` / `示例工业科技有限公司` / `acme-industrial.example` copy | blocker |
| Coverage | An explicit `--pages` list omits a path in the primary header nav | blocker |
| Page architecture | Built `data-composition` sequence misses/reorders a P3.5 Section Map entry, or adds more than 1 unexpected section | blocker |
| Links | Internal links return 200; `mailto:`/`tel:` well-formed; external links ≥ 400; generic anchor text (`Learn more`/`点击这里`) | internal: blocker, external/generic anchor: warning |
| Visual rhythm | Multi-section pages include ≥ 1 dark-surface section, ≤ 1 card-grid section, no two consecutive card-grid sections (§5 heuristic) | warning |
| Aesthetic score | Every checked page ≥ `--min-score` (default 85); V1 visual density on every page; V6 real-photo minimum (home ≥2, product/manufacturing/quality ≥1) | blocker; `--allow-schematic` downgrades V6 only when `media-plan.md` records the debt + client waiver |
| Forms | Each form has an action/handler, every input has an accessible label, empty submit is blocked by validation | blocker |
| Content | Placeholder text or raw source leaks (`TODO`, `Lorem`, `PENDING`, `待确认`, `{{`, `undefined`, `NaN`, `Astro.redirect(`) | blocker |
| Content | Preset eyebrow leak (e.g. `RESEARCH NOTE ·`) or low-contrast inline `<svg><text>` (< 2.2:1) | preset leak: warning; low-contrast SVG text: blocker |
| Content | Values of `pending`/`conflict`/`rejected` facts appear on the page | blocker |
| Content | Numeric claims (e.g. `20+ 年`, `500 家客户`, `46 countries`, `99.8%`) not matching any published fact `display`/`value` | warning — review manually; confirm or remove |
| SEO basics | `<title>`, meta description, single `<h1>`, `lang`, canonical (HTML endpoints only; non-HTML `Content-Type` skipped automatically) | blocker if missing |
| SEO lengths | Width-weighted length: title ≤ 60 units, description ≤ 155 units (CJK glyph = 2, Latin = 1) — i.e. ≈30 CJK / 60 Latin chars and ≈80 CJK / 155 Latin chars | warning |
| SEO media | `og:image` present, returns 200, `Content-Type: image/*` | non-200: blocker; missing or wrong type: warning |
| SEO i18n | `hreflang` set is self-referencing, targets return 200, and each target links back | non-200 target: blocker; missing self-ref or no reciprocal: warning |
| GEO & schema | Valid `application/ld+json` JSON-LD on every page; `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and `/sitemap-index.xml` return HTTP 200 without `example.com`, template comments, or placeholders | invalid JSON-LD or placeholder/template comment in `robots.txt`/`llms.txt`: blocker; missing endpoint or JSON-LD: warning |
| GEO schema semantics | Every node has `@type`; `Organization` has `name`; `FAQPage` questions **and answers are visible on the page**; `Article` has `headline`/`dateModified`/`author`; `BreadcrumbList` positions are sequential (and ≥ 2 items on inner pages); no fabricated `aggregateRating` | missing `@type`/`name`/`headline`, FAQ not visible, fabricated rating: blocker; missing optional entity signals / 1-level inner breadcrumb: warning |
| GEO llms & sitemap | Every URL in `/llms.txt`, `/llms-full.txt`, and `/sitemap-index.xml` (`<loc>`) returns 200; advertised `/llms.<locale>.txt` returns 200 without untranslated CJK leaks in non-CJK locales; no unresolved `[slug]` placeholders | blocker (broken llms/sitemap URL / placeholder) / warning (invalid sitemap XML / untranslated CJK leak) |

## 3. Fix loop
1. Read `report.md` top-down; fix blockers first.
2. Re-run only what you changed when iterating (`--pages /about --no-lighthouse`), then do one full
   run at the end.
3. For each "unsourced numeric claim" warning: either add the fact (back to P1 rules) or remove the
   claim. Don't silence the check.
4. Inspect desktop (`1440px`) and mobile (`390px`) screenshots of every page yourself (or via a
   subagent returning text findings when there are many) using this visual checklist:
   - Primary CTA visible above the fold on both desktop and mobile
   - No broken alignment, overlapping text, or awkwardly cropped photos
   - Spec tables scroll cleanly on mobile without breaking page width
   - CJK/Latin line-breaks, heading hierarchy, and visual match with the Gate 3 approved direction
   - Section rhythm: no two consecutive sections share a composition; at most one card grid per page;
     at least one dark-surface section and one hairline/data treatment per page
   - Numerals in metrics and tables align (tabular-nums applied)
5. **Art Direction Critique Pass (Mandatory before Gate 4)**:
   Review the full-page desktop (`1440px`) and mobile (`390px`) screenshots as an art director and
   perform at least one visual polish iteration if any of these 5 aesthetic redlines fail:
   - **Typography contrast**: Does the Hero H1 create clear editorial hierarchy (≥ 3.5× body size
     for editorial/atelier brands) with intentional weight and tracking rather than default bold blocks?
   - **Zero eyebrow spam**: Are ALL-CAPS eyebrow labels used sparingly instead of repeated above
     every single heading?
   - **De-boxed imagery**: For physical-product / spatial brands, are hero and gallery images
     presented cleanly on the canvas (frameless plates / full-bleed / edge-bleed) rather than trapped
     inside bordered white boxes with generic drop shadows?
   - **Editorial breathing room**: On full-bleed hero pages, does the header overlay cleanly without
     slicing the hero, and do desktop sections have generous vertical whitespace?
   - **Visual & photographic cohesion**: Do all images share consistent tone/quality with zero
     mismatched vector-vs-photo clashing or unverified stock imagery?
6. **Root-Cause Fix Routing (Don't Patch Global Flaws Inside One Page)**:
   When P5 verification or the Art Direction Critique surfaces a defect, route the fix to its real
   upstream layer instead of piling one-off overrides into a single `.astro` file:
   - **Content / Fact defect** (verbose text wall, missing proof, unsourced number, weak buyer
     argument) → fix in `.site-brief/facts.json` or `.site-brief/content/<page>.md`, then re-export
     `company.json`.
   - **Systemic visual defect** (the same palette, contrast, type-scale, or component-state flaw
     recurs across ≥ 2 modules/pages) → update `.site-brief/DESIGN.md` + `tokens.css` (and
     `src/styles/global.css`), record the evidence, and re-verify affected pages. **Never** alter
     global tokens for a single-page exception.
   - **Page/section architecture defect** (weak section rhythm, wrong composition, missing visual
     anchor, awkward media-to-text ratio) → update `.site-brief/ui-architecture/<page>.md`, then
     refactor the section in P4.
   - **Implementation / rendering defect** (real-copy line wrapping, awkward image crop, overflow,
     breakpoint spacing, focus ring, or reduced-motion bug) → fix directly in P4 HTML/CSS using
     browser screenshot/DOM evidence.

## 4. Deliver
Attach `verification/report.md`, `design-review/record.md`, and key screenshots. The verification
report includes the aesthetic score, the anti-clone (design variation) score, and any remaining
advisories (unless `--no-aesthetics` / `--no-variation` was passed). State remaining warnings and
why they are accepted, plus the hidden sections caused by pending facts.
