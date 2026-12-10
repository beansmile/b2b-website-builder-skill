# P1 · Company Facts Verification

Goal: a single evidence-backed fact base (`.site-brief/facts.json`) that is the **only** source of
company claims for every later phase.

## 1. Source hierarchy

Collect in this order; record every source you actually opened.

| Tier | Source type (`sources[].type`) | Examples | Weight |
|---|---|---|---|
| A | `registry` | 国家企业信用信息公示系统, Companies House, SEC/EDGAR, certification body lookup (ISO cert number search), patent office | Authoritative for legal name, reg. date, capital, address, cert validity |
| B | `client` | Brochures, decks, spec sheets, emails from the client contact | Authoritative for intent/positioning; **claims still need cross-check** |
| C | `official_site` | Company's current website, official WeChat/LinkedIn | Self-published; agrees with B = consistent, not independent |
| D | `press` / `third_party` | News, industry associations, customer case studies on the customer's own site, trade-show exhibitor lists | Independent confirmation |

Never use: AI-generated summaries, SEO content farms, unsourced wiki mirrors, competitor pages.

## 2. Fact statuses

| Status | Rule | Publishable |
|---|---|---|
| `verified` | Tier A, **or** Tier B/C + at least one Tier A/D source that agrees | ✅ |
| `client_confirmed` | Only the client can know it (mission, values, internal headcount) **and** the client explicitly confirmed in writing; record the confirmation in `sources` | ✅ (flagged in report) |
| `pending` | Not yet verifiable | ❌ never rendered |
| `conflict` | Sources disagree (e.g. founded 2008 vs 2010) | ❌ until resolved by the client |
| `rejected` | Found false, outdated, or not allowed to publish | ❌ |

**High-risk categories** — `metrics`, `clients`, `certifications`, `awards`, `partners`,
`testimonials` — may never be `client_confirmed` without an attached evidence document
(`sources[].evidence`, stored under `.site-brief/evidence/`, e.g. `"evidence": "evidence/iso9001.pdf"`,
or a URL to a contract-free logo permission / cert lookup / award page). Client logos additionally
need written permission to display (`permission: true`).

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
   number. Resolve any ambiguity (same-name companies) before continuing.
2. **Extract from client materials** every claim into facts with `status: pending` and a `client`
   source. Quote the exact sentence in `sources[].quote`.
3. **Cross-check** each claim with Tier A/D sources. Use web search; for pages behind login walls or
   CAPTCHA, do not bypass — mark the fact `pending` with note `manual check required`.
4. **Fill the minimum fact set** (below). Anything missing stays `pending` with the question
   you'll ask the client.
5. **Detect staleness**: numbers older than 24 months (`asOf`) get a note; ask for an update.
6. Run `scripts/check_facts.mjs`; fix all errors.
7. Write `research-notes.md`: sources consulted, conflicts found, open questions.

## 4. Minimum fact set for a B2B site

| ID prefix | Facts |
|---|---|
| `identity.*` | legal_name, brand_name, founded_year, headquarters, registration_no, official profile URLs (`identity.profile.*` — client-confirmed only) |
| `offer.*` | product/service lines (one fact each), industries served, regions served |
| `proof.*` | metrics (with `asOf`), certifications (with number + validity), key clients (with permission), case studies |
| `company.*` | positioning statement, mission (client_confirmed allowed), team/leadership (with permission) |
| `contact.*` | sales email, phone, address(es), business hours, inquiry form recipient |
| `legal.*` | ICP 备案号 (CN), privacy contact, company registration footer text |

## 5. `facts.json` shape

See [templates/facts.template.json](../templates/facts.template.json). Each fact:

```json
{
  "id": "proof.metric.countries_served",
  "category": "metrics",
  "label": "Countries served",
  "value": 46,
  "display": "46 个国家和地区",
  "asOf": "2026-06",
  "status": "verified",
  "sources": [
    {"type": "client", "ref": "2026 公司介绍.pdf p.3", "quote": "产品远销46个国家和地区"},
    {"type": "press", "ref": "https://example-news.com/...", "accessedAt": "2026-12-07", "quote": "..."}
  ],
  "permission": null,
  "notes": ""
}
```

`display` is the exact string allowed to appear on the site — either a single string (monolingual)
or a locale map (e.g. `{"zh-CN": "46 个国家和地区", "en": "46 countries and regions"}` for bilingual
sites; numbers must match across locales). Page copy must reuse it verbatim; the verifier checks this.

## 6. Gate 1 checklist (present to user, then stop)

- [ ] Identity locked (legal name, domain, registration number)
- [ ] Counts by status (`check_facts.mjs` summary)
- [ ] Every `conflict` with both values + sources + the question to resolve
- [ ] Every `pending` high-risk fact with what evidence is needed
- [ ] Sections likely to be hidden if facts stay pending
