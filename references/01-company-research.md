# P1 · Company, Factory & Export Facts Verification

Goal: a single evidence-backed fact base (`.site-brief/facts.json`) that is the **only** source of
company claims for every later phase. For manufacturing exporters, the facts must cover the
factory, product lines, certifications, export record and trade terms — not just a company boilerplate.

## 1. Source hierarchy

Collect in this order; record every source you actually opened.

| Tier | Source type (`sources[].type`) | Examples | Weight |
|---|---|---|---|
| A | `registry` | 国家企业信用信息公示系统, Companies House, SEC/EDGAR, certification-body lookup (CNCA, CE NANDO, UL Product iQ, TÜV/SGS certificate search), patent/trademark office | Authoritative for legal name, reg. date, capital, address, cert validity |
| B | `client` | Brochures, catalogs, spec sheets, factory audit reports, certificate scans, emails from the client contact | Authoritative for intent/positioning and internal trade terms; **public claims still need cross-check** |
| C | `official_site` | Company's current website, official LinkedIn/Alibaba/Made-in-China storefront, official WeChat | Self-published; agrees with B = consistent, not independent |
| D | `press` / `third_party` | Trade press, industry associations, customs/import records, trade-show exhibitor lists, customer case studies on the customer's own site | Independent confirmation |

Never use: AI-generated summaries, SEO content farms, unsourced wiki mirrors, competitor pages,
or marketplace listings of unknown ownership as proof of company capability.

## 2. Fact statuses

| Status | Rule | Publishable |
|---|---|---|
| `verified` | Tier A, **or** Tier B/C + at least one Tier A/D source that agrees | ✅ |
| `client_confirmed` | Only the client can know it (mission, values, internal capacity, MOQ/lead-time commitments) **and** the client explicitly confirmed in writing; record the confirmation in `sources` | ✅ (flagged in report) |
| `pending` | Not yet verifiable | ❌ never rendered |
| `conflict` | Sources disagree (e.g. founded 2008 vs 2010, factory area 12,000 vs 18,000 m²) | ❌ until resolved by the client |
| `rejected` | Found false, outdated, or not allowed to publish | ❌ |

**High-risk categories** — `metrics`, `clients`, `certifications`, `awards`, `partners`,
`testimonials` — may never be `client_confirmed` without an attached evidence document
(`sources[].evidence`, stored under `.site-brief/evidence/`, e.g. `"evidence": "evidence/iso9001.pdf"`,
or a URL to a contract-free logo permission / cert lookup / award page). Client logos additionally
need written permission to display (`permission: true`).

**Certificate checks:** every certificate claim needs certificate number, issuer, scope and
`validUntil`; expired certificates are rejected, not shown as "certified". CE/UL/RoHS/REACH/FDA
claims must match a public lookup or client scan. Distinguish **management-system certs**
(ISO 9001, IATF 16949, ISO 14001) from **product compliance** (CE, UL, RoHS, REACH, FCC) — do not
let an ISO 9001 certificate stand in for a product certification.

**Export-market claims:** counts like "exported to 46 countries" are `metrics` and need an evidence
document (customs/export summary, client written confirmation + evidence). Never infer countries
from a map graphic or an Alibaba category list.

**Relationship claims are never registry-verifiable.** A registry record proves legal identity, not
that a company is your client, partner, award winner, or endorser. `clients`, `testimonials`,
`awards`, and `partners` need a client/third-party source (or explicit written permission); a
`verified` status backed only by `registry` is rejected by `check_facts.mjs`.

**Official profile URLs** (`identity.profile.*`, used for Schema.org `sameAs`) must be confirmed by
the client as accounts the company actually owns. Never infer a LinkedIn/YouTube/WeChat URL from a
name search — a lookalike account poisons the entity graph. A client source is required; a
placeholder domain is a warning at research time and a blocker at verification time.

## 3. Research procedure

1. **Identity lock**: legal name (local + English), brand name, primary domain, registration
   number, factory city/province. Resolve any ambiguity (same-name manufacturers) before continuing.
2. **Extract from client materials** every claim into facts with `status: pending` and a `client`
   source. Quote the exact sentence in `sources[].quote`.
3. **Cross-check** each claim with Tier A/D sources. Use web search; for pages behind login walls or
   CAPTCHA, do not bypass — mark the fact `pending` with note `manual check required`.
4. **Fill the minimum fact set** (below). Anything missing stays `pending` with the question
   you'll ask the client.
5. **Detect staleness**: numbers older than 24 months (`asOf`) get a note; certificates past
   `validUntil` are rejected; ask for an update.
6. Run `scripts/check_facts.mjs`; fix all errors.
7. Write `research-notes.md`: sources consulted, conflicts found, certificate lookups, open questions.

## 4. Minimum fact set for a manufacturing export site

| ID prefix | Facts |
|---|---|
| `identity.*` | legal_name, brand_name, founded_year, headquarters, factory location(s), registration_no, official profile URLs (`identity.profile.*` — client-confirmed only) |
| `offer.*` | product lines (one fact each), materials/processes, OEM/ODM or private-label capability, applications/industries, export regions |
| `capability.*` | factory area, production lines/equipment, annual capacity, in-house processes (machining, welding, molding, assembly, testing), QC/inspection equipment, R&D/patents |
| `proof.*` | certificates (number + issuer + scope + validity), test reports, export countries served, key clients/cases (with permission), trade shows, awards |
| `commercial.*` | MOQ, lead time, sample policy, Incoterms terms, payment terms, warranty, packaging/labeling, after-sales support |
| `company.*` | positioning statement, mission (client_confirmed allowed), team/leadership (with permission) |
| `contact.*` | sales email, phone/WhatsApp, export sales contact, address(es), business hours/timezone, inquiry form recipient |
| `legal.*` | privacy contact, company registration footer text, ICP 备案号 (only if hosted/operating in mainland China) |

Factory, QC and export data are often missing from the brochure: mark them `pending` and ask a
targeted question. Do not fill the gap with generic "world-class facility" copy.

## 5. `facts.json` shape

See [templates/facts.template.json](../templates/facts.template.json). Each fact:

```json
{
  "id": "proof.cert.iso9001",
  "category": "certifications",
  "label": "ISO 9001:2015 certificate",
  "value": "ISO 9001:2015",
  "display": "ISO 9001:2015 certified",
  "validUntil": "2027-05",
  "status": "verified",
  "sources": [
    {"type": "client", "ref": "ISO9001-cert.pdf", "quote": "Certificate No. CN-2024-0001, valid until 2027-05"},
    {"type": "registry", "ref": "https://cx.cnca.cn/...", "accessedAt": "2026-12-07"}
  ],
  "notes": ""
}
```

`display` is the exact string allowed to appear on the site — either a single English string for an
English-only site, or a locale map (e.g. `{"en": "ISO 9001:2015 certified", "de": "ISO 9001:2015 zertifiziert"}`)
when optional target languages are planned at P2. Numbers must match across locales. Page copy must
reuse it verbatim; the verifier checks this.

## 6. Gate 1 checklist (present to user, then stop)

- [ ] Identity locked (legal name, domain, registration number, factory location)
- [ ] Counts by status (`check_facts.mjs` summary)
- [ ] Every `conflict` with both values + sources + the question to resolve
- [ ] Every `pending` high-risk fact (capacity, export markets, certificates, clients) with what evidence is needed
- [ ] Certificate validity window and product-vs-system distinction noted
- [ ] Sections likely to be hidden if facts stay pending
