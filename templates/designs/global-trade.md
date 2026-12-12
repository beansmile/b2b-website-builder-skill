# DESIGN.md · Global Trade & Export (全球贸易)

> **Grammar, not a page plan.** The sample rhythm below is one worked example. Write
> `.site-brief/design-genome.json` and re-derive the section order; never reuse this preset's
> sequence verbatim (references/03c-design-variation.md).

**Fits:** Cross-border B2B suppliers, international logistics, export-oriented OEM/ODM factories, wholesale distributors.
**Trust goal:** Prove export readiness, customs/compliance certifications, lead-time reliability, and bilingual communication ease for overseas procurement teams.

## 1. Color Palette (Maritime Navy + Signal Amber)

| Role | Token | Hex | Contrast check |
|---|---|---|---|
| Light canvas | `--color-surface` | `#f4f6f3` | cool paper, never pure #fff |
| Light alt / recessed | `--color-surface-alt` | `#e9ede8` | — |
| Primary ink | `--color-ink` | `#0f242b` | 14.8:1 vs `#f4f6f3` |
| Muted ink | `--color-ink-muted` | `#52666b` | 5.6:1 vs `#f4f6f3` |
| Hairline border | `--color-line` / `--color-line-strong` | `#d2dad5` / `#aebcb6` | — |
| Dark canvas | `--color-surface-dark` | `#0b2027` | deep maritime ink |
| Dark card | `--color-surface-dark-alt` | `#112b33` | — |
| Dark elevated | `--color-surface-dark-elevated` | `#17363f` | — |
| Dark primary ink | `--color-ink-on-dark` | `#edf3f1` | 14.9:1 vs `#0b2027` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#9db1b2` | 7.5:1 vs `#0b2027` |
| Brand primary | `--color-brand` / `--color-brand-on-dark` | `#0e3a44` / `#84c4bd` | 11.3:1 light / 8.6:1 dark |
| Brand tint | `--color-brand-tint` | `#dfeae8` | — |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#a9661a` / `#8f540c` | 4.6:1 white text on accent |

## 2. Typography & Bilingual Parity
- **Display / H1–H2**: `"Inter Tight", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif` (self-hosted Latin `woff2` + system CJK stack), weight `600`, `letter-spacing: -0.03em`.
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
2. **Split Export Hero (7/5)** (`HeroSpec.astro`) — route/network SVG in `slot="drawing"`, clear category H1, GEO summary naming legal entity + served regions, RFQ CTA + text link.
3. **Navy Proof Band** (`ProofBand.astro`, `tone="dark"`) — `countries_served`, `founded_year`, `certifications`, `capacity` (only verified/client_confirmed).
4. **Product Lines Bento** (`CapabilityBento.astro`) — 7/5 + 5/7 frameless plates, one OEM/ODM flagship line.
5. **Export Spec & MOQ Matrix** (`SpecTable.astro` or `SpecSelector.astro`) — link each row directly to `/contact/?product=<model>`.
6. **Certification / Buyer Wall** (`TrustWall.astro`) — authorised logos or certification names, hairline cells.
7. **Dark Statement** (`DarkStatement.astro`) — compliance-before-speed message + text CTA.
8. **Compliance & Buyer FAQ** (`FaqSection.astro`) — MOQ, lead time, OEM customization, export certifications.
9. **Navy Multi-Column Footer** (`Footer.astro`) — Headquarters address, export email, cert badges, `/llms.txt` & `/llms.en.txt`.

## 6. Do's & Don'ts + Responsive Behavior
- **Do**: Keep `zh-CN` and `en` headline lengths balanced so bilingual cards never break grid alignment; surface MOQ/certifications above the fold.
- **Don't**: Never use stock handshake/container photos without verified context, and never hide key export specs inside images.
- **Mobile (390px)**: Keep language switcher + RFQ CTA reachable in the sticky header and allow spec tables to scroll horizontally inside `.table-wrap`.
