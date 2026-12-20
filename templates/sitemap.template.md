# Sitemap — <Project> (Manufacturing Export)

## Language plan
- Default locale: `en` at `/` (canonical)
- Optional target locales (only after client confirmation): `<de | es | fr | ar | ru | ...>` at `/<locale>/`
- Translation reviewer:
- Chinese is the working/client-review language only unless explicitly targeted.

## Buyer & goal
- Buying committee: <overseas engineer / procurement / plant lead / distributor / compliance>
- Primary conversion: <Request a Quote / OEM-ODM inquiry / sample request / distributor application>
- Secondary: <catalog download / specs PDF / contact>
- Trust gaps → proof facts:
  - <"Is this a real factory?"> → [[fact:capability.factory_area]] [[fact:identity.factory_location]]
  - <"Can they hold our tolerances?"> → [[fact:capability.process.machining]] [[fact:proof.cert.iso9001]]
  - <"What are MOQ and lead time?"> → [[fact:commercial.moq]] [[fact:commercial.lead_time]]

## Tree (English default at `/`)
```
/                              Home                 CTA: Request a Quote
/products/                     Products index       CTA: Request a Quote
/products/<slug>/              Product detail       CTA: Request a Quote (prefilled model)
/capabilities/                 Manufacturing        CTA: Discuss your drawing
/quality-certifications/       Quality & certs      CTA: Request certificate pack
/oem-odm/                      OEM / ODM            CTA: Send drawing / RFQ
/guides/<topic>/               Selection guide      CTA: Get selection advice
/compare/<a>-vs-<b>/           Comparison           CTA: Ask which suits your application
/industries/<slug>/            Application          CTA: Discuss application requirements
/cases/                        Cases                CTA: Discuss a similar project
/about/                        About / Factory      CTA: Contact us
/faq/                          FAQ center           CTA: Submit a question
/contact/                      Contact / RFQ        CTA: Submit inquiry
/legal/privacy/                Privacy
```

## Blocked pages (depend on pending facts)
| Page | Blocking facts | Owner | Asked on |
|---|---|---|---|

## Legacy 301 redirects (only when rebuilding an existing site)
| Legacy URL | New URL | Rule |
|---|---|---|
|  |  | 301 |

## Search terms & AI prompt intents
| Term / prompt | Intent | Target page | Answer-first sentence | Fact IDs |
|---|---|---|---|---|
|  |  |  |  |  |

## Per-page SEO & GEO
| Path | Title (≤60 Latin chars) | Description (≤155 Latin chars) | H1 | Primary keyword | Schema | GEO answer-first summary |
|---|---|---|---|---|---|---|

## Content gaps
| Item | Needed for | Owner | Status |
|---|---|---|---|
