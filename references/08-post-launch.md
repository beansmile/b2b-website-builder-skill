# P7 · Post-launch (after the first production deploy)

Goal: get the site indexed, know which page produced each inquiry, and keep facts current. Skip this
phase for preview deploys. Everything here uses the **client's** accounts: ask for access, never
create accounts in the agency's name.

## 1. Launch day
- [ ] Google Search Console: verify the domain property by DNS, submit `sitemap-index.xml`, inspect
      Home, the main category and one product URL.
- [ ] Bing Webmaster Tools: import from Search Console, submit the sitemap. Bing's index also feeds
      Copilot.
- [ ] Rebuild only: open 10 legacy URLs with the most traffic and confirm each returns one 301 to
      the matching page, not to Home.
- [ ] Production `robots.txt` shows the approved policy, and no page carries an unintended `noindex`.
- [ ] Send a real inquiry with a drawing attached from a phone. Confirm the sales inbox received the
      message **and** the file, and check the spam folder.
- [ ] Analytics: accept cookies, then confirm `rfq_submit` arrives. Mark it as a key event in GA4.

## 2. Source attribution
Every RFQ carries `source_page` and `country`. GA4 receives `rfq_submit`, `rfq_cta_click`,
`whatsapp_click`, `email_click` and `catalog_download`. Consent mode means analytics undercounts:
treat the RFQ inbox as the true number of inquiries.

## 3. External entity signals (what the site alone cannot do)
AI answer engines weigh independent mentions. Give the client this list with an owner per line:
- Google Business Profile for the factory address, if customers can visit.
- LinkedIn company page and marketplace profiles using the exact legal and brand names in `facts.json`.
  Add confirmed URLs as `identity.profile.*` facts so they reach `sameAs`.
- Certification-body directory entries, trade-association member lists, exhibitor pages.
- Technical articles or distributor pages that link to the matching product or guide.

Never buy links or publish reviews the client did not receive.

## 4. Review rhythm
| When | Check | Act on |
|---|---|---|
| Week 2 | Search Console → Pages | "Crawled, not indexed" on products: add unique specs, applications, photos |
| Monthly | Queries with impressions and low clicks | Rewrite that page's title and description |
| Monthly | Queries with no matching page | Add a selection guide, comparison or product page |
| Monthly | The prompts from `sitemap.md` §4, asked in ChatGPT, Perplexity, Gemini and Copilot | Record whether the company is named and which URL is cited |
| Quarterly | `facts.json` dates | Renew or remove expired certificates, then re-export and redeploy |

Indexing and AI citation take weeks and are not guaranteed. Do not promise the client a ranking or a date.

## 5. `llms.txt`
It is cheap to keep and stays in sync with the facts. No major search engine has committed to using
it as a ranking input, so never report it as an SEO result.
