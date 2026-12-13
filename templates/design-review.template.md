# P4.5 Design Review Record

Project: {{PROJECT_NAME}}
Date: {{DATE}}
Reviewer: {{AGENT_OR_HUMAN}}
Pages reviewed: {{PAGES}}
Aesthetic score: {{SCORE}}/100 · hard blockers: {{BLOCKERS}}

Screenshots: `design-review/desktop-*.png`, `design-review/mobile-*.png`

## Findings

Score each question from the screenshots and the running site. Record the concrete fix, not an opinion.

| # | Question | Finding | Fix applied | Status |
|---|---|---|---|---|
| 1 | 首屏是否有清晰的视觉主角，而不是标题+说明+按钮三件套？ | | | |
| 2 | H1 与正文是否有 ≥3.2× 的尺度对比？ | | | |
| 3 | 首屏是否只有 1 个实心 CTA + 1 条文字链接？ | | | |
| 4 | 全页是否有 ≥4 种构图，且相邻 section 不重复？ | | | |
| 5 | 明暗极性是否形成节奏，且暗场为 1–2 处？ | | | |
| 6 | 卡片网格是否 ≤1 处，且没有"边框+圆角+阴影"三件套？ | | | |
| 7 | 边框是否几乎看不见，层级主要靠表面色阶与留白？ | | | |
| 8 | eyebrow / kicker 是否 ≤3 个，且没有满屏大写英文？ | | | |
| 9 | 图片/图版是否有统一色调与图注，且没有灰色空占位？ | | | |
| 10 | 手机首屏是否在一屏内看到标题、一句说明和 CTA，且无孤字/重叠？ | | | |
| 11 | 结构是否仍是某个 showcase / 预设示例的克隆（N1/N2）？ | | | |
| 12 | 首页 section 顺序是否来自 `design-genome.json`，而不是 `templates/pages/*`？ | | | |
| 13 | 顶栏是否撑得起首屏（≥80px、15px 导航、≥44px CTA），而不是 64px 小条？ | | | |
| 14 | Footer 是否是一个完整收尾（masthead / 联系 / 多列 / 法务），而不是 34px 链接条？ | | | |
| 15 | 是否先审计了旧站/CMS 的真实照片（`fetch_site_media.mjs`），并登记为 `client_confirmed`？ | | | |
| 16 | 若没有真实照片，`media-plan.md` 是否记录了缺口、责任人和客户豁免？ | | | |
| 17 | Header/favicon/OG 是否来自客户旧官网或品牌手册，而不是 starter ACME / 示例工业？ | | | |

## Round log

### Round 1

- Command: `node <skill>/scripts/check_aesthetics.mjs --url <url> --out .site-brief/design-review`
- Score before:
- Blockers fixed:
- Advisories accepted (with reason):
- `check_design_variation.mjs` before/after:
- Changed files:

### Round 2 (only if needed)

- Score before:
- Blockers fixed:
- Remaining advisories:
- Reason to stop:

## Sign-off

- [ ] 0 hard blockers
- [ ] Score ≥85
- [ ] Mobile checked at 390px
- [ ] Real fonts confirmed (`document.fonts.check`) when serif/mono are used
- [ ] All accepted advisories listed above
- [ ] `check_design_variation.mjs` clean (N1–N5, G1, no banned demo copy)
- [ ] Header ≥80px and footer ≥320px on desktop (C1/C2)
- [ ] `grep -rn "DEMO_COPY" src/` is empty
- [ ] Legacy site/CMS audited with `fetch_site_media.mjs`; usable photos imported and registered
- [ ] No published image left as `pending` / `consent: false` in `assets.json`
- [ ] If no real photos, `media-plan.md` records the debt + waiver
- [ ] Official logo/favicon/OG replace the starter assets (no ACME / 示例工业 / acme-industrial.example)
