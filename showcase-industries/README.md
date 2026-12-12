# Six industries, six visual languages

Six standalone B2B pages. Each one has its own visual language **and** its own section order — not six palettes on one skeleton.

| | Industry | Brand | Language | Hero | Numbers | Footer |
|---|---|---|---|---|---|---|
| A | 建筑表面 | SORAIA | Maximalist Collage | floating photo cluster | rotated note cards | blue ticket stub |
| B | 工业装备 | KESTREL THERMAL | Brutalist | oversized type + acid block | stamped figures + ticker | giant wordmark |
| C | AI 基础设施 | LATTICE | Space-age Technical | type + flight readout | half-circle gauges | mission patch |
| D | 咨询 | MERIDIAN | Swiss Index | claim + numbered index | written into one sentence | statement + directory |
| E | 生物科技 | HELIX BIO | Research Dossier | abstract + metadata table | pipeline matrix + data table | document colophon |
| F | 全球物流 | HANSEATIC | Documentary Journal | centered masthead + cover | voyage log + departures board | masthead colophon |

## Open

Serve this folder so fonts and images resolve:

```bash
cd showcase-industries
python3 -m http.server 8790
```

- Contact sheet: <http://localhost:8790/index.html> (if present) or open either comparison viewer.
- Set 1: [compare.html](compare.html) — A / B / C
- Set 2: [compare-more.html](compare-more.html) — D / E / F
- Direct pages: `architecture.html`, `industrial.html`, `saas.html`, `consulting.html`, `biotech.html`, `logistics.html`

Each viewer supports single-page, side-by-side, desktop 1440 and mobile 390.

## Section order

```text
A  hero-collage → scrapbook-proof → collage-gallery → quote-band → typology-cards → cta-close
B  hero-brutal → stamped-proof → manifesto → work-grid → spec-table → cta-close
C  hero-panel → instrument-gauges → module-rows → facility-strip → annotated-split → cta-form
D  hero-index → inline-numbers → index-rows → photo-strip → engagement-list → cta-split
E  hero-dossier → pipeline-matrix → figure-full → abstract → data-table → references → cta-form
F  hero-photo → voyage-log → departures-board → services-index → quote-band → cta-form
```

The six directions are recorded in [design-genome-all.json](design-genome-all.json), one 18-axis genome per page.

## Gates

| Page | Aesthetic | Anti-clone (genome) |
|---|---|---|
| Architecture | 91/100 · 0 blockers | 100/100 · 0 blockers |
| Industrial | 88/100 · 0 blockers | 100/100 · 0 blockers |
| AI infrastructure | 91/100 · 0 blockers | 100/100 · 0 blockers |
| Consulting | 88/100 · 0 blockers | 100/100 · 0 blockers |
| Biotech | 85/100 · 0 blockers | 100/100 · 0 blockers |
| Logistics | 88/100 · 0 blockers | 100/100 · 0 blockers |

Directory-wide variation: **100/100, 0 sibling cloners**.

```bash
# aesthetic
node scripts/check_aesthetics.mjs --url http://localhost:8790 --pages /architecture.html --out showcase-industries/review-architecture

# anti-clone, per page
node scripts/check_design_variation.mjs --candidate showcase-industries/biotech.html \
  --against docs/showcase,demo-preview \
  --genome showcase-industries/design-genome-all.json --direction E \
  --stage site --out showcase-industries/review-biotech

# anti-clone, all six siblings
node scripts/check_design_variation.mjs --candidate showcase-industries \
  --against docs/showcase --stage tile --out /tmp/showcase-dv
```

## Build

```bash
python3 build_v2.py          # six pages
python3 build_compare.py     # compare.html
python3 build_compare_more.py
```

Styles for the four shared directions live in `directions/*.css`. Biotech and logistics have their own dossier/documentary CSS in the same folder.

Fonts are Inter, Inter Tight, JetBrains Mono and Instrument Serif, served locally from `fonts/`.

> Demo photography is licensed Unsplash stand-in, not client work. Brands and copy are fictional.
