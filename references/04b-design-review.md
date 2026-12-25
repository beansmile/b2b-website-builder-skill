# P4.5 · Design Review (after build, before browser verification)

Goal: catch visual regressions **before** P5 sign-off. A site can be accessible, fast, and
SEO-perfect while still looking like a template. This phase is the difference between "passes
QA" and "looks designed".

Run this after `npm run build` and before the full P5 suite. Fix hard blockers, re-run, then move
to P5. Two rounds maximum — then ship or escalate to the user.

## 1. Run the measurement

```bash
npm run build
npm run preview                      # in one terminal, or:
node <skill>/scripts/check_aesthetics.mjs \
  --url http://localhost:4321 \
  --start "npm run preview" \
  --out .site-brief/design-review \
  --pages /,/products/,/about/
node <skill>/scripts/check_design_variation.mjs \
  --url http://localhost:4321 --pages / \
  --against <skill>/docs/showcase \
  --history .site-brief/../design-history --genome .site-brief/design-genome.json \
  --stage site --out .site-brief/design-review
```

Outputs:

- `.site-brief/design-review/report.md` — per-page score, blockers, advisories
- `.site-brief/design-review/report.json` — machine-readable
- `.site-brief/design-review/design-variation.md` / `.json` — clone check against demos and history
- `.site-brief/design-review/desktop-<slug>.png` — 1440px full-page
- `.site-brief/design-review/mobile-<slug>.png` — 390px full-page

Exit codes: `0` no blockers, `1` hard blockers, `2` launch/usage failure. A score under 85 is a
warning, not a blocker — but it must be explained in the review record.

## 2. Read the screenshots, not only the score

Open the desktop and mobile images. Score each question below. The script cannot see composition,
hierarchy, or whether an image is a grey placeholder; you can.

1. 首屏是否有清晰的视觉主角（大图 / 视频 / 轮播 / 强图形），而不是标题+说明+按钮三件套？
2. H1 与正文是否有 ≥3.2× 的尺度对比？
3. 首屏是否只有 1 个实心 CTA + 1 条文字链接？
4. 全页是否有 ≥4 种构图，且相邻 section 不重复？
5. 明暗极性是否形成节奏，且暗场为 1–2 处？
6. 卡片网格是否 ≤1 处，且没有"边框+圆角+阴影"三件套？
7. 边框是否几乎看不见，层级主要靠表面色阶与留白？
8. eyebrow / kicker 是否 ≤3 个，且没有满屏大写英文？
9. 图片是否真正承担叙事（不是装饰），有统一色调、图注与真实 alt，且没有灰色空占位？
10. 手机首屏是否在一屏内看到标题、一句说明和 CTA，且无孤字/重叠？
11. 结构是否仍是某个 showcase / 预设示例的克隆（N1/N2）？
12. 首页 section 顺序是否来自 `design-genome.json`，而不是 `templates/pages/*`？
13. 顶栏是否撑得起首屏（≥80px、15px 导航、≥44px CTA），而不是 64px 小条？
14. Footer 是否是一个完整收尾（masthead / 联系 / 多列 / 法务），而不是 34px 链接条？

Copy `templates/design-review.template.md` to `.site-brief/design-review/record.md` and fill it in.
Record concrete fixes ("removed 3 eyebrow labels; changed hero CTA to text link"), not "improved
spacing".

## 3. Hard blockers — must be zero

| ID | Check | Why it blocks |
|---|---|---|
| A1 | Pure black `rgb(0,0,0)` section background or body text | Dead black reads cheap and fails tinted-neutral craft |
| A2 | More than 4 `.eyebrow` labels on a page | Eyebrow spam is the most common AI-template tell |
| A3 | H1 / body font-size < 3.0× on desktop | Timid scale is the second-most-common tell |
| A4 | More than 8 card-chrome elements (editorial-frameless family: 4) | Card floods flatten the page; use tables and hairline rows |
| A5 | Fewer than 3 distinct `data-composition` types on the first page | Means the page is a stack of the same section |
| A6 | Two consecutive sections with the same `data-composition` | Breaks rhythm immediately |
| V1 | `few-pictures`: fewer than 3 real visual/media slots on Home (inline SVG icons excluded) | Catches dry text-and-table pages before delivery (target 4–5) |
| V2 | `off-centre`: desktop (1440px) container L/R outer margin drift ≥ 32px | Catches broken centering, stray offsets, or asymmetric wrappers (warn ≥ 16px) |
| V3 | `edge-text`: mobile (390px) text within < 12px of viewport edge | Catches missing mobile container padding or cramped cards (warn < 14px) |
| V7 | `covered-text`: a heading line painted over by an opaque element (desktop or 390px) | A half-hidden headline reads as a broken page |
| N1 | Markup skeleton ≥88% similar to a shipped demo/history page | The page is a reskin, not a design |
| N2 | Composition sequence identical (LCS ≥99%) to a shipped demo/history page | Same section rhythm with new colours |
| N3 | Visible copy overlap ≥12% with a shipped demo/history page | Demo sentences survived the reskin |
| N4 | Banned demo phrase present in a delivered site | Sample data shipped as client copy |
| N5 | <4 sections, <3 distinct compositions, or consecutive duplicate compositions | Page is a stack, not a composition |
| N7 | Sibling directions A/B/C share a composition sequence or skeleton | Three palettes on one layout is one direction |
| C1 | Desktop header <64px (warn <80px) | A 64px bar reads as a small workshop, not a manufacturer |
| C2 | Desktop footer <240px (warn <320px) | A 34px legal strip is the classic 虎头蛇尾 |
| C3 | Primary nav link <13px (warn <14px); the utility strip is exempt | Tiny nav links signal a template |
| C4 | Footer column link <12.5px (warn <14px) | Footer links must carry real weight |

Fix these first. Everything else in the report (including `V4 blank-gap` ≥ 360px empty vertical stretch and `V5 text-wall` > 2 consecutive text-only sections) is advisory.

## 4. Common fixes

- **Eyebrow spam** — delete the label, keep the heading. Use section numerals (`01`) or mono
  metadata instead. Cap at 3 per page.
- **Timid scale** — raise the hero to `--text-display` and keep body at 16px. Do not scale body
  down to fake contrast.
- **Card flood** — replace cards with hairline rows, frameless plates, or a table. Keep at most
  one card grid per page.
- **Same composition** — reorder sections or swap one for `ProcessRail`, `SpecTable`,
  `GalleryStagger`, `ProjectIndex`, or `DarkStatement`.
- **Harsh borders** — lower border contrast toward `--color-line`; remove vertical table grids.
- **Text-only hero** — if the client has usable photography, replace the headline/paragraph/button
  hero with `HeroCarousel`, `HeroVideo`, or `HeroImageOverlay` (see `03-visual-direction.md §6b`).
- **Grey placeholders** — replace with `ArtPlate` (labelled abstract material study) or a real
  licensed photo registered in `assets.json`.
- **Low-contrast image text** — put band metrics on a dark glass panel or strengthen the scrim;
  check white text against the actual photo, not the token pair.
- **Mobile orphan / overlap / `V3 edge-text`** — shorten the headline, lower the mobile display
  floor (`--text-display` min 2.5rem), hide the hero caption below 900px, and ensure every mobile
  section container has at least `16px` (`1rem`) horizontal padding.
- **Dry page (`V1 few-pictures` / `V5 text-wall`)** — add a mid-page `ImageSplit` / `.media-grid`
  or full-bleed `ImageBand` (`21:9`) so Home carries 4–5 real visual/media slots (factory line,
  product macro, QC lab, packing/container, technical drawing or material plate).
- **Broken alignment (`V2 off-centre` / `V4 blank-gap`)** — unify section wrappers on `.container`
  with `margin-inline: auto`, remove stray negative margins or half-empty columns, and tighten
  oversized vertical gaps so no empty stretch exceeds 320px.
- **Clone finding (`N1`/`N2`)** — do not adjust colours. Re-open `design-genome.json`, pick a
  different hero type and re-derive the rhythm array (change at least 2 compositions and their
  order), then rebuild. If the genome itself was copied, rewrite it.
- **Copy overlap (`N3`/`N4`)** — delete the sentence and rewrite from the cited `fact:` IDs. Demo
  copy is never a content source.
- **Petty header (`C1`/`C3`)** — use `<Header size="grand">` (the default): 88px bar, 15px links,
  44px CTA, optional utility strip. Do not reintroduce `text-xs` nav links.
- **Small footer (`C2`/`C4`)** — use `<Footer>` with a `headline`, the masthead/contact block, and
  the oversized watermark. Target ≥320px desktop; legal meta may be 12px, but column links stay 15px.

## 5. Re-run and record

```bash
node <skill>/scripts/check_aesthetics.mjs --url http://localhost:4321 --out .site-brief/design-review
```

- Round 1: fix blockers.
- Round 2: fix any new blockers or remaining high-impact advisories.
- Then stop. Do not loop on subjective preferences; take those to the user.

Append the final score and remaining advisories to `.site-brief/design-review/record.md`. P5's
report will include the aesthetic score automatically when `run_verification.sh` runs (unless
`--no-aesthetics` is passed).

## 6. Do not game the checks

- Do not add hidden elements to change counts.
- Do not lower the score by deleting real content.
- Do not set `data-composition` values arbitrarily; they must describe the actual layout.
- The script measures; the review decides. A 100 score with a boring page is still a fail.
