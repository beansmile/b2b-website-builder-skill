# b2b-website-builder

面向真实 B2B 企业的全流程官网构建 Skill（支持 Gemini / Antigravity、Claude Code、Cursor、Codex 等遵循 Agent Skills 规范的 AI Agent）。

不同于“一句话生成模板落地页”，本 Skill 通过 **事实证据核查 → SEO/GEO 页面规划 → 交互式视觉与动效提案 → Astro + Tailwind 工程开发 → 真浏览器自动质检 → 授权部署 Cloudflare** 的分层闸门流程，交付可上线、可追溯、兼顾传统搜索引擎（SEO）与 AI 搜索引用（GEO）的真实企业官网。

```
P0 需求采集 ─▶ P1 事实核查 ─[Gate 1]─▶ P2 站点与 SEO/GEO ─[Gate 2]─▶ P3 视觉与动效 ─[Gate 3]─▶ P4 构建 ─▶ P5 浏览器验收 ─[Gate 4: CF 授权]─▶ P6 上线部署
```

---

## 核心特点

- **零编造（No Fabrication）**：官网上的每一项公司声明（成立年份、数据指标、客户名单、资质认证、案例、地址）都必须来自 `.site-brief/facts.json` 中已核实（`verified`）或书面确认（`client_confirmed`）的条目。未核实的内容绝不硬写，而是明确列为待补充项。
- **文件驱动，不靠“聊天记忆”**：每个阶段都会把产物沉淀到项目根目录的 `.site-brief/` 文件夹，后续阶段只读取这些文件，保证长流程不漂移、可审计、可随时交接。
- **四道人工闸门（4 Gates）**：在事实核查、站点规划、视觉选型、Cloudflare 部署前都会主动暂停并提交清单，经你/客户明确批准后才进入下一阶段，所有决策记录在 `.site-brief/decisions.md`。
- **原生 SEO + GEO 双引擎就绪**：内置搜索词与 AI 提问意图映射、语义化 JSON-LD（转义防注入、`@id` 实体关联、hreflang 自引用）、`llms.txt` / `llms-full.txt`、构建期生成的 `robots.txt`（可配置 AI 训练/引用策略）、`sitemap-index.xml`、自托管字体、安全响应头、品牌 OG 图生成与中英文长度感知校验。
- **真浏览器自动质检**：通过 Playwright + axe-core + Lighthouse 自动检查桌面/移动端视口、首屏 CTA、断图、死链、无障碍（a11y = 0 违规）、键盘导航、减弱动效、表单、事实一致性与 GEO 完整性，清零阻塞项后才允许交付。
- **设计参考实现 + 视觉质检**：内置 7 套预设、4 类设计家族（无框编辑 / 软质产品 / 技术工业 / 温暖机构）与 23 个构图组件，但 **预设只是语法库，不是共享组件库**；P3 的对比面板外壳不携带任何共享页面 CSS，家族、几何、导航、Hero、证明装置、Footer 由 18 轴基因组逐项目决定；P4 允许为选定方案新写专属 Astro section。P4.5 用 `check_aesthetics.mjs` 与 `check_design_variation.mjs` 同时检查视觉、克隆、基因组执行与 Header/Footer 尺度，避免"同行业一张皮"和"3 套方案换皮"。
- **设计验收模式（售前 / 比稿）**：不接真实客户，也能用「换行业样本 → 3 个方向对比 → 落 1 个完整首页 → 自动质检」在 1–2 天内证明设计能力。协议、完成定义与本次 run 暴露的回归清单见 [docs/design-acceptance-method.md](docs/design-acceptance-method.md)。

---

## 设计案例展示（Showcase）

### 新版 · 三种不同骨相（重构后）

同一份 XUMU 木作内容，分别用 **Editorial / Frameless**、**Soft Product / Floating**、**Technical / Industrial** 三个家族生成。导航、Hero、几何、信息模块、Footer 全部不同：

<a href="demo-redesign/compare-side.jpg">
  <img src="demo-redesign/compare-side.jpg" alt="三种设计家族并排对比：无框编辑、软质产品、技术工业" width="100%" />
</a>

| A · Editorial / Frameless | B · Soft Product / Floating | C · Technical / Industrial |
|---|---|---|
| <a href="demo-redesign/a-desktop.jpg"><img src="demo-redesign/a-desktop.jpg" alt="Direction A" width="100%" /></a> | <a href="demo-redesign/b-desktop.jpg"><img src="demo-redesign/b-desktop.jpg" alt="Direction B" width="100%" /></a> | <a href="demo-redesign/c-desktop.jpg"><img src="demo-redesign/c-desktop.jpg" alt="Direction C" width="100%" /></a> |
| 衬线大字 · 索引 Hero · 无框图版 | 悬浮胶囊 · 配置器画布 · 大圆角 Bento | 技术立面 · 规格矩阵 · 紧凑技术 Footer |
| [完整 HTML](demo-redesign/index.html) | [完整 HTML](demo-redesign/b.html) | [完整 HTML](demo-redesign/c.html) |

本地打开 [demo-redesign/compare.html](demo-redesign/compare.html) 可切换 A/B/C、并排、1440/390 视口。

### 旧版 · 共享瑞士细线组件（历史对比）

以下 3 套旧版 showcase（`docs/showcase/`）保留为历史对比样本；它们仍共享一套瑞士细线组件，正是新版要解决的问题。

<table>
  <tr>
    <td width="33.3%" valign="top">
      <a href="docs/showcase/01-engineering-precision__desktop.jpg">
        <img src="docs/showcase/01-engineering-precision__desktop.jpg" alt="Showcase 01 · Engineering Precision — Kestrel Thermal Systems" width="100%" />
      </a>
      <br />
      <b>01 · 精密工业（浅灰网格）</b><br />
      <code>engineering-precision</code> · 储能液冷装备<br />
      <a href="docs/showcase/01-engineering-precision__desktop.jpg">桌面全页</a> · <a href="docs/showcase/01-engineering-precision__mobile.jpg">移动 390px</a> · <a href="docs/showcase/01-engineering-precision.html">HTML</a>
    </td>
    <td width="33.3%" valign="top">
      <a href="docs/showcase/02-editorial-atelier__desktop.jpg">
        <img src="docs/showcase/02-editorial-atelier__desktop.jpg" alt="Showcase 02 · Editorial Atelier — Soraia Architectural Surfaces" width="100%" />
      </a>
      <br />
      <b>02 · 建筑空间（暖石材画廊）</b><br />
      <code>editorial-atelier</code> · 建筑微水泥与石材<br />
      <a href="docs/showcase/02-editorial-atelier__desktop.jpg">桌面全页</a> · <a href="docs/showcase/02-editorial-atelier__mobile.jpg">移动 390px</a> · <a href="docs/showcase/02-editorial-atelier.html">HTML</a>
    </td>
    <td width="33.3%" valign="top">
      <a href="docs/showcase/03-dark-tech-platform__desktop.jpg">
        <img src="docs/showcase/03-dark-tech-platform__desktop.jpg" alt="Showcase 03 · Dark Tech Platform — Helix Compute Fabric" width="100%" />
      </a>
      <br />
      <b>03 · AI 算力平台（深色原生）</b><br />
      <code>dark-tech-platform</code> · GPU 推理与调度<br />
      <a href="docs/showcase/03-dark-tech-platform__desktop.jpg">桌面全页</a> · <a href="docs/showcase/03-dark-tech-platform__mobile.jpg">移动 390px</a> · <a href="docs/showcase/03-dark-tech-platform.html">HTML</a>
    </td>
  </tr>
</table>

---

## 快速安装

### 方式一：把 GitHub 链接直接发给 Agent 自动安装（推荐）

直接复制下面这句话发给你的 AI Agent（Antigravity / Gemini / Claude Code / Cursor / Codex 等）：

> 帮我安装这个 Skill：https://github.com/beansmile/b2b-website-builder-skill ，请按仓库 README 中的「Agent 自动安装步骤」完成克隆、依赖安装和自检。

<details open>
<summary><b>🤖 Agent 自动安装步骤（供 AI Agent 读取并执行）</b></summary>

当你收到用户要求安装 `https://github.com/beansmile/b2b-website-builder-skill` 时，请按以下顺序自动执行：

1. **检查基础环境**：确认本机已安装 `git` 和 `node`（要求 **Node.js ≥ 20**）。若版本低于 20，先提示用户升级 Node.js。
2. **确定安装目录**：根据你当前运行的 Agent 环境，选择对应的 Skills 目录（若不确定，优先全局目录，或询问用户是否安装到当前项目）：
   - **Gemini / Antigravity（全局）**：`~/.gemini/config/skills/b2b-website-builder`
   - **Claude Code（全局）**：`~/.claude/skills/b2b-website-builder`
   - **Cursor / 通用项目级**：`<当前项目根目录>/.agents/skills/b2b-website-builder`
3. **克隆或更新仓库**：
   ```bash
   SKILL_DIR="${SKILL_DIR:-$HOME/.gemini/config/skills/b2b-website-builder}"
   mkdir -p "$(dirname "$SKILL_DIR")"
   if [ -d "$SKILL_DIR/.git" ]; then
     git -C "$SKILL_DIR" pull --ff-only
   else
     git clone https://github.com/beansmile/b2b-website-builder-skill.git "$SKILL_DIR"
   fi
   ```
4. **安装校验脚本依赖与 Playwright Chromium**（每台机器仅需一次）：
   ```bash
   cd "$SKILL_DIR/scripts" && npm install && npx playwright install chromium
   ```
5. **运行安装自检**：
   ```bash
   node "$SKILL_DIR/scripts/check_facts.mjs" "$SKILL_DIR/templates/facts.template.json"
   ```
6. **回报结果**：向用户确认安装路径、Node 版本、依赖与自检状态，并告知可以直接说 `用 b2b-website-builder 给 <公司名> 做官网` 开始使用。

</details>

### 方式二：手动安装

```bash
# 1. 克隆到全局 Skills 目录（如需项目级安装，将目标路径改为 <项目>/.agents/skills/b2b-website-builder）
git clone https://github.com/beansmile/b2b-website-builder-skill.git ~/.gemini/config/skills/b2b-website-builder

# 2. 安装验收依赖与无头浏览器（需 Node.js >= 20）
cd ~/.gemini/config/skills/b2b-website-builder/scripts
npm install
npx playwright install chromium

# 3. 验证环境正常
node check_facts.mjs ../templates/facts.template.json
```

---

## 客户需要提供哪些素材？

不需要一开始把所有东西都准备得十全十美——**先给“启动必备”即可开工**，其余素材可以在 P1（事实核查）和 P3（视觉选型）阶段按 Agent 给出的缺口清单逐步补齐。

### 1. 启动必备（P0 最小输入，缺一不可）

| 素材项 | 说明 | 示例 |
|---|---|---|
| **公司全称与品牌名** | 法定全称（中/英文）+ 对外品牌简称，用于锁定唯一主体 | 深圳市某某精密科技有限公司 / Acme Precision |
| **主域名 / 现有官网** | 已有官网链接或计划使用的域名（老站改版可直接抓取核对） | `https://www.acme-precision.com` |
| **目标市场与语言** | 面向国内还是出海、需要单语还是双语/多语 | 简体中文 + 英文（欧美/东南亚买家） |
| **建站核心目标与主转化动作** | 希望访客看完做什么 | 获取询盘（RFQ 表单）、招代理商、预约演示、下载规格书 |

### 2. 事实与信任背书素材（P1 核查用，强烈建议提供）

- **公司介绍资料**：企业宣传册 PDF、BP / 招商 PPT、产品手册、过往介绍文档。
- **产品与服务清单**：核心产品线/服务分类、关键技术参数、适用行业与服务区域。
- **真实联系方式**：销售邮箱、联系电话、公司/工厂地址、工作时间、询盘表单接收人。
- **合规信息**：中国大陆 ICP 备案号（如适用）、隐私/合规联系邮箱、页脚公司注册信息。
- **高风险背书凭证**（如希望展示在官网上，**必须**附带证明文件或公开可查链接，放入 `.site-brief/evidence/`）：
  - **关键数据指标**：如“出口 46 个国家”“年产能 500 万件”（需标注统计时间 `asOf`，超过 24 个月会提示更新）。
  - **资质认证与荣誉**：ISO 证书扫描件/编号查询链接、专利号、行业奖项官方页面。
  - **客户 Logo 与案例**：客户 Logo 展示**必须获得书面授权**；案例需有可核实的背景与结果。

> **为什么这么严格？**
> B2B 买家和 AI 搜索引擎都会交叉核验企业声明。凡是缺少证据的高风险声明，Agent 会标为 `pending` 并在 Gate 1 列出具体缺口清单，不会自行编造，避免给客户带来合规或信任风险。

### 3. 品牌与视觉素材（P3 视觉提案用，有则更好）

- **Logo 源文件**：优先 SVG / PNG 透明底（含浅色底与深色底版本）。
- **品牌 VI 规范**：品牌主色/辅助色色号、字体规范（如已有旧官网或 VI 手册，Agent 会优先提取并保留原品牌色，不会强行改色）。
- **实拍图**：工厂产线、产品实拍、项目现场、团队照片（建议宽度 ≥ 800px）。若是老官网改版，Agent 也可运行 `scripts/fetch_site_media.mjs` 自动筛选旧站高清图片供你确认。
- **视觉参考（可选）**：2–3 个喜欢的标杆官网链接 + 1 个不喜欢的网站（并简单说明原因）。

> **客户没有好看的实拍图怎么办？**
> 这是 B2B 建站最常见的情况。本 Skill **绝不使用“握手图”等廉价图库，也绝不 AI 伪造工厂/员工照**，而是按优先级采用：技术原理/工艺流程 SVG 示意图 → 基于真实数据的可视化图表 → 精细排版的参数规格表 → 图标能力矩阵 → 现有实拍图统一色调精修。

### 4. 上线与询盘配置（P6 部署前在 Gate 4 确认）

- **Cloudflare 账号权限**：本地执行 `npx wrangler login`（切勿在聊天中粘贴 Token），明确部署到预览域名（`*.workers.dev`）还是正式自定义域名。
- **询盘表单接收方式**（如无自有后端，可使用内置 Cloudflare Worker 模板）：Cloudflare Turnstile 站点密钥 + 接收通知的 Webhook（如飞书/企业微信/Slack 群机器人）。

---

## 工作方式与完整流程

本 Skill 采用 **6 阶段 + 4 闸门** 的协作模式。你可以把它理解成一支按交付物验收的建站团队：**每完成一个关键里程碑就停下来给你看成果、列清问题，你点头后再往下走**。

| 阶段 | 核心工作 | 产出文件（位于 `.site-brief/`） | 闸门（Gate） |
|---|---|---|---|
| **P0 需求采集** | 收集公司身份、目标市场、业务目标与客户已有素材，初始化 `.site-brief/` 模板 | `.site-brief/` 目录初始化 | 无闸门（身份未明确前不启动调研） |
| **P1 事实核查** | 提取客户资料中的所有声明，并与工商/官媒/认证官网等公开来源交叉核对，运行 `check_facts.mjs` 校验 | `facts.json`、`research-notes.md` | **Gate 1**：汇报可发布事实数、冲突项（`conflict`）、待补证据项（`pending`）及可能被隐藏的区块，等你确认 |
| **P2 站点与 SEO/GEO 规划** | 先做搜索词与 AI 提问意图映射，再定页面结构、单页唯一主 CTA，并撰写引用事实 ID（如 `[[fact:company.founded_year]]`）的 UI-ready 内容大纲 | `sitemap.md`、`content/<page>.md` | **Gate 2**：确认站点地图、关键词/GEO 意图映射、各页模块清单、CTA 与内容缺口 |
| **P3 视觉方向、架构与动效** | 提取原有 Brand VI（可选提炼标杆站参考），用 `generate_design_genome.mjs` 生成 18 轴差异化基因组（先选设计家族：无框编辑 / 软质产品 / 技术工业 / 温暖机构；A/B/C 至少 3 个结构轴不同、同行业历史 ≥3 轴差异），再打包成**单文件交互式视觉对比面板**；先自我审校与反克隆检查，再**自动在浏览器打开**供你挑选；选定后冻结设计系统与页面架构蓝图 | `design-genome.json`、`style-tiles/index.html`、`DESIGN.md`、`tokens.css`、`visual-direction.md`、`ui-architecture/<page>.md` | **Gate 3**：在浏览器中对比 2–3 套风格（支持桌面/移动切换与并排对比）、确认色彩对比度、版式节奏、图片策略与动效预算 |
| **P4 工程构建** | 脚手架化 Astro + Tailwind 工程，按 `design-genome.json` 的节奏从 `src/sections/*` 组装页面，将核实后的事实导出到 `src/data/company.json`（组件仅从此处读数），落地 `llms.txt`、`llms-full.txt`、JSON-LD、OG 图与克制动效 | Astro 站点源码、`wrangler.jsonc` | 无闸门（直接进入 P4.5） |
| **P4.5 设计自审** | 运行 `check_aesthetics.mjs` 与 `check_design_variation.mjs`，看桌面/移动全页截图，按 14 项视觉问题自审并修复硬阻塞（含 N1–N7、G1 与 C1–C4），最多两轮 | `design-review/report.md`、`design-variation.md`、截图、`record.md` | 无闸门（清零视觉与克隆硬阻塞后进入 P5） |
| **P5 真浏览器验收** | 构建站点并运行全套自动化验收脚本（Playwright + axe-core + Lighthouse），修复所有阻塞项直至零 blocker | `verification/report.md`、`report.json` 及多端截图 | **Gate 4（Cloudflare 部署授权）**：展示验收报告与截图，确认账号、目标域名、覆盖影响、DNS 与表单配置后才允许部署 |
| **P6 上线部署与交付** | 验证 `wrangler whoami`，部署至 Cloudflare Workers (Static Assets)，对线上地址跑一轮冒烟测试并输出最终交付摘要 | 线上 / 预览 URL + 冒烟测试结果 | 完成交付 |

---

## 如何使用

安装完成后，在目标项目目录中对 Agent 说出你的需求即可触发，例如：

- **从零新建官网**
  > 用 b2b-website-builder 给「某某精密制造有限公司」（官网 `https://example.com`）做一个中英双语 B2B 官网，主打欧美工业采购询盘。这是我们的公司介绍 PDF 和产品手册：`<文件路径>`。
- **老官网改版升级**
  > 用 b2b-website-builder 重构我们现有的官网 `https://example.com`，保留原有品牌蓝，重点提升 GEO/AI 搜索收录和移动端询盘体验。
- **先单独核查或验收已有站点**
  ```bash
  # 单独校验事实库是否符合证据规则
  node ~/.gemini/config/skills/b2b-website-builder/scripts/check_facts.mjs .site-brief/facts.json

  # 单独校验图片素材清单与磁盘文件
  node ~/.gemini/config/skills/b2b-website-builder/scripts/check_assets.mjs .site-brief/assets.json --public public

  # 只跑视觉质检（P4.5）
  node ~/.gemini/config/skills/b2b-website-builder/scripts/check_aesthetics.mjs \
    --url http://localhost:4321 --start "npm run preview" \
    --out .site-brief/design-review --pages /,/products/,/about/

  # 反模板门禁（P3 Gate 3 / P4.5；结构克隆与 demo 文案会直接失败）
  node ~/.gemini/config/skills/b2b-website-builder/scripts/check_design_variation.mjs \
    --url http://localhost:4321 --pages / \
    --against ~/.gemini/config/skills/b2b-website-builder/docs/showcase,~/.gemini/config/skills/b2b-website-builder/demo-preview \
    --stage site --out .site-brief/design-review

  # P3 生成差异化设计基因组（种子 = 域名 + 目标 + 年月）
  node ~/.gemini/config/skills/b2b-website-builder/scripts/generate_design_genome.mjs \
    --domain client.com --industry furniture --goal lead-gen \
    --history .site-brief/../design-history \
    --out .site-brief/design-genome.json

  # 对本地构建站点跑完整验收（自动启停 preview 服务，并附带视觉分数）
  bash ~/.gemini/config/skills/b2b-website-builder/scripts/run_verification.sh \
    --project . --url http://localhost:4321 --start "npm run preview"
  ```

---

## 内置 B2B 视觉风格预设

在 P3 阶段，Agent 会先保留客户原有 Brand VI，再从 `templates/designs/` 中挑选 2–3 套最贴合行业的预设生成交互式对比面板：

| 预设模板 | 气质特征 | 典型适用行业 |
|---|---|---|
| `engineering-precision.md` | 精密网格、参数表、数据克制感 | 工业制造、精密零部件、硬件设备 |
| `calm-authority.md` | 大留白、衬线大标题、沉稳专业 | 咨询、金融、法律、医疗健康 |
| `modern-product.md` | 明亮界面层次、产品化卡片 | B2B SaaS、企业平台、技术服务 |
| `global-trade.md` | 双语清晰、航线/合规信任感 | 外贸出口、跨境物流、OEM/ODM |
| `dark-tech-platform.md` | 深色原生、细边框层次、单色信号点缀 | AI 基础设施、开发者工具、网络安全 |
| `editorial-research.md` | 暖纸质感、长文研究与技术叙事 | AI 实验室、生物科技、智库与研发机构 |
| `editorial-atelier.md` | 全出血画廊、暖石材与极细分割线 | 建筑空间、家具定制、高端制造与材料 |

三套优先预设（工业、空间、外贸）各自有可运行的整页参考实现（`templates/pages/home-industrial|home-atelier|home-export.astro`），但它们只是**一种可行排布**，不是版式合同。其余四套预设共享同一套 18 个构图组件与 token。

**反模板机制（P3 必做）**：用 `generate_design_genome.mjs` 以「域名 + 目标 + 年月」为种子生成 `.site-brief/design-genome.json`，从 13 个设计轴（页面模型、Hero、节奏、网格、字体、明暗序列、证明装置、媒体、导航、签名细节、文案语气、密度曲线、Footer）重新推导首页；三个方向至少要在 3 个**结构性**轴上不同，不能只换颜色和字体。同行业历史项目会自动比对，保证 ≥3 轴差异。预设的示例顺序、`docs/showcase/*` 与 `demo-preview/*` 的 markup 都禁止直接复用。Gate 3 前和 P4.5 各跑一次 `check_design_variation.mjs`，结构克隆、相同构图序列、demo 文案残留都会直接阻塞。详见 [references/03c-design-variation.md](references/03c-design-variation.md)。

---

## 仓库目录结构

```text
b2b-website-builder-skill/
├── SKILL.md                      # 总控编排：阶段定义、4 道闸门与不可违背规则
├── references/                   # 按阶段按需加载的操作手册（P1–P6）
│   ├── 01-company-research.md    # P1 事实核查与证据分级规则
│   ├── 02-sitemap-content.md     # P2 站点地图、搜索词/GEO 意图映射与内容规范
│   ├── 03-visual-direction.md    # P3 视觉方向、版式词汇、图片策略与对比面板规范
│   ├── 03b-aesthetic-craft.md    # 视觉工艺标准（网格、留白、字距、11 项成品基准）
│   ├── 03c-design-variation.md   # 反模板合同：Design Genome、节奏推导、行业轮换与克隆门禁
│   ├── 04-motion.md              # 动效原则与克制动效预算
│   ├── 04b-design-review.md      # P4.5 视觉质检、14 项自审与修复闭环
│   ├── 05-build-astro.md         # P4 Astro + Tailwind 工程与 SEO/GEO 落地规范
│   ├── 06-browser-verification.md# P5 真浏览器验收与零阻塞项标准
│   └── 07-deploy-cloudflare.md   # P6 Cloudflare Workers 部署、授权与 RFQ Worker 指南
├── templates/                    # 标准化模板（facts/assets/sitemap/tokens/UI 架构）
│   ├── designs/                  # 7 套 B2B 视觉风格预设（语法库，不是版式合同）
│   ├── genomes/                  # 7 套预设的机器可读默认基因组（用于计算偏离度）
│   ├── design-genome.template.json # P3 设计基因组模板（18 轴，含设计家族/几何/标签/图片徽标）
│   ├── style-tile.template.html  # P3 纯对比器外壳（无共享页面 CSS；三方向 / 并排 / 对比度实算 / 高度测量）
│   ├── pages/                    # 6 份整页参考实现（工业 / 空间 / 外贸 / 图片主导 / 产品 / 关于）
│   └── astro/                    # Astro 工程、wrangler.jsonc 与 RFQ Worker 起始模板
└── scripts/                      # 自动化校验与质检工具（Node.js >= 20）
    ├── check_facts.mjs           # 校验 facts.json 证据与多语一致规则，并导出 company.json
    ├── check_assets.mjs          # 校验 assets.json 授权、alt 文本与磁盘图片体积
    ├── check_aesthetics.mjs      # P4.5 视觉质检：字号/构图/卡片/边框/纯黑/截图 + 评分
    ├── check_design_variation.mjs # 反模板门禁：结构骨架/构图序列/文案重合度与 demo 文案检测
    ├── generate_design_genome.mjs # 种子化设计变异引擎：18 轴轮换（含 4 类设计家族）、A/B/C 结构分离、历史去重
    ├── fetch_site_media.mjs      # 老站改版时自动抓取并筛选高清实拍图候选清单
    ├── screenshot_tile.mjs       # 对 P3 风格面板自动截取桌面（1440px）与移动（390px）预览
    ├── generate_og.mjs           # 基于 facts + tokens 生成 1200x630 品牌 OG 图
    ├── verify_site.mjs           # Playwright + axe 全量验收（视口/布局/断图/a11y/键盘/动效/死链/表单/事实/SEO/GEO）
    ├── run_lighthouse.mjs        # 使用 Playwright Chromium 逐页跑移动端 Lighthouse
    ├── make_report.mjs           # 汇总生成 report.md / report.json（存在阻塞项则 exit 1）
    └── run_verification.sh       # 一键串联全部验收脚本（支持 --start 自动启停预览服务）
```

## 环境要求

- **Node.js ≥ 20** & npm
- **Git**
- **Chromium**（通过 `npx playwright install chromium` 自动安装，用于截图与自动化验收）
- **Cloudflare 账号**（仅在 P6 部署阶段需要，通过 `npx wrangler login` 本地授权）
