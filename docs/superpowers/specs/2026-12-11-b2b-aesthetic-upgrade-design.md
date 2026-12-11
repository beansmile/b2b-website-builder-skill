# b2b-website-builder 视觉上限升级 · 设计稿

日期：2026-12-11
状态：待用户复核
视觉目标：`docs/design-preview/index.html`（三方向可交互原型）

## 1. 背景

现有 skill 的审美原则（`03b-aesthetic-craft.md`）已经足够专业，但产出仍然像模板站。根因不在文档，而在**规范的载体**：

1. `templates/astro/src/pages/` 没有页面模板，P4 只能从零拼装 15 个通用组件，最终回落为 `hero + eyebrow + 三列卡片`。
2. 组件库本身是模板味的来源：`HeroSplit` 是胶囊徽章 + 双并排按钮 + 深色 HUD 卡；`MetricsBand` / `BentoCapabilities` / `ProcessSticky` 共用同一套 section header 配方，没有节奏差。
3. `03b §5` 要求"主按钮 + 下划线文字次操作"，`global.css` 里的 `btn-secondary` 却是带边框底色的方按钮——规范与代码互相矛盾。
4. 只自托管 Inter / Inter Tight 两款无衬线；三套预设宣称使用 Cormorant / Baskerville / Didot，浏览器直接静默回退，高级感归零。
5. 验收只查 a11y / SEO / 性能，不查美观；P3 的漂亮 tile 无法保证 P4 不退化。

## 2. 目标与非目标

**目标**
- 把三套优先预设（工业制造、家具/建材/空间、外贸出口）做成**可运行的整页参考实现**，agent 改内容而不是从零搭积木。
- 用 13 个构图组件替代通用卡片组件，让"每页 ≥4 种构图"成为默认结果而不是纪律要求。
- 补齐真实可用的展示字体与等宽字体，消除静默回退。
- 新增可量化的视觉质检脚本和 P4.5 截图自审闭环，让"建歪了"能被拦住。
- 其余四套预设（SaaS / 咨询医疗 / 科研 / 深色科技）通过同一套 token 与 section 库降级覆盖，不单独做整页实现。

**非目标**
- 不改 P1 事实核查、P2 SEO/GEO 规划、RFQ 表单逻辑、Cloudflare 部署流程。
- 不引入前端框架、CSS-in-JS 或图表库；动效仍只用 `04-motion.md` 的预算。
- 不生成或伪造客户照片。
- 不保证四套非优先预设拥有独立整页配方。

## 3. 视觉目标（已确认）

原型 `docs/design-preview/index.html` 已验证三个方向：

| 方向 | 预设 | 核心手法 | 真实字体角色 |
|---|---|---|---|
| 01 工业 | `engineering-precision` | 技术制图、参数栏、发丝数据带、混合 Bento、规格表 | Inter Tight / Inter / JetBrains Mono |
| 02 空间 | `editorial-atelier` | 全出血材质图版、宋体大标题、错位画廊、编辑双栏、项目索引 | Instrument Serif / Inter / JetBrains Mono |
| 03 外贸 | `global-trade` | 航线图、双语层级、暗场数据带、产品矩阵、认证墙 | Inter Tight / Inter / JetBrains Mono |

原型中已修正的真实缺陷，将作为脚本的检测目标之一：表格列贴死、宋体大标题孤字、手机端图注压 CTA、Bento 图标语义错误。

## 4. 设计地基

### 4.1 字体包

新增/更新 `templates/astro/public/fonts/` 与 `src/styles/fonts.css`：

- `instrument-serif.woff2`（15KB，OFL）
- `instrument-serif-italic.woff2`（15KB，OFL）
- `jetbrains-mono-var.woff2`（31KB，OFL，400–700）
- 保留现有 `inter-latin-var.woff2`、`inter-tight-latin-var.woff2`
- 新增两份 OFL 许可证文本

规则：
- Latin 子集自托管；CJK 继续使用系统栈（宋体 / 苹方 / 雅黑），不加载全量 CJK 字体。
- `BaseLayout` 只 preload 当前方向实际使用的字体；未使用的 face 不 preload。
- `font-display: swap`；字体文件名与 token 中的 family 名必须一一对应。
- 总字体增量预算 ≤ 180KB（gzip 前）。

### 4.2 Token v2

`templates/tokens.template.css` 与 `templates/astro/src/styles/global.css` 同步修改，**token 名保持一一对应**。

新增：

```css
--font-serif: "Instrument Serif", "Songti SC", "Noto Serif SC", Georgia, serif;
--tracking-display: -0.04em;
--measure: 62ch;
--grid-cols: 12;
--radius-xs: 1px;
--radius-sm: 2px;
--radius-md: 3px;
--radius-lg: 6px;
--shadow-plate: none;
```

调整默认值（以工业方向为基线，预设覆盖）：

```css
--color-surface: #f2f1ec;
--color-surface-alt: #e9e8e2;
--color-surface-elevated: #f8f7f3;
--color-ink: #14181b;
--color-ink-muted: #596269;
--color-line: #d5d3cb;
--color-line-strong: #b7b5ac;
--color-surface-dark: #0e1215;
--color-surface-dark-alt: #171d22;
--color-surface-dark-elevated: #1f262c;
--color-ink-on-dark: #eef0ee;
--color-ink-on-dark-muted: #98a4a6;
--color-line-dark: #293238;
--color-brand: #1c4a44;
--color-brand-tint: #dfe8e4;
--color-brand-on-dark: #7fb9ae;
--color-accent: #b34e28;
--color-accent-hover: #963d1f;
--color-focus: #1f6f63;
--text-display: clamp(3rem, 6.2vw, 5.1rem);
--text-h1: clamp(2.4rem, 4vw, 3.4rem);
--text-h2: clamp(1.9rem, 3.4vw, 3rem);
--section-pad-y: clamp(4.5rem, 9vw, 8rem);
--container-max: 77.5rem;
```

约束：
- 不再把 `#ffffff` 作为默认 surface；中性色必须带品牌色温。
- 圆角最大 6px；禁止 12px+ 的卡片圆角成为默认。
- 卡片阴影保留但只作为可选工具，默认层级用发丝线 + 表面色阶。
- `btn-secondary` 改为文字下划线链接，删除带边框底色的次按钮样式。
- 三套优先预设的 `tokens.css` 采用原型中的色值与字体栈；其余预设改为使用已交付字体族。

## 5. 构图组件库

新建 `templates/astro/src/sections/`，13 个组件。每个组件在根元素输出：

- `data-composition="<name>"`：供视觉脚本统计构图种类与相邻重复。
- `data-surface="light|dark|alt"`：供脚本检查明暗节奏。

| 组件 | `data-composition` | 职责 | 关键 props / slot |
|---|---|---|---|
| `HeroEditorial.astro` | `hero-editorial` | 全出血图版 + 超大衬线标题 + 底部图注 | headline, lede, primaryCta, secondaryLink, caption, `slot="plate"` |
| `HeroSpec.astro` | `hero-spec` | 7/5 非对称标题 + 右侧发丝规格栏 | headline, lede, ctas, specs[], `slot="drawing"` |
| `ProofBand.astro` | `proof-band` | 4–6 指标发丝数据带，明/暗极性 | items[], tone |
| `CapabilityBento.astro` | `bento` | 混合跨度无边框板式 | items[]（含 span、index、drawing） |
| `ProcessRail.astro` | `process-rail` | 粘性左栏 + 编号右行 | steps[], heading |
| `SpecTable.astro` | `spec-table` | 语义表格，移动端首列吸附 | columns[], rows[], caption |
| `DarkStatement.astro` | `dark-statement` | 全出血暗场 + 一句标题 + 文字 CTA | headline, link, note |
| `EditorialSplit.astro` | `editorial-split` | 5/7 双栏 + 拉引言 + 规格行 | quote, attribution, body, specs[] |
| `GalleryStagger.astro` | `gallery-stagger` | `1.35fr/1fr` 错位画廊 + 图注 | items[]（image/artPlate, caption, meta） |
| `TrustWall.astro` | `trust-wall` | 发丝分隔 logo/认证墙 | items[], columns |
| `ProjectIndex.astro` | `project-index` | 编号索引行，hover 细节 | items[]（no, name, location, year, href） |
| `ArtPlate.astro` | `art-plate` | 真实图片槽位；无图时生成品牌色温抽象材质图版 | src?, alt, tone, caption?, ratio |
| `CtaClose.astro` | `cta-close` | 收尾 CTA，克制版式 | headline, primaryCta, secondaryLink |

`ArtPlate` 规则：
- 有真实图片时输出 `<img>`，保留宽高、`alt`、`loading`。
- 无图时输出纯 CSS/SVG 材质图版，带 `aria-label` 说明"抽象材质示意，非实拍"。
- 禁止输出灰色空占位框；禁止把示意图描述成客户工厂/产品。

保留：`Header`、`Footer`、`FaqSection`、`RfqForm`、`Seo`、`Fact`、`SpecSelector`（按新 token 重设样式）。
删除：`HeroSplit`、`HeroFullBleed`、`MetricsBand`、`BentoCapabilities`、`ProcessSticky`、`LogoWall`、`EditorialGallery`、`ProjectCards`。

所有 section 共用：
- 统一的 `container`、`--section-pad-y` 与 section 根元素属性。
- 标题最多 2 个字体族 + 1 个 mono；参数与数字 `tabular-nums`。
- 每页 `eyebrow` 总数 ≤3；section 编号使用 mono 数字而非 eyebrow。

## 6. 页面级参考实现

新增 `templates/pages/`：

| 文件 | 用途 | Section 顺序 |
|---|---|---|
| `home-industrial.astro` | 工业制造首页 | HeroSpec → ProofBand(light) → CapabilityBento → SpecTable → ProcessRail → DarkStatement → TrustWall → CtaClose |
| `home-atelier.astro` | 家具/空间首页 | HeroEditorial → ProofBand(dark) → GalleryStagger → EditorialSplit → ProjectIndex → DarkStatement → TrustWall → CtaClose |
| `home-export.astro` | 外贸出口首页 | HeroSpec → ProofBand(dark) → CapabilityBento → SpecTable → TrustWall → DarkStatement → CtaClose |
| `product-detail.astro` | 产品详情 | HeroSpec → SpecTable → ProcessRail → GalleryStagger → FaqSection → RfqForm |
| `about.astro` | 关于/工厂 | HeroSpec → EditorialSplit → ProofBand(light) → TrustWall → CtaClose |

规则：
- 文件复制到项目 `src/pages/`，import 路径按目标位置书写。
- 所有示例文案用 `DEMO_COPY` 标记；P4 结束前 `grep -rn "DEMO_COPY" src/` 必须为空。
- 页面必须从 `src/data/company.json` 读取公司事实；示例数字只能出现在 `DEMO_COPY` 区块。
- P4 文档明确要求：参考实现必须至少改动 3 处（品牌色、字体角色、视觉锚点），禁止原样复制。
- 每个首页必须满足：≥4 种 `data-composition`、≤1 处卡片网格、1–2 个暗场、1 个发丝数据/表格处理。

## 7. P3 与 P4 对齐

改造 `templates/style-tile.template.html`：

- 保留 viewer 外壳：三方向、并排、桌面/移动切换、对比度实算。
- 三个方向的正文改为对应页面配方的缩略版，section 顺序与 P4 配方一致。
- 内嵌 `Instrument Serif` 与 `JetBrains Mono` 的 base64 字体（约 61KB → base64 81KB）；正文用系统 Inter/苹方回退，严格控制体积。
- 每个方向包含：真实字体 specimen、明/暗对比度、非对称 hero、发丝数据带、两种不同构图、ArtPlate 兜底、1 个动效样本。
- Gate 3 增加防模板化自检：首屏 CTA 层次、构图种类、eyebrow 数量、真实字体是否加载。

## 8. 视觉质检（P4.5）

### 8.1 `scripts/check_aesthetics.mjs`

```bash
node <skill>/scripts/check_aesthetics.mjs \
  --url http://localhost:4321 \
  --out .site-brief/design-review \
  [--start "npm run preview"] \
  [--pages /,/products] \
  [--json]
```

行为：
- `--pages` 默认为 `/`；`--start` 负责启动并在结束后关闭 preview 进程。
- 用 Playwright 打开页面，采集 `main` 内 section 的 `data-composition`、`data-surface` 与计算样式。
- 输出 `report.md`、`report.json`、`desktop-<slug>.png`、`mobile-<slug>.png`（1440×900 / 390×844，全页截图）。
- 退出码：0 = 无硬阻塞；1 = 有硬阻塞；2 = 用法/启动失败。

检测项与阈值：

| ID | 检测 | 硬阻塞 | 建议 |
|---|---|---|---|
| A1 | 纯黑 / 死灰 | 大面积 `rgb(0,0,0)` 的 section 背景或正文颜色 | 非大面积元素使用纯黑 |
| A2 | eyebrow 泛滥 | >4 个/页 | 4 个/页（目标 ≤3） |
| A3 | 字号对比 | H1 / 正文 <3.0（桌面） | <3.2 |
| A4 | 卡片泛滥 | >8 个/页（边框 + 圆角≥8px + 阴影同时存在） | >4 个/页 |
| A5 | 构图种类 | 首个页面 <3 种 | 首个页面 <4 种 |
| A6 | 相邻构图重复 | 连续两个相同 `data-composition` | — |
| A7 | 圆角泛滥 | — | radius ≥12px 的元素占比 >15% |
| A8 | 边框过硬 | — | 边框与背景对比 >2.2:1 |
| A9 | 毛玻璃泛滥 | — | `backdrop-filter` 元素 >2 个 |
| A10 | 字体族过多 | — | >3 个 computed family |
| A11 | 正文行宽 | — | <30 或 >90 字符宽 |
| A12 | section 内边距 | — | 桌面 <56px |
| A13 | 视觉资产 | — | section ≥4 且无 `img` / `ArtPlate` |
| A14 | 暗场节奏 | — | 无 `data-surface="dark"` |

评分：`score = max(0, 100 - 25×硬阻塞数 - 3×建议数)`。通过线：0 硬阻塞且 score ≥85。

### 8.2 P4.5 设计自审闭环

新增 `references/04b-design-review.md`，并在 `SKILL.md` 中把流程改为：

```
P4 Build → P4.5 Design Review → P5 Browser Verification → Gate 4
```

流程：
1. 启动 preview，运行 `check_aesthetics.mjs`，读取报告与桌面/移动截图。
2. 按模板 `templates/design-review.template.md` 回答 10 个视觉问题，逐条记录"发现 / 修法 / 状态"。
3. 修复后重跑脚本与截图；最多 2 轮。
4. 结果写入 `.site-brief/design-review/report.md`，并在 P5 报告中引用分数与剩余建议。

10 个视觉问题：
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

### 8.3 与 P5 集成

- `run_verification.sh` 在报告末尾附上 `check_aesthetics.mjs` 的分数与硬阻塞数。
- P5 的通过条件保持"a11y 0 违规、无 blocker"，并新增"视觉硬阻塞 0、score ≥85"。
- 视觉建议项不阻塞交付，但必须在报告中列出。

## 9. 文件变更清单

**新增**
- `docs/design-preview/`（原型，已存在）
- `templates/pages/{home-industrial,home-atelier,home-export,product-detail,about}.astro`
- `templates/astro/src/sections/`（13 个组件）
- `templates/astro/public/fonts/{instrument-serif,instrument-serif-italic,jetbrains-mono-var}.woff2`
- `templates/astro/public/fonts/{OFL-instrument-serif,OFL-jetbrains-mono}.txt`
- `templates/design-review.template.md`
- `references/04b-design-review.md`
- `scripts/check_aesthetics.mjs`

**修改**
- `SKILL.md`（流程插入 P4.5，P3/P4 描述更新）
- `references/03-visual-direction.md`（组件与配方索引、字体一致性）
- `references/03b-aesthetic-craft.md`（改为脚本可验证的条目）
- `references/02-sitemap-content.md`（移除旧组件引用）
- `references/05-build-astro.md`（复制清单、配方选择、DEMO_COPY、视觉门禁）
- `references/06-browser-verification.md`（引用视觉报告）
- `templates/tokens.template.css`
- `templates/astro/src/styles/global.css`
- `templates/astro/src/styles/fonts.css`
- `templates/style-tile.template.html`
- `templates/designs/{engineering-precision,editorial-atelier,global-trade}.md`
- `templates/designs/{modern-product,dark-tech-platform,calm-authority,editorial-research}.md`（字体栈与 section 引用）
- `README.md`（视觉预设表与流程说明）

**删除**
- 8 个旧构图组件（见 §5）

## 10. 验收标准

在临时 Astro 项目中用三套首页配方各建一次，并替换 `DEMO_COPY`：

- `npm run build` 通过。
- 三个首页：`data-composition` 种类 ≥4，相邻不重复；≤1 处卡片网格；1–2 个 `data-surface="dark"`；≥1 个发丝数据/表格 section。
- `check_aesthetics.mjs`：0 硬阻塞，score ≥85，三页均通过。
- 桌面 H1/正文 ≥3.2；手机无横向滚动；首屏标题不产生孤字（人工复核）。
- `document.fonts.check('16px "Instrument Serif"')` 在 atelier 页面为 true；无 404 字体。
- 三者 P3 tile 与 P4 配方使用同一字体栈与 section 顺序。
- 现有 `run_verification.sh` 全量通过，a11y 0 违规，无新增 blocker。
- `grep -rn "DEMO_COPY" src/` 为空；`grep` 无硬编码 hex（`global.css` 除外）。

## 11. 实施顺序

1. 字体 + token + `global.css` / `fonts.css`。
2. `ArtPlate` 与 12 个其他 section 组件。
3. 5 个页面配方。
4. 三套优先预设文档 + 其余预设字体映射。
5. 重构 P3 style tile。
6. `check_aesthetics.mjs` + `design-review.template.md` + `04b-design-review.md`。
7. 文档与 SKILL.md 接线。
8. 临时项目验收 + 截图，修复至达标。

## 12. 风险与缓解

| 风险 | 缓解 |
|---|---|
| 字体增加 ~180KB | 只 preload 实际使用的 face；CJK 不走 webfont；预算实测 |
| 启发式误报 | 只保留 4 条硬阻塞；其余为建议；阈值可按报告调整 |
| 参考页面被原样复制 | 3 套不同配方 + 强制改 3 处 + `DEMO_COPY` grep |
| 组件面变大难维护 | 共享 token、统一 section 外壳、每个组件单一职责 |
| 旧项目升级断链 | skill 模板按项目复制；文档与删除同步更新 |
| 视觉脚本拖慢 CI | 只跑首页与关键页，默认 2 个视口；可用 `--pages` 限定 |

## 13. 假设

- Instrument Serif 与 JetBrains Mono 均为 OFL，可再分发；已下载并核验。
- 三套优先方向覆盖大多数实际项目；其余四套接受同一套 section 库的降级表达。
- 视觉质检以 Chromium 计算样式为准，不替代人工审美判断。
