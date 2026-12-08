# b2b-website-builder (Antigravity skill)

A gated workflow for building real B2B company websites:
**verify facts → plan SEO/GEO pages → choose visual direction & restrained motion → build (Astro + Tailwind) → verify in a browser → authorize & deploy to Cloudflare.**

```
SKILL.md                  orchestrator: phases, gates (incl. Gate 4 CF auth), rules
references/01–07          per-phase playbooks (loaded on demand)
templates/                facts.json, sitemap, tokens, decisions log, Astro + Cloudflare starter files
scripts/
  check_facts.mjs         validate facts.json evidence rules (incl. i18n display); export publishable facts
  screenshot_tile.mjs     screenshot P3 HTML style tiles at desktop (1440px) + mobile (390px)
  generate_og.mjs         render brand-consistent 1200x630 public/og-image.png from facts + tokens
  verify_site.mjs         Playwright + axe: viewports, layout (incl. mobile nav & CTA fold), runtime, broken images, a11y, keyboard,
                          motion (reduced-motion, CLS), links, forms, fact consistency,
                          SEO (CJK-aware lengths, og:image, hreflang) & GEO (JSON-LD semantics,
                          FAQPage-vs-DOM, llms.txt link integrity)
  run_lighthouse.mjs      Lighthouse (mobile) per page using Playwright's Chromium
  make_report.mjs         merge into report.md / report.json; exit 1 on blockers
  run_verification.sh     runs all of the above (supports --start to manage preview server)
```

## Install

```bash
# make the skill discoverable (global) — or copy into <project>/.agents/skills/
ln -s "$(pwd)" ~/.gemini/config/skills/b2b-website-builder
cd scripts && npm install && npx playwright install chromium
```

## Try it

```bash
node scripts/check_facts.mjs templates/facts.template.json
bash scripts/run_verification.sh --url http://localhost:4321 --facts .site-brief/facts.json
```

Then ask the agent: “用 b2b-website-builder 给 <公司名> 做官网”.
