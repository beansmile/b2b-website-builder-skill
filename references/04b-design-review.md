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
```

Outputs:

- `.site-brief/design-review/report.md` — per-page score, blockers, advisories
- `.site-brief/design-review/report.json` — machine-readable
- `.site-brief/design-review/desktop-<slug>.png` — 1440px full-page
- `.site-brief/design-review/mobile-<slug>.png` — 390px full-page

Exit codes: `0` no blockers, `1` hard blockers, `2` launch/usage failure. A score under 85 is a
warning, not a blocker — but it must be explained in the review record.

## 2. Read the screenshots, not only the score

Open the desktop and mobile images. Score each question below. The script cannot see composition,
hierarchy, or whether an image is a grey placeholder; you can.

1. 首屏是否有清晰的视觉主角，而不是标题+说明+按钮三件套？
2. H1 与正文是否有 ≥3.2× 的尺度对比？
3. 首屏是否只有 1 个实心 CTA + 1 条文字链接？
4. 全页是否有 ≥4 种构图，且相邻 section 不重复？
5. 明暗极性是否形成节奏，且暗场为 1–2 处？
6. 卡片网格是否 ≤1 处，且没有"边框+圆角+阴影"三件套？
7. 边框是否几乎看不见，层级主要靠表面色阶与留白？
8. eyebrow / kicker 是否 ≤3 个，且没有满屏大写英文？
9. 图片/图版是否有统一色调与图注，且没有灰色空占位？
10. 手机首屏是否在一屏内看到标题、一句说明和 CTA，且无孤字/重叠？

Copy `templates/design-review.template.md` to `.site-brief/design-review/record.md` and fill it in.
Record concrete fixes ("removed 3 eyebrow labels; changed hero CTA to text link"), not "improved
spacing".

## 3. Hard blockers — must be zero

| ID | Check | Why it blocks |
|---|---|---|
| A1 | Pure black `rgb(0,0,0)` section background or body text | Dead black reads cheap and fails tinted-neutral craft |
| A2 | More than 4 `.eyebrow` labels on a page | Eyebrow spam is the most common AI-template tell |
| A3 | H1 / body font-size < 3.0× on desktop | Timid scale is the second-most-common tell |
| A4 | More than 8 card-chrome elements (border + radius ≥8px + shadow) | Card floods flatten the page |
| A5 | Fewer than 3 distinct `data-composition` types on the first page | Means the page is a stack of the same section |
| A6 | Two consecutive sections with the same `data-composition` | Breaks rhythm immediately |

Fix these first. Everything else in the report is advisory.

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
- **Grey placeholders** — replace with `ArtPlate` (labelled abstract material study) or a real
  licensed photo registered in `assets.json`.
- **Mobile orphan / overlap** — shorten the headline, lower the mobile display floor
  (`--text-display` min 2.5rem), hide the hero caption below 900px.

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
