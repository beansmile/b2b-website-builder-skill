# Export-site contract (DOM markers + data files)

Traditional manufacturing buyers expect a familiar supplier site: Products first in the nav, a
quote path on every page, certificates and factory proof in plain sight, and a direct channel
(email / WhatsApp). `scripts/check_export_readiness.mjs` enforces this contract on the built site.
Components in `templates/astro/` emit these markers; custom components must emit them too.

## 1. Required markers

| Marker | Emitted by | Checked rule |
|---|---|---|
| `header [data-primary-nav]` | `Header.astro` desktop `<nav>` | Exists; contains a link whose href starts with `/products` (or `/<locale>/products`) **within the first 2 items** |
| `[data-rfq-cta]` | Header CTA, `CtaClose`, product page CTAs, `ContactDock` RFQ button | Every page has ≥1; every `/products/**` detail page has ≥1 **inside `<main>`** |
| `form[data-rfq-form]` | `RfqForm.astro` | Exists on the contact page; `method="post"`, `enctype="multipart/form-data"`, real `action` (not `#`) |
| `form[data-rfq-form] input[type=file][name=attachments]` | `RfqForm.astro` (`allowAttachments` default `true`) | Present (drawings / spec PDFs). Warn if missing on product pages that embed a form |
| `form[data-rfq-form] select[name=country]` | `RfqForm.astro` | Present and `required` |
| `form[data-rfq-form] input[name=source_page]` | `RfqForm.astro` (hidden, filled client-side with `location.pathname`) | Present |
| `[data-contact-dock]` with `a[href^="https://wa.me/"]` or `a[href^="mailto:"]` | `ContactDock.astro` (rendered by `BaseLayout`) | Every page has a direct channel (WhatsApp when `contact.whatsapp` fact exists, else email) |
| `[data-cookie-consent]` | `CookieConsent.astro` (rendered by `BaseLayout` when analytics is configured) | Required whenever any analytics/tag script is present; analytics must start in consent-denied mode |
| `form[action="/api/rfq"] .cf-turnstile[data-sitekey]` | `RfqForm.astro` (from `site.json` → `rfq.turnstileSiteKey`) | Required: the bundled Worker rejects submissions without a token. Cloudflare test keys only warn |
| `[data-analytics]` | `Analytics.astro` | Warn when no analytics is configured (`src/data/site.json` → `analytics`) |
| `<html dir="rtl">` | `BaseLayout.astro` | Required on `ar`, `he`, `fa`, `ur` locales |
| `a[href$=".pdf"]` or `[data-catalog-download]` | `CatalogDownload.astro` | Advisory: at least one catalogue / datasheet path |

Analytics events pushed to `window.dataLayer` (GA4 / GTM friendly):
`rfq_submit` (`{inquiry_type, product, source_page}`), `whatsapp_click`, `email_click`,
`catalog_download`, `rfq_cta_click`.

## 2. Site config: `src/data/site.json`

Copy from `templates/astro/src/data/site.template.json`. All values are optional; empty means "off".

```json
{
  "analytics": { "ga4Id": "", "gtmId": "" },
  "contactDock": { "enabled": true, "showRfq": true, "rfqHref": "/contact/" },
  "catalog": { "gated": false, "href": "/downloads/catalogue.pdf" },
  "rfq": { "action": "/api/rfq", "maxAttachmentMb": 10, "turnstileSiteKey": "" }
}
```

Analytics consent is always opt-in. `gated: true` sends buyers to the RFQ form instead of the PDF; keep
`maxAttachmentMb` equal to the Worker's `MAX_ATTACHMENT_MB`. For local checks use the Turnstile test key
`1x00000000000000000000AA`.

Contact channels themselves come from `company.json` facts (`contact.sales_email`,
`contact.whatsapp`, `contact.phone`) — never hard-coded.

## 3. Product catalogue

Products, categories and news are Astro content collections (`src/content.config.ts`), not
hand-written pages, so a factory with 20–500 models stays maintainable. Samples are in
`templates/content/`; a product whose category file is missing or a draft fails the build:

```
src/content/categories/<category>.md
src/content/products/<category>/<slug>.md
src/content/news/<yyyy-mm-dd>-<slug>.md
src/pages/products/index.astro            → category overview
src/pages/products/[category]/index.astro → model list with key-spec table
src/pages/products/[category]/[slug].astro→ product detail + RFQ (prefilled product)
src/pages/news/index.astro, news/[slug].astro
```

Spec values in product entries are product data supplied by the client spec sheet; company
claims (MOQ, lead time, certifications) are referenced by fact ID and resolved through
`company.json`.
