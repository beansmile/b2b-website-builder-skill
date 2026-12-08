# DESIGN.md · Global Trade & Export (全球贸易)

**Fits:** Cross-border B2B suppliers, international logistics, export-oriented OEM/ODM factories, wholesale distributors.
**Trust goal:** Prove export readiness, customs/compliance certifications, lead-time reliability, and bilingual communication ease for overseas procurement teams.

## 1. Color Palette (Maritime Navy + Signal Amber)

| Role | Token | Hex | Contrast check |
|---|---|---|---|
| Light canvas | `--color-surface` | `#ffffff` | — |
| Light alt / recessed | `--color-surface-alt` | `#f5f6f8` | — |
| Primary ink | `--color-ink` | `#121821` | 17.6:1 vs `#ffffff` |
| Muted ink | `--color-ink-muted` | `#4a5565` | 7.4:1 vs `#ffffff` |
| Hairline border | `--color-line` / `--color-line-strong` | `#dce1e8` / `#c1c9d4` | — |
| Dark canvas | `--color-surface-dark` | `#0b192c` | deep maritime navy |
| Dark card | `--color-surface-dark-alt` | `#132640` | — |
| Dark elevated | `--color-surface-dark-elevated` | `#1b3456` | — |
| Dark primary ink | `--color-ink-on-dark` | `#f3f6fa` | 15.8:1 vs `#0b192c` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#adc0d9` | 8.2:1 vs `#0b192c` |
| Brand primary | `--color-brand` / `--color-brand-on-dark` | `#0f4c81` / `#7db8ee` | 8.6:1 light / 7.9:1 dark |
| Brand tint | `--color-brand-tint` | `#edf5fc` | — |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#b45309` / `#92400e` | 5.0:1 white text on accent |

## 2. Typography & Bilingual Parity
- **Display / H1–H2**: `"Plus Jakarta Sans", "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif` (self-hosted Latin `woff2` ≤ 2 weights + system CJK stack), weight `700`, `letter-spacing: -0.02em`.
- **Body**: `16px`, `line-height: 1.7` (CN) / `1.58` (EN). Ensure headline lengths stay balanced across `zh-CN` and `en` routes (no broken card heights).
- **Mono**: `"JetBrains Mono", ui-monospace, monospace` for HS codes, Incoterms, MOQ, and cert IDs.

## 3. Surface, Border & Elevation Recipe
- **Balanced radius**: `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 12px`.
- **Surface rhythm**: Alternate crisp white product/spec sections with `#0b192c` maritime-navy proof bands so export metrics and certifications stand out.
- **Cards**: `.card-elevated` with clean `1px` border and subtle `--shadow-card`; avoid heavy glassmorphism.

## 4. Art Direction (When Client Lacks Studio Photos)
- **Hero right panel**: A **Global Fulfillment & Compliance Schematic** (SVG route/hub diagram showing verified origin HQ, served regions, Incoterms/certifications, and MOQ/lead-time parameters from `facts.json`).
- **Treated factory/product photos (if supplied)**: Apply uniform aspect ratio (`4:3` or `16:10`), crisp `1px` border, and optional subtle caption bar with verified model/capacity specs. Never use stock handshake photos.
- **Icons**: Lucide `1.5px` stroke (`globe`, `shield-check`, `package`, `truck`).

## 5. Home Page Section Rhythm
1. **Bilingual Glass Header** (`Header.astro`) — Clear `EN / 中文` switcher, Product Lines, Capabilities, Certifications, prominent `Request Quote / 获取报价` CTA.
2. **Split Export Hero (7/5)** (`HeroSplit.astro`) — `.badge-pill` with verified export/cert highlight, clear category H1, GEO summary naming legal entity + served regions, RFQ CTA + Global Compliance HUD.
3. **Navy Proof Band** (`MetricsBand.astro`) — `countries_served`, `founded_year`, `certifications`, `capacity` (only verified/client_confirmed).
4. **Product Lines Bento** (`BentoCapabilities.astro`) — 1 featured OEM/ODM flagship line + 3 core categories.
5. **Filterable Export Spec & MOQ Matrix** (`SpecSelector.astro`) — Filter by industry/standard, link each row directly to `/contact/?product=<model>`.
6. **Compliance & Buyer FAQ** — Cover MOQ, lead time, OEM customization, and export certifications (`FAQPage` JSON-LD).
7. **Navy Multi-Column Footer** (`Footer.astro`) — Headquarters address, export email, cert badges, `/llms.txt` & `/llms.en.txt`.

## 6. Do's & Don'ts + Responsive Behavior
- **Do**: Keep `zh-CN` and `en` headline lengths balanced so bilingual cards never break grid alignment; surface MOQ/certifications above the fold.
- **Don't**: Never use stock handshake/container photos without verified context, and never hide key export specs inside images.
- **Mobile (390px)**: Keep language switcher + RFQ CTA reachable in the sticky header and allow spec tables to scroll horizontally inside `.table-wrap`.
