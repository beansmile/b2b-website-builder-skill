# Legacy Media Plan

> Run this before P3 styling. A real facility/product/team photo beats an SVG placeholder.
> Do not declare "no photography" until the old site, CMS, WeChat and press kit have been audited.

## Sources audited

| Source | URL / path | Result |
|---|---|---|
| Legacy site | https://client.example | |
| CMS / WordPress uploads | /wp-content/uploads/ | |
| WeChat / press kit / Drive | | |
| Client-supplied folder | | |

## Audit command

```bash
node <skill>/scripts/fetch_site_media.mjs \
  --url https://client.example \
  --pages /,/products/,/about/,/news/ \
  --out public/images \
  --assets .site-brief/assets.json \
  --min-width 800 --min-bytes 25000 --max 24
```

Review the downloaded files visually, then set `status: "client_confirmed"`, `consent: true`
and the final `alt` in `.site-brief/assets.json`. Keep `pending` assets out of the build.

## Brand assets

| Asset | Source (old site / brand manual) | Output | Status |
|---|---|---|---|
| Header logo (green, transparent) | | `public/logo.png` | |
| Header logo (light, transparent) | | `public/logo-light.png` | |
| Favicon mark | | `public/favicon.png` | |
| OG share card | real photo + logo | `public/og-image.png` | |
| JSON-LD logo | same as header logo | `/logo.png` | |

Replace the starter `templates/astro/public/logo.svg` / `favicon.svg` / `og-image.png`. A text
wordmark is not a substitute when the client already has an official logo.

## Slot map

| Page | Slot | Needed | Candidate file | Status | Owner | Due |
|---|---|---|---|---|---|---|
| Home | Hero | facility / team, wide | | | | |
| Home | Capability card | cleanroom / process | | | | |
| Home | Process | 3–4 process photos | | | | |
| Products | Hero / form cards | product stills | | | | |
| Manufacturing | Hero / process | line, inspection, packaging | | | | |
| Quality | Certificates | ISO / HACCP scans | | | | |
| About | Hero | team / exterior | | | | |

## Media debt (only if no usable photo exists)

- Missing:
- Why it cannot be sourced:
- Pages shipping schematic-only:
- Owner / target shoot date:
- Client waiver recorded by / date:

> A manufacturing / export / spatial site with zero real facility photos needs an explicit
> waiver here. `check_aesthetics --allow-schematic` is the only way to downgrade V6, and the
> waiver must be attached to the delivery.
