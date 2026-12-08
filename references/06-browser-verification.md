# P5 · Browser Verification

Goal: prove in a real browser that the site works, is accessible, respects the motion budget, and
says only what the fact base allows. The site is not "done" until the report has **0 blockers**.

## 1. Run
```bash
npm run build
bash <skill>/scripts/run_verification.sh --project . --url http://localhost:4321 \
     --start "npm run preview" \
     [--facts .site-brief/facts.json] [--out .site-brief/verification] [--no-lighthouse]
```
Passing `--start "npm run preview"` starts the preview server and terminates it automatically when
verification finishes (no orphan processes). Steps run by the script:
1. `verify_site.mjs` — crawls same-origin pages from the base URL (or `--pages /,/about`) with
   Playwright Chromium and checks everything in §2 except Lighthouse.
2. `run_lighthouse.mjs` — Lighthouse (mobile preset) per page.
3. Merges both into `verification/report.md` + `report.json`; screenshots in
   `verification/screenshots/<page>__<viewport>.png`.

Exit code `1` if any blocker exists.

## 2. Checks and severity

| Area | Check | Severity |
|---|---|---|
| Viewports | Full-page screenshots at desktop 1440×900, tablet 768×1024, mobile 390×844 | evidence |
| Layout | Horizontal overflow (`scrollWidth > innerWidth`) at any viewport; hidden mobile nav without working menu toggle | blocker |
| Layout | Primary CTA below the fold on desktop (1440×900) or mobile (390×844) | warning |
| Runtime | Console errors, page errors, failed requests (4xx/5xx) for same-origin assets, broken `<img>` (`naturalWidth === 0`) | blocker |
| Lighthouse | Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95 (mobile) | below ⇒ warning; Accessibility/SEO < 90 ⇒ blocker |
| A11y | axe-core WCAG 2.1 A/AA violations with impact `serious`/`critical` | blocker; `moderate/minor` warning |
| Keyboard | Skip link exists and is first focusable; first 15 Tab stops each show a visible focus indicator | blocker |
| Motion | With `prefers-reduced-motion: reduce`: no running animations > 50ms; all `[data-reveal]` visible | blocker |
| Motion | CLS after full scroll ≥ 0.05 | blocker (≥ 0.1) / warning |
| Motion | Running keyframes animate layout props (width/height/top/left/margin) | warning |
| Links | Internal links return 200; `mailto:`/`tel:` well-formed; external links ≥ 400 | internal: blocker, external: warning |
| Forms | Each form has an action/handler, every input has an accessible label, empty submit is blocked by validation | blocker |
| Content | Placeholder text (`TODO`, `Lorem`, `PENDING`, `待确认`, `{{`, `undefined`, `NaN`) | blocker |
| Content | Values of `pending`/`conflict`/`rejected` facts appear on the page | blocker |
| Content | Numeric claims (e.g. `20+ 年`, `500 家客户`, `46 countries`, `99.8%`) not matching any published fact `display`/`value` | warning — review manually; confirm or remove |
| SEO basics | `<title>`, meta description, single `<h1>`, `lang`, canonical | blocker if missing |
| SEO lengths | Width-weighted length: title ≤ 60 units, description ≤ 155 units (CJK glyph = 2, Latin = 1) — i.e. ≈30 CJK / 60 Latin chars and ≈80 CJK / 155 Latin chars | warning |
| SEO media | `og:image` present, returns 200, `Content-Type: image/*` | non-200: blocker; missing or wrong type: warning |
| SEO i18n | `hreflang` set is self-referencing, targets return 200, and each target links back | non-200 target: blocker; missing self-ref or no reciprocal: warning |
| GEO & schema | Valid `application/ld+json` JSON-LD on every page; `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and `/sitemap-index.xml` return HTTP 200 without `example.com` or placeholders | invalid JSON-LD or placeholder in `robots.txt`/`llms.txt`: blocker; missing endpoint or JSON-LD: warning |
| GEO schema semantics | Every node has `@type`; `Organization` has `name`; `FAQPage` questions **and answers are visible on the page**; `Article` has `headline`/`dateModified`/`author`; `BreadcrumbList` positions are sequential; no fabricated `aggregateRating` | missing `@type`/`name`/`headline`, FAQ not visible, fabricated rating: blocker; missing optional entity signals: warning |
| GEO llms & sitemap | Every URL in `/llms.txt` and `/llms-full.txt` returns 200; no unresolved `[slug]` placeholders; `/sitemap-index.xml` is valid XML with `<loc>` entries | blocker (broken llms URL / placeholder) / warning (invalid sitemap XML) |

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

## 4. Deliver
Attach `verification/report.md` and key screenshots. State remaining warnings and why they are
accepted, plus the hidden sections caused by pending facts.
