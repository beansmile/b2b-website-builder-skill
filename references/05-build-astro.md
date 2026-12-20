# P4 · Build (Astro + Tailwind)

Goal: implement the approved manufacturing-export sitemap (English default), UI-ready content,
frozen `DESIGN.md` / `tokens.css`, `.site-brief/ui-architecture/<page>.md` (section throughline,
visual anchors, and Motion Intent), and motion budget — nothing more.

## 1. Scaffold (in the project root, alongside `.site-brief/`)
```bash
npm create astro@latest . -- --template minimal --typescript strict --install --no-git --yes
npx astro add tailwind --yes      # Tailwind v4 via @tailwindcss/vite
npx astro add sitemap --yes       # needs `site` set in astro.config
npm install -D wrangler           # for P6 Cloudflare deployment
```
Then copy the starter files from [templates/astro/](../templates/astro/) into the project root
(`src/styles/global.css`, `src/scripts/reveal.ts`, `src/scripts/rfq.ts`,
`src/layouts/BaseLayout.astro`, `src/components/Header.astro`, `src/components/Footer.astro`,
`src/components/RfqForm.astro`, `src/components/FaqSection.astro`, `src/components/SpecSelector.astro`,
`src/components/Seo.astro`, `src/components/Fact.astro`,
`src/sections/ArtPlate.astro`, `src/sections/HeroSpec.astro`, `src/sections/HeroEditorial.astro`,
`src/sections/HeroCarousel.astro`, `src/sections/HeroVideo.astro`, `src/sections/HeroImageOverlay.astro`,
`src/sections/HeroIndex.astro`, `src/sections/ImageSplit.astro`, `src/sections/ImageBand.astro`,
`src/sections/HorizontalRail.astro`, `src/sections/PinnedStory.astro`, `src/sections/SplitCompare.astro`,
`src/sections/DashboardPanel.astro`,
`src/sections/ProofBand.astro`, `src/sections/CapabilityBento.astro`, `src/sections/ProcessRail.astro`,
`src/sections/SpecTable.astro`, `src/sections/DarkStatement.astro`, `src/sections/EditorialSplit.astro`,
`src/sections/GalleryStagger.astro`, `src/sections/TrustWall.astro`, `src/sections/ProjectIndex.astro`,
`src/sections/CtaClose.astro`,
`src/lib/facts.ts`, `src/lib/llms.ts`, `src/lib/robots.ts`, `src/pages/llms.txt.ts`,`src/pages/llms.[locale].txt.ts`, `src/pages/llms-full.txt.ts`, `src/pages/robots.txt.ts`,
`src/styles/fonts.css`, `public/logo.svg`, `public/logo-light.svg` (overlay header), `public/favicon.svg`, `public/og-image.png`,
`public/fonts/*` (self-hosted Latin faces + OFL), `public/_headers`, `wrangler.jsonc`), and replace the `@theme` +
`:root` blocks in `global.css` with the frozen
`.site-brief/tokens.css` (or `@import "../../.site-brief/tokens.css";`). Both files declare the
same token names, so no utility class should lose its variable after the swap. Treat the shipped
sections as **optional reference blocks**, not a closed kit. The approved direction may require a
new section component: write it in `src/sections/` with the same token contract, `data-composition`,
responsive rules, and a11y semantics. Do not write bare wireframe HTML; compose the page in the
order recorded in `design-genome.json`. `templates/pages/` is a worked example, not a page contract.
Change at least five structural axes (family, hero, rhythm, grid, geometry, surface sequence, proof
device, media treatment, nav, footer) plus one signature detail before shipping — colour/font swaps
do not count.

**Optional non-linear reference modules (not a required kit):**
`HeroIndex`, `HorizontalRail`, `PinnedStory`, `SplitCompare`, `DashboardPanel`.
They are examples of compositions that break the stacked-band default. If the direction needs a
different structure (e.g. a draggable before/after, a map canvas, a full-screen product configurator),
write a new component rather than flattening the design to these five.

### 1.5 Compose the page from the genome (do not copy a finished page)
> Note: sample copy inside `templates/pages/*` is Chinese to exercise CJK/LTR edge cases and is illustrative only. Default export sites ship reviewed English copy with `lang="en"`; translate or replace all sample copy from `facts.json`.

Use [templates/pages/](../templates/pages/) as **worked examples only** (`home-industrial` for
precision manufacturing / equipment, `home-atelier` for furniture / building materials / design-led
consumer goods, `home-export` for OEM/ODM export factories, `home-image-led` for carousel / video /
overlay heroes when real factory photography exists; `product-detail` and `about` for inner pages). Your layout comes from
`.site-brief/design-genome.json` and `ui-architecture/<page>.md`, not from the example's order.

- Do **not** copy the recipe's import list or section order. Compose the page from the shipped
  sections **or new components you write**, in the order recorded in `design-genome.json`.
- New components are first-class: create `src/sections/<Name>.astro`, set its `data-composition`,
  use the frozen tokens, add mobile rules, and register the composition in
  `ui-architecture/<page>.md`. A tile that needs a new component is not a failed tile.
- Change at least **five structural axes** (hero, rhythm, grid, surface sequence, proof device,
  media treatment, nav) plus one signature detail. Brand colour and font swap are cosmetic and do
  not count.
- Replace every block marked `DEMO_COPY` and every demo sentence with client copy and verified
  facts. Run `check_design_variation.mjs`; a recipe-order clone fails N1/N2.
- Never ship a recipe verbatim. If the page still reads like `home-atelier.astro` with new colours,
  the build is rejected.

When the client supplies usable photography or video, lead with an image-led hero instead of a
text-only one: `HeroCarousel` (2–4 flagship images), `HeroVideo` (muted factory/process loop with
poster + pause control), or `HeroImageOverlay` (one bottom-anchored image with copy over it). Add at
least one `ImageSplit` and one `ImageBand` further down. With no usable assets, keep the SVG/data/
ArtPlate strategy from `03-visual-direction.md §6`; never substitute stock photos for the client's
real facility or people.

For **images**, register every file under `public/images/` in `.site-brief/assets.json` (from
`templates/assets.template.json`) with `status`, `source`, `license`, `isRealClientAsset`,
`consent`, and `alt`, then validate with `node <skill>/scripts/check_assets.mjs .site-brief/assets.json --public public`.
Never reuse the same image file with conflicting `alt` descriptions for different products/projects,
and remove any unused placeholder files from `public/images/` before building.

For **site rebuilds / redesigns**, emit the P2 legacy URL mapping into `public/_redirects`
(Cloudflare Static Assets native 301 rules, e.g. `/about-us/ /about/ 301`).

Optionally copy `src/data/pages.template.json` to `src/data/pages.json` and fill one summary per
page from `.site-brief/sitemap.md`. This is what gives `/llms.txt` a one-line description per
page, per-locale URLs, and an explicit `noindex` opt-out.

Set `site: 'https://<primary-domain>'` in `astro.config.mjs`. `/robots.txt` is generated from that
origin by `src/pages/robots.txt.ts`; copy `src/data/robots.template.json` to `src/data/robots.json`
only if the client wants a different AI-crawler policy.

If the client has not supplied a `1200×630` Open Graph image, generate a brand-consistent
`public/og-image.png` from `.site-brief/facts.json` + `.site-brief/tokens.css`:
```bash
node <skill>/scripts/generate_og.mjs --facts .site-brief/facts.json --tokens .site-brief/tokens.css --out public/og-image.png
```

## 2. Data layer: facts only through `company.json`
```bash
node <skill>/scripts/check_facts.mjs .site-brief/facts.json --export src/data/company.json
```
- Export includes only `verified` / `client_confirmed` facts; it fails on schema errors.
- Read facts via `src/lib/facts.ts` → `fact('proof.metric.countries_served')` or
  `factDisplay('proof.metric.countries_served', lang)`. Missing ID ⇒ `undefined` ⇒ the component
  **renders nothing** (sections must degrade gracefully).
- `<Fact id="..." lang={lang} />` renders the localized `display` string; never type company numbers
  into templates.
- Re-run the export whenever `facts.json` changes.

## 3. Structure
```
src/
  data/company.json        # generated, do not edit
  data/pages.json          # optional: per-page summaries / locale URLs / noindex for llms.txt
  data/robots.json         # optional: AI-crawler policy; /robots.txt is generated from it
  lib/facts.ts
  lib/llms.ts              # route discovery + llms.txt / llms-full.txt builders
  lib/robots.ts            # robots.txt policy builder
  layouts/BaseLayout.astro # html lang, skip link, header/footer, Seo, reveal script
  components/              # Header, Footer, RfqForm, FaqSection, SpecSelector, Seo, Fact
  sections/                # 13 composition components (hero, proof, bento, table, gallery…)
  pages/                   # one file per sitemap entry; start from templates/pages/
public/                    # logo.svg, favicon.svg, og-image.png (1200x630), fonts/ (self-hosted Latin), _headers
worker/rfq.ts              # only when the client has no backend (see 07-deploy-cloudflare.md §5)
```

## 4. Requirements checklist
- **Language**: English is the default shipped locale at `/`; optional target languages use
  prefixed routes (`/de/`, `/es/`, `/fr/`, `/ar/`, ...) with reciprocal `hreflang`. Only ship a
  locale after qualified review — never ship unreviewed machine translation. Chinese is the
  internal/client-review draft unless explicitly targeted.
- **Semantics**: one `<h1>` per page, ordered headings, landmarks (`header/nav/main/footer`),
  skip link to `#main`, correct `lang` attribute (`en`, or the target locale code).
- **Top-level sections**: keep each page section as a direct `<main>` child. If you need an anchor id,
  insert a zero-height `<span id="...">` instead of wrapping the section in a `<div>` — the aesthetic
  gate measures top-level section compositions, and wrappers historically hid 6 of 8 sections. (The
  checker now tolerates div wrappers, but the flat structure is still the house style.)
- **Visible numbers are claims**: every number in copy, tables, FAQ answers **and decorative SVG
  text** must trace to a `facts.json` entry. Do not put unsourced dimensions/efficiencies in a
  drawing; do not do arithmetic in an FAQ answer (e.g. “1 MWh ≈ 5 cabinets + 12–15 m²”) unless the
  derived value is added as a fact with its assumption. Verifiers flag these as unbacked claims.
- **CTA text contrast**: the accent fill is not automatically a white-text surface. For a light/lime
  accent, set the button text to a dark ink token and re-check with axe; never assume `#fff`.
- **Images**: Explicit `width`/`height` and meaningful `alt` (decorative ⇒ `alt=""`), hero image
  `loading="eager" fetchpriority="high"`, below-the-fold images `loading="lazy" decoding="async"`.
  Prefer `astro:assets` `<Image>` (from `src/assets/`) for automatic WebP/AVIF & responsive resizing;
  if serving static files from `public/images/` (registered in `.site-brief/assets.json` and used by
  the starter components), pre-optimize them to WebP/JPEG (hero ≤ 200KB, gallery ≤ 120KB) so mobile
  Lighthouse and `check_assets.mjs` stay clean.
- **Fonts**: self-hosted Latin variable faces ship in `public/fonts/` (`inter-latin-var.woff2`,
  `inter-tight-latin-var.woff2`, OFL licence) and are declared in `src/styles/fonts.css`; keep
  them and preload both in `BaseLayout.astro`. For an optional CJK/Korean/Japanese/Arabic locale,
  use a reviewed self-hosted face or the system stack; a subsetted CJK display face meets
  `03-visual-direction.md` §7 (≤ 60KB per weight, self-hosted `woff2`). Never reference a font
  family that is not either self-hosted or present in the system stack.
- **Icons**: one set only (Lucide by default), 1.5px stroke, `currentColor`, `aria-hidden="true"`
  when decorative. No emoji, no mixed sets, no raster icons.
- **Layout rhythm**: follow the composition vocabulary in `03-visual-direction.md` §5 — never two
  consecutive sections with the same composition, at most one card grid per page, at least one
  dark-surface section and one hairline/data treatment per page.
- **Forms** (RFQ / OEM inquiry): visible `<label>` per field, `required` + native validation,
  clear error messages, success state, honeypot field for spam, privacy consent checkbox if
  collecting personal data. Ask for the buyer essentials: name, company, country, email, product /
  model, quantity, message (keep optional fields optional). Wire to the client's endpoint (own
  API/CRM, Formspree, or the bundled Cloudflare Worker `worker/rfq.ts` + Turnstile + email/webhook
  when the client has no backend); never leave `action="#"`. If the Worker option is chosen, follow
  `07-deploy-cloudflare.md` §5 — a static-only deploy cannot receive submissions.
- **SEO**: per-page English title/description from `sitemap.md` (Latin ≤ 60/155 chars; CJK locale
  ≤ 30/80), canonical, `hreflang` alternates for optional multilingual sites (self-referencing +
  reciprocal), OG/Twitter tags with a real `og:image` file, `sitemap-index.xml`, `robots.txt`.
- **GEO (AI search readiness)**:
  - **Static HTML first**: all copy, spec tables, and FAQs render in static HTML with zero JS
    required to read them.
  - **Structured data (JSON-LD)**: `Organization` (with verified `sameAs` official profiles,
    `knowsAbout`, `areaServed`, `address`, `hasCredential`) and `WebSite` on all pages, plus
    page-level `BreadcrumbList`, `FAQPage`, `Article` (with `dateModified` + `author`), and
    `Product` / `Service` via `<BaseLayout product={...} service={...} />` — populated strictly
    from `company.json` (never fabricate `aggregateRating` or `offers.price`).
    Pass the **same** `FaqItem[]` array to `<BaseLayout faq={...} />` and `<FaqSection items={...} />`
    so `FAQPage` JSON-LD and visible DOM stay 100% identical.
  - **`/llms.txt`** (+ `/llms.<locale>.txt` per language, + `/llms-full.txt`): generated at build
    time by `src/lib/llms.ts` from `company.json`, the real route set (including every
    `getStaticPaths()` path on dynamic routes), and the optional `src/data/pages.json` manifest.
    `noindex` pages are excluded automatically.
  - **`/robots.txt`**: generated at build time by `src/pages/robots.txt.ts` from the real site
    origin + optional `src/data/robots.json` policy (copy `templates/astro/src/data/robots.template.json`).
    Default policy: search engines and AI **search/citation** crawlers allowed; AI **training**
    crawlers (`GPTBot`, `Google-Extended`, `ClaudeBot`, `CCBot`…) disallowed. Flip
    `allowAiTraining` only with explicit client consent, and record that decision in `decisions.md`.
    The starter never ships a placeholder domain.
- **English root & optional locale routing**: Ship English at `/` by default — no redirect needed.
  If the client chooses prefixed routes (`/en/`, `/de/`, ...), **never** use `Astro.redirect()`
  inside a static `src/pages/index.astro` (Astro static mode cannot emit HTTP 301 and malformed
  frontmatter leaks source text into `/`). Use `public/_redirects` (`/ /en/ 302`) plus a minimal
  HTML `<meta http-equiv="refresh" content="0;url=/en/">` + canonical link fallback, and pass
  explicit `homeHref={`/${locale}/`}` (and `localeLinks` when ≥ 3 languages) to `<Header>`.
  Workers Static Assets parses `_redirects` natively (301/302/303/307/308, splats, placeholders);
  it does **not** support query-string matching, 404 rewrites, or redirects for Worker-served routes,
  and caps at 2,000 static + 100 dynamic rules. See `07-deploy-cloudflare.md` §2.
- **Visual assets & SVG surface contrast**: Physical-product / manufacturing sites must not ship
  photo-free pages (only logo + line SVGs); collect or fetch real client/factory/product photos in P1/P3
  and register them in `.site-brief/assets.json`. Any custom inline SVG placed in `<HeroSpec slot="drawing">`
  must use `var(--panel-ink)`, `var(--panel-accent)`, and `var(--panel-line)` (never `--color-ink-on-dark`
  inside light `editorial`/`product` panels).
- **Eyebrow restraint (all locales)**: never paste decorative ALL-CAPS English preset eyebrows
  (e.g. `RESEARCH NOTE · ...`, `PRODUCT SHOWCASE`) above every heading; cap eyebrows at ≤ 2–3 per
  page and localize them only for confirmed non-English locales.
- **Cloudflare config**: configure `wrangler.jsonc` (`assets.directory = "./dist"`) and optional
  `public/_headers`; do **not** deploy yet (deployment waits for P5 + Gate 4 authorization).
- **Chinese-market exception**: only if the client explicitly targets mainland China or hosts
  there, add ICP 备案号 in the footer linking to beian.miit.gov.cn and avoid Google Fonts/Maps
  (self-host fonts, use AMap/Baidu or a static map image). Do not add ICP by default to an export site.
- **Motion**: only `data-reveal` + token durations per 04-motion.md.
- **Performance budget**: JS ≤ 50KB gz per page (excluding analytics), LCP image ≤ 200KB, no
  render-blocking third-party scripts.

## 5. Before handing to P5
```bash
npm run build   # must pass with zero errors
grep -rnE "TODO|Lorem|PENDING|待确认|\{\{" src/ public/ || echo "clean"
grep -rn "DEMO_COPY" src/ || echo "demo copy clean"
# Verify Gate 3 token freeze: no hard-coded hex colors outside global.css
grep -rnE "#[0-9a-fA-F]{3,8}\b" src/ --exclude="global.css" || echo "tokens clean"
# Verify no unresolved dynamic route leaked into llms.txt
grep -nE "\[(\.\.\.)?[a-z0-9_-]+\]" dist/llms.txt dist/llms-full.txt || echo "llms routes clean"
```

Then run P4.5 (not P5 yet):
```bash
node <skill>/scripts/check_aesthetics.mjs --url http://localhost:4321 \
  --start "npm run preview" --out .site-brief/design-review --pages /,/products/,/about/
```
Open the screenshots, fill `design-review/record.md`, fix hard blockers, and re-run. Do not hand a
page with aesthetic blockers to P5.
