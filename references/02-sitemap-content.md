# P2 · Sitemap & Content Plan (Manufacturing Export)

Goal: decide which pages exist, what each page must make the overseas buyer do, and which facts
each section stands on. Output: `.site-brief/sitemap.md` (from
[templates/sitemap.template.md](../templates/sitemap.template.md)) and `.site-brief/content/<page>.md`.

## 1. Start from the buyer, not the org chart

Write down (in `sitemap.md` header):
- **Buying committee**: who visits from the target export market — design/R&D engineer, procurement
  manager, plant/maintenance lead, distributor or importer, compliance/quality auditor — and what
  each needs to see to move forward (specs, certifications, factory evidence, export terms, cases,
  quote path).
- **Primary conversion**: one action (Request a Quote / RFQ, OEM/ODM inquiry, sample request,
  distributor application). Secondary: catalog/spec download, contact.
- **Trust gaps**: what a skeptical overseas buyer would doubt ("is this a real factory or a trading
  company?", "can they make to our drawing?", "do they hold CE/UL?", "what is MOQ and lead time?",
  "can they handle our Incoterms and packaging?") and the proof fact that answers each.
- **Language plan**: default English-only. List confirmed optional target languages (e.g. `de`, `es`,
  `fr`, `ar`, `ru`) and who will review translations. Chinese is the working/client-review language,
  not a shipped locale unless Chinese-speaking buyers are an explicit target.

## 2. Page catalog (pick by goal; fewer, stronger pages beat a big tree)

| Page | Include when | Core sections |
|---|---|---|
| Home | always | value proposition, product lines, proof strip (metrics/certs/markets), capability/process, featured application, CTA |
| Products / Solutions (index + detail) | product lines exist | application → product model, spec table, materials/options, certs, related applications, RFQ CTA |
| Capabilities / Manufacturing | factory or OEM/ODM positioning | processes, equipment, capacity, QC process, in-house vs outsourced (verified only) |
| Quality & Certifications | certs or QC exist | certificate names/numbers/scope/validity, test equipment, inspection flow, downloadable cert list |
| OEM / ODM | custom manufacturing offered | customization scope, drawing/DFM process, tooling/MOQ, NDA/IP note, sample → production flow |
| Industries / Applications | sells into ≥2 verticals | per-industry pain, fit, case |
| Cases / Projects | ≥2 publishable cases | challenge, approach, result (verified numbers only) |
| About / Factory | always | story, timeline (verified years), factory locations, leadership (permission), certifications |
| Resources | catalogs, drawings, datasheets exist | downloadable assets with gating decision |
| Careers | hiring is a goal | — |
| Contact / RFQ | always | form, sales email, phone/WhatsApp, address, timezone/response-time promise (client_confirmed) |
| Legal | always | privacy, terms, cookie notice if tracking |

### High-citation pages (GEO priority — these are what AI answer engines actually quote)

Traditional corporate page trees are almost never cited by ChatGPT / Perplexity / Gemini / Copilot /
DeepSeek. The pages below are. Add them when the fact base supports them, and treat them as
first-class pages, not blog posts.

| Page type | Include when | Why AI cites it |
|---|---|---|
| Selection guide (how to choose / model selector) | ≥2 product lines or ≥3 grades/models | Answers a decision question with explicit criteria; the #1 cited B2B page type |
| Comparison page (A vs B) | two materials, grades, standards, or process routes are genuinely comparable | Matches "X vs Y" buyer queries verbatim |
| Spec / parameter hub | products are parameter-dense | Gives AI a structured `<table>` it can quote without hallucinating |
| Industry / application page | sells into ≥2 verticals with distinct requirements | Answers "for <industry>" queries with application-specific constraints |
| FAQ center | ≥8 real procurement/engineering questions | Direct Q&A pairs map 1:1 to AI answer formats |
| Standards / certification explainer | the company holds certs buyers must understand | Captures "what does <cert> mean for <application>" queries |

Do not create pages whose core sections depend mostly on `pending` facts — list them as
"blocked" instead.

## 3. Per-page spec (in `content/<page>.md`)

```md
# /products/liquid-cooling-unit
Goal: engineer qualifies product range → requests quote
Primary CTA: Request a quote (→ /contact/?type=rfq&product=liquid-cooling-unit)
SEO: title ≤ 60 Latin chars, meta description ≤ 155 Latin chars, H1, primary keyword
GEO summary (answer-first, 1–2 sentences naming the company + concrete facts):
  "Example Thermal Systems manufactures liquid-cooling units for data centers and power
   electronics, holds ISO 9001:2015 certification and exports to 12 countries."
Schema: Product + BreadcrumbList + FAQPage

## Sections
1. Hero — headline (≤ 8 EN words), subline, primary CTA
   facts: [[fact:offer.liquid_cooling_units]]
2. Specs — semantic HTML <table> from client spec sheet (no text-in-image)
   facts: [[fact:offer.liquid_cooling_units.specs]]
3. Certifications — [[fact:proof.cert.iso9001]] [[fact:proof.cert.ce]]
4. Buyer FAQ — 3–5 real procurement/engineering questions answered from verified facts
...
## Gaps
- Pressure rating range: pending (asked client 2026-12-07)
```

Copy rules:
- Any claim with a number, year, country count, client, certificate, capacity, MOQ or lead time
  must carry a `[[fact:id]]` tag.
- Use the fact's `display` string verbatim for numbers.
- No superlatives without a verified source ("leading", "No.1", "best-in-class" ⇒ remove or source
  it). For any Chinese-language page or source, also respect 《广告法》 absolute-term restrictions.
- Specific beats generic: "ISO 9001:2015 certified (cert. no. …, valid to 2027-05)" over
  "strict quality control".
- **No derived numbers**: an answer may reuse a fact verbatim, but must not do arithmetic on it
  (“1 MW ≈ 8 units + 12 m²”) unless the derived figure is itself a confirmed fact with its assumption
  stated. Qualitative guidance is preferred.
- **English-first copy**: write export-facing copy in natural English for overseas buyers, not
  literal translation from Chinese brochures. Stipulate the locale map only after the English base
  is approved. Numbers must match across locales.

### 3.1 UI-Ready Copy Tightening & Slot Budgets (Before Visual Design)
AI-generated B2B pages look stiff not because of CSS, but because verbose brochure copy crowds out
typography and whitespace. Before handing `content/<page>.md` to P3, tighten every section into
**UI-ready copy**:
- **Strip generic filler**: Delete hollow corporate padding ("dedicated to providing comprehensive
  solutions", "committed to excellence", "world-class manufacturer") and repeated points across
  adjacent sections. Keep only concrete objects, actions, verified figures, and buyer evidence.
- **Enforce slot budgets** (hard ceiling unless the section is a long-form guide/FAQ):
  - Hero H1: ≤ 8 EN words (or ≤ 14 CJK chars if a CJK locale exists)
  - Hero subline: 1–2 sentences (≤ 24 EN words)
  - Section intro: ≤ 2 lines (≤ 30 EN words)
  - Card / bento tile body: ≤ 2 lines (≤ 22 EN words)
  - Metric label: ≤ 5 EN words
- **No adjacent-section repetition**: Never echo the exact same 3–4 facts in consecutive sections
  (e.g. Hero spec card and the immediately following Metrics band must carry distinct signals: Hero
  for positioning/core credentials, Metrics band for quantitative scale/capacity; on Contact pages,
  show email/phone/address in **one** primary block instead of repeating them 3–4 times).
- **Chronological process steps**: Process/delivery timelines (`ProcessRail`) must follow real buyer
  chronology from first touch to delivery (e.g., Inquiry / Spec review → DFM & sample → Approval →
  Mass production → Inspection → Shipment), never putting initial assessment after production.
- **Strict P2 boundary**: Do **not** decide layout grids, visual styles, colors, motion, or HTML
  markup in `content/<page>.md`. Focus strictly on buyer task, narrative order, verified facts,
  and UI-ready copy density.

## 4. Search terms & AI prompt-intent mapping (do this before writing any copy)

A sitemap derived only from buyer personas misses the actual queries. Before drafting content,
build this mapping in `sitemap.md`. It is the single highest-leverage GEO step in the whole skill.

### 4.1 Collect the term set
1. **Buyer search terms** — what an overseas procurement engineer types into Google / Bing / market
   places. Collect from: the client's sales team's objection log, trade-show questions, existing
   site search data, competitor pages, and industry-standard terminology (standards, material
   grades, model prefixes, certification names).
2. **AI prompt intents** — how the same buyer phrases it to ChatGPT / Perplexity / Gemini / Copilot.
   These are longer, more conversational, and usually ask for a recommendation or comparison.
3. **Entity terms** — the exact strings that must appear identically everywhere: legal name, brand
   name, core category, certificate designations, model numbers.

### 4.2 Map terms to pages
| Term / prompt | Intent | Target page | Answer-first sentence (must be on that page) | Fact IDs |
|---|---|---|---|---|
| industrial valve manufacturer China | commercial investigation | / | "Example Valve Co. manufactures industrial valves in Ningbo, China, holds ISO 9001:2015 and exports to 12 countries." | [[fact:company.positioning]] [[fact:proof.cert.iso9001]] |
| 304 vs 316L valve which is better | comparison | /compare/304-vs-316l | "316L contains molybdenum for better chloride corrosion resistance; 304 is lower cost." | [[fact:offer.material.316l]] |
| what ISO 9001 means for a supplier | standards explainer | /quality/certifications | "ISO 9001:2015 certifies the quality management system covering design and production." | [[fact:proof.cert.iso9001]] |
| OEM custom metal parts supplier | commercial | /oem-odm | "Example works from customer drawings, offers DFM review and tooling, MOQ 500 pcs." | [[fact:offer.oem_odm]] [[fact:commercial.moq]] |

Rules:
- One primary intent per page. If two intents compete for one page, split the page.
- Every high-value term needs a target page; a term with no page is a content gap, not a
  keyword to stuff into an unrelated page.
- Never invent search volume. If no data is available, mark intent by judgment and say so.
- **Answer-first sentence** must be self-contained and name the company or the product, not
  "we", so RAG chunks stay attributable out of context.
- Plan optional target-language equivalents only for confirmed locales; do not stuff English
  keywords into translated pages.

## 5. SEO & GEO content design

Design every key page to be both search-engine indexable (SEO) and cleanly citable by AI answer
engines (GEO: ChatGPT Search, Perplexity, Gemini, Copilot, DeepSeek):

- **Answer-first summary**: Put a 1–2 sentence self-contained factual summary near the top of each
  core page (Home, Products, Capabilities, Quality, About). Always name the company explicitly
  instead of using vague pronouns ("we"), so RAG chunks remain attributable out of context.
- **Structured, crawlable specs**: Present technical parameters, capacity, materials,
  certifications, MOQ/lead time and comparison matrices in semantic HTML `<table>` or `<dl>` —
  never baked into images or hidden behind JS-only tabs.
- **Buyer-intent FAQ**: Add 3–6 concrete Q&As on Home and key Product/Capability pages covering
  what overseas buyers ask AI (MOQ, lead time, customization/OEM, certifications, Incoterms,
  shipping ports, sample policy, warranty, service regions). Every answer must trace to `facts.json`.
- **Entity consistency**: Keep legal name, brand name, core category, certificate names and metric
  phrasing identical across pages, JSON-LD, `/llms.txt`, and external profiles (`sameAs` links).
- **Topic-focused URLs & internal linking**: One clear search intent per page; link related
  products, industries, certifications and cases with descriptive anchor text (never "Learn more"
  / "点击这里").
- **Multilingual routing**: English is canonical at `/`. Optional target-market languages use
  prefixed paths (`/de/`, `/es/`, `/fr/`, `/ar/`, `/ru/`, ...) with reciprocal `hreflang`. Only
  ship a locale after human/qualified review; no untranslated CJK leaks into English/Latin pages.
- **Factory & product media**: Pages that prove manufacturing credibility need real facility,
  process, product, QC or packaging photography registered in `assets.json` — not logo-only pages.

## 6. Navigation, IA & Rebuild 301 Redirects
- ≤ 7 top-level nav items; CTA button separate from nav ("Request a Quote"), visible on every page.
- Every page reachable in ≤ 2 clicks from Home; footer repeats key links + legal + contact + trade
  terms (MOQ, lead time, certifications).
- URL slugs: lowercase, hyphenated, English even on non-English locale routes (unless client
  requires otherwise).
- **Redesign / Rebuild 301 Redirect Map (Mandatory when replacing an existing site)**: Inventory
  the legacy site's indexed URLs (from its current sitemap or nav) and map every changed or retired
  slug to its new target URL in `sitemap.md` (`Legacy URL → New URL (301)`). In P4, emit those rules
  into `public/_redirects` (Cloudflare Static Assets native format, e.g. `/about-us/ /about/ 301`)
  so existing rankings and backlinks are preserved.

## 7. Gate 2 checklist (present to user, then stop)
- [ ] Language plan: English default; optional target locales listed with reviewer
- [ ] Sitemap tree + which pages are blocked and why
- [ ] Search-term & AI prompt-intent mapping table (§4), with a target page per high-value term
- [ ] High-citation page types considered (selection guide / comparison / spec hub / industry /
      standards explainer / FAQ center)
- [ ] Primary CTA per page and where it leads
- [ ] Section list per page with fact tags, GEO answer-first summary, and FAQ plan
- [ ] AI crawler policy: search/citation bots allowed, training bots blocked by default. Ask explicitly about
      `Google-Extended` (`allowGeminiGrounding`): blocking it also stops Gemini from quoting the site
- [ ] Product list with category, model code and spec sheet per product (becomes `src/content/products/`)
- [ ] Content gaps and owners (who provides what: spec sheets, cert scans, factory photos)
- [ ] SEO title/description (60/155 Latin; CJK optional 30/80) + planned JSON-LD schema type per page
