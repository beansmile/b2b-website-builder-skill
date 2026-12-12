# DESIGN.md · Dark Tech Platform (暗色科技平台)

> **Grammar, not a page plan.** The sample rhythm below is one worked example. Write
> `.site-brief/design-genome.json` and re-derive the section order; never reuse this preset's
> sequence verbatim (references/03c-design-variation.md).

**Fits:** AI infrastructure, developer tools, cybersecurity, cloud/data platforms, enterprise robotics/hardware control software.
**Trust goal:** Communicate technical depth, low-latency precision, and developer-grade credibility without noisy neon-purple gradients.
**Inspiration:** Supabase & VoltAgent dark-native systems — depth via border luminance hierarchy rather than drop shadows.

## 1. Color Palette (Dark-Native Canvas + Single Signal Accent)

| Role | Token | Hex | Contrast check |
|---|---|---|---|
| Dark canvas (primary) | `--color-surface-dark` | `#0d0f12` | — |
| Dark card | `--color-surface-dark-alt` | `#15181e` | — |
| Dark elevated / code | `--color-surface-dark-elevated` | `#1c2028` | — |
| Dark border 1 (subtle) | `--color-line-dark` | `#242933` | card edges |
| Dark border 2 (active) | `--color-line-strong` | `#343b48` | hover / focus / inputs |
| Dark primary ink | `--color-ink-on-dark` | `#f3f5f8` | 17.2:1 vs `#0d0f12` |
| Dark muted ink | `--color-ink-on-dark-muted` | `#9ca5b4` | 7.4:1 vs `#0d0f12` |
| Brand / signal accent | `--color-brand-on-dark` | `#10b981` | 8.1:1 vs `#0d0f12` (emerald) |
| Light form/legal surface | `--color-surface` | `#ffffff` | reserved for long forms / legal |
| Light ink | `--color-ink` | `#111418` | 18.4:1 vs `#ffffff` |
| Single CTA accent | `--color-accent` / `--color-accent-hover` | `#059669` / `#047857` | 4.6:1 white text, or dark `#0d0f12` text on `#10b981` (9.2:1) |

## 2. Typography & Code Aesthetics
- **Display / H1–H2**: `"Inter Tight", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`, weight `600`/`700`, `letter-spacing: -0.03em`.
- **Body**: `"Inter", "PingFang SC", ..., sans-serif`, `16px`, `line-height: 1.65`.
- **Mono**: `"JetBrains Mono", ui-monospace, monospace` for CLI commands, API snippets, SLA metrics, and status pills.

## 3. Surface, Border & Elevation Recipe (Zero-Shadow Dark Depth)
- **Border hierarchy over shadows**: In dark-native UIs, drop shadows disappear. Create elevation exclusively by stepping surface luminance (`#0d0f12` → `#15181e` → `#1c2028`) and border contrast (`#242933` → `#343b48` → `#10b981` at 40% on hover).
- **Radius**: `--radius-sm: 4px`, `--radius-md: 8px`, `--radius-lg: 12px`.
- **Atmosphere**: Faint radial brand glow at top (`6%` opacity) + hairline 1px section dividers.
- **Note for forms & legal**: Keep long RFQ forms and legal pages on high-contrast dark cards with crisp `#343b48` input borders or switch to clean light surface (`#ffffff`) for readability.

## 4. Art Direction
- **Hero right panel**: Interactive-looking **CLI / API / Telemetry Panel** (`#15181e` card, `#242933` border, syntax-free clean monochrome + single emerald status dot, verified SLA/latency facts).
- **Bento Grid**: 1 featured 2-col system-architecture SVG diagram + 3 compact capability cards.

## 5. Home Page Section Rhythm
1. **Sticky Dark Glass Header** (`#0d0f12` at 85% + `backdrop-blur(12px)` + `#242933` bottom border).
2. **Dark Split Hero (7/5)** — Mono eyebrow pill, tight H1, 1-sentence GEO summary, primary CTA + CLI/Telemetry Panel.
3. **Hairline Metrics Band** — 3–4 verified scale/security metrics with `tabular-nums`.
4. **Dark Bento Capabilities** — 1 dominant architecture diagram + 3–4 feature cards.
5. **Security & Spec Matrix** (`SpecSelector.astro` adapted to dark borders).
6. **Technical FAQ** — Visible `<dl>` matching `FAQPage` JSON-LD.
7. **Dark Multi-Column Footer** — Links, status/security certs, `/llms.txt`.

## 6. Do's & Don'ts + Responsive Behavior
- **Do**: Keep only **one** chromatic accent (`#10b981` or client's brand signal); let `#0d0f12` and `#9ca5b4` carry 90% of the viewport.
- **Don't**: Never mix purple-pink gradients, neon glow blurs, or heavy drop shadows on dark cards.
- **Mobile (390px)**: Stack Hero 7/5 → 1 column, keep telemetry/code blocks `overflow-x: auto` inside their own card so the page never overflows horizontally.
