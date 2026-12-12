# P2 · Sitemap & Content Plan

Goal: decide which pages exist, what each page must make the visitor do, and which facts each
section stands on. Output: `.site-brief/sitemap.md` (from
[templates/sitemap.template.md](../templates/sitemap.template.md)) and `.site-brief/content/<page>.md`.

## 1. Start from the buyer, not the org chart

Write down (in `sitemap.md` header):
- **Buying committee**: who visits (engineer / procurement / owner / distributor) and what each needs
  to see to move forward (specs, certs, capacity, references, price-request path).
- **Primary conversion**: one action (RFQ form, sample request, consultation booking, distributor
  application). Secondary: download catalog, contact.
- **Trust gaps**: what a skeptical buyer would doubt; map each to a proof fact.

## 2. Page catalog (pick by goal; fewer, stronger pages beat a big tree)

| Page | Include when | Core sections |
|---|---|---|
| Home | always | value proposition, offer overview, proof strip (metrics/certs/clients), process or capability, featured case, CTA |
| Products / Solutions (index + detail) | multiple lines | problem → solution, specs table, applications, related cases, RFQ CTA |
| Industries / Applications | sells into ≥2 verticals | per-industry pain, fit, case |
| Capabilities / Manufacturing | manufacturer / OEM / ODM | facilities, equipment, QC process, capacity (verified only) |
| Cases / Customers | ≥2 publishable cases | challenge, approach, result (verified numbers only) |
| About | always | story, timeline (verified years), leadership (permission), certifications |
| Resources | catalogs, datasheets, whitepapers exist | downloadable assets with gating decision |
| Careers | hiring is a goal | — |
| Contact / RFQ | always | form, channels, addresses, map, response-time promise (client_confirmed) |
| Legal | always | privacy, terms, cookie notice if tracking |

### High-citation pages (GEO priority — these are what AI answer engines actually quote)

Traditional corporate page trees are almost never cited by ChatGPT / Perplexity / Doubao /
DeepSeek. The pages below are. Add them when the fact base supports them, and treat them as
first-class pages, not blog posts.

| Page type | Include when | Why AI cites it |
|---|---|---|
| Selection guide (如何选型 / how to choose) | ≥2 product lines or ≥3 grades/models | Answers a decision question with explicit criteria; the #1 cited B2B page type |
| Comparison page (A vs B) | two materials, grades, standards, or process routes are genuinely comparable | Matches "X 和 Y 哪个好" queries verbatim |
| Spec / parameter hub | products are parameter-dense | Gives AI a structured `<table>` it can quote without hallucinating |
| Industry solution page | sells into ≥2 verticals with distinct requirements | Answers "for <industry>" queries with industry-specific constraints |
| FAQ center | ≥8 real procurement/engineering questions | Direct Q&A pairs map 1:1 to AI answer formats |
| Standards / certification explainer | the company holds certs buyers must understand | Captures "what does <cert> mean for <application>" queries |

Do not create pages whose core sections depend mostly on `pending` facts — list them as
"blocked" instead.

## 3. Per-page spec (in `content/<page>.md`)

```md
# /products/industrial-valves
Goal: engineer qualifies product → requests quote
Primary CTA: 获取报价 (→ /contact?type=rfq&product=industrial-valves)
SEO: title ≤ 30 CJK chars / ≤ 60 Latin chars (width-weighted: CJK counts 2), description ≤ 80 CJK / ≤ 155 Latin chars, H1, primary keyword
GEO summary (answer-first, 1–2 sentences naming the company + concrete facts):
  "示例工业科技有限公司提供工业阀门系列，通过 ISO 9001:2015 认证，适用于化工与能源流体控制。"
Schema: Product + BreadcrumbList + FAQPage

## Sections
1. Hero — headline (≤ 14 CJK chars / ≤ 8 EN words), subline, CTA
   facts: [[fact:offer.line.valves]]
2. Specs — semantic HTML <table> from client spec sheet (no text-in-image)
   facts: [[fact:offer.valves.specs]]
3. Certifications — [[fact:proof.cert.iso9001]] [[fact:proof.cert.api6d]]
4. Buyer FAQ — 3–5 real procurement/engineering questions answered from verified facts
...
## Gaps
- Pressure rating range: pending (asked client 2026-12-07)
```

Copy rules:
- Any claim with a number, year, client, certificate, or award must carry a `[[fact:id]]` tag.
- Use the fact's `display` string verbatim for numbers.
- No superlatives without a verified source ("领先", "第一", "best-in-class" ⇒ remove or source it).
  For CN sites, also respect 《广告法》 absolute-term restrictions (最, 第一, 国家级, 顶级…).
- Specific beats generic: "ISO 9001:2015 认证（证书号 …）" over "严格质量体系".
- **No derived numbers**: an answer may reuse a fact verbatim, but must not do arithmetic on it
  (“1 MWh ≈ 5 台柜 + 12–15 m²”) unless the derived figure is itself a confirmed fact with its
  assumption stated. Qualitative guidance (“实际组数取决于并机方案，勘察时确认”) is preferred.
- Bilingual sites: plan both languages per section; numbers must match across languages.

### 3.1 UI-Ready Copy Tightening & Slot Budgets (Before Visual Design)
AI-generated B2B pages often look stiff not because of CSS, but because verbose brochure copy
crowds out typography and whitespace. Before handing `content/<page>.md` to P3, tighten every
section into **UI-ready copy**:
- **Strip generic filler**: Delete hollow corporate padding ("dedicated to providing comprehensive
  solutions", "committed to excellence", "赋能千行百业") and repeated points across adjacent
  sections. Keep only concrete objects, actions, verified figures, and buyer evidence.
- **Enforce slot budgets** (hard ceiling unless the section is a long-form guide/FAQ):
  - Hero H1: ≤ 8 EN words / ≤ 14 CJK chars
  - Hero subline: 1–2 sentences (≤ 24 EN words / ≤ 45 CJK chars)
  - Section intro: ≤ 2 lines (≤ 30 EN words / ≤ 55 CJK chars)
  - Card / bento tile body: ≤ 2 lines (≤ 22 EN words / ≤ 40 CJK chars)
  - Metric label: ≤ 5 EN words / ≤ 10 CJK chars
- **No adjacent-section repetition**: Never echo the exact same 3–4 facts in consecutive sections
  (e.g., Hero spec card and the immediately following Metrics band must carry distinct signals: Hero
  for positioning/core credentials, Metrics band for quantitative scale/capacity; on Contact pages,
  show phone/email/address in **one** primary block instead of repeating them 3–4 times).
- **Chronological process steps**: Process/delivery timelines (`ProcessRail`) must follow real
  buyer chronology from first touch to delivery (e.g., Inquiry/Assessment → Sampling → Sign-off →
  Mass Production), never putting initial assessment after production.
- **Strict P2 boundary**: Do **not** decide layout grids, visual styles, colors, motion, or HTML
  markup in `content/<page>.md`. Focus strictly on buyer task, narrative order, verified facts,
  and UI-ready copy density.

## 4. Search terms & AI prompt-intent mapping (do this before writing any copy)

A sitemap derived only from buyer personas misses the actual queries. Before drafting content,
build this mapping in `sitemap.md`. It is the single highest-leverage GEO step in the whole skill.

### 4.1 Collect the term set
1. **Buyer search terms** — what a procurement engineer types into Baidu / Google. Collect from:
   the client's sales team's objection log, existing site search data, trade-show questions,
   competitor pages, and industry-standard terminology (GB/ISO/DIN designations, model prefixes).
2. **AI prompt intents** — how the same buyer phrases it to ChatGPT / Perplexity / Doubao /
   DeepSeek. These are longer, more conversational, and usually ask for a recommendation or a
   comparison rather than a page.
3. **Entity terms** — the exact strings that must appear identically everywhere: legal name,
   brand name, core category, cert designations, model numbers.

### 4.2 Map terms to pages
| Term / prompt | Intent | Target page | Answer-first sentence (must be on that page) | Fact IDs |
|---|---|---|---|---|
| 工业阀门 选型 | commercial investigation | /guides/valve-selection | "选型时先确认介质、温度、压力等级与口径四项。" | [[fact:offer.valves.specs]] |
| 304 和 316L 阀门哪个好 | comparison | /compare/304-vs-316l | "316L 含钼，耐氯离子腐蚀更好；304 成本更低。" | [[fact:offer.material.316l]] |
| 化工行业用什么阀门 | industry solution | /industries/chemical | "化工工况需考虑腐蚀性介质与泄漏等级。" | [[fact:offer.applications.chemical]] |
| <品牌> 靠谱吗 | trust | /about + /cases | "公司成立 X 年，通过 ISO 9001:2015 认证（证书号 …）。" | [[fact:proof.cert.iso9001]] |

Rules:
- One primary intent per page. If two intents compete for one page, split the page.
- Every high-value term needs a target page; a term with no page is a content gap, not a
  keyword to stuff into an unrelated page.
- Never invent search volume. If no data is available, mark intent by judgment and say so.
- **Answer-first sentence** must be self-contained and name the company or the product, not
  "我们" / "we", so RAG chunks stay attributable out of context.

## 5. SEO & GEO content design

Design every key page to be both search-engine indexable (SEO) and cleanly citable by AI answer
engines (GEO: ChatGPT Search, Perplexity, Doubao, DeepSeek, Kimi, Claude):

- **Answer-first summary**: Put a 1–2 sentence self-contained factual summary near the top of each
  core page (Home, Products, Capabilities, About). Always name the company explicitly instead of
  using vague pronouns ("我们" / "we"), so RAG chunks remain attributable out of context.
- **Structured, crawlable specs**: Present technical parameters, capacities, certifications, and
  comparison matrices in semantic HTML `<table>` or `<dl>` — never baked into images or hidden
  behind JS-only tabs.
- **Buyer-intent FAQ**: Add 3–6 concrete Q&As on Home and key Product/Capability pages covering
  what B2B buyers actually ask AI (selection criteria, certifications, MOQ/lead time, customization,
  service regions). Every answer must trace to `facts.json`.
- **Entity consistency**: Keep legal name, brand name, core category, and metric phrasing identical
  across pages, JSON-LD, `/llms.txt`, and external profiles (`sameAs` links).
- **Topic-focused URLs & internal linking**: One clear search intent per page; link related
  products, industries, and cases with descriptive anchor text (never "点击这里" / "Learn more").

## 6. Navigation, IA & Rebuild 301 Redirects
- ≤ 7 top-level nav items; CTA button separate from nav, visible on every page.
- Every page reachable in ≤ 2 clicks from Home; footer repeats key links + legal + contact.
- URL slugs: lowercase, hyphenated, English even on CN sites (unless client requires otherwise).
- **Redesign / Rebuild 301 Redirect Map (Mandatory when replacing an existing site)**: Inventory
  the legacy site's indexed URLs (from its current sitemap or nav) and map every changed or retired
  slug to its new target URL in `sitemap.md` (`Legacy URL → New URL (301)`). In P4, emit those
  rules into `public/_redirects` (Cloudflare Static Assets native format, e.g. `/about-us/ /about/ 301`)
  so existing rankings and backlinks are preserved.

## 7. Gate 2 checklist (present to user, then stop)
- [ ] Sitemap tree + which pages are blocked and why
- [ ] Search-term & AI prompt-intent mapping table (§4), with a target page per high-value term
- [ ] High-citation page types considered (selection guide / comparison / spec hub / FAQ center)
- [ ] Primary CTA per page and where it leads
- [ ] Section list per page with fact tags, GEO answer-first summary, and FAQ plan
- [ ] Content gaps and owners (who provides what)
- [ ] SEO title/description (CJK-aware lengths) + planned JSON-LD schema type per page
