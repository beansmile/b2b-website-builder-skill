<div align="center">

# B2B Website Builder

**让 AI 做出不像 AI 做的 B2B 企业官网。**

事实核查 · 差异化设计 · Astro 构建 · 真浏览器验收 · Cloudflare 部署

![Node](https://img.shields.io/badge/Node.js-%E2%89%A520-339933?logo=node.js&logoColor=white)
![Astro](https://img.shields.io/badge/Astro-ready-BC52EE?logo=astro&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![Agent Skill](https://img.shields.io/badge/Agent_Skill-Gemini_%7C_Claude_%7C_Cursor_%7C_Codex-111)

[看设计案例](#设计案例) · [快速安装](#快速安装) · [怎么用](#怎么用) · [常见问题](#常见问题)

</div>

---

一句话生成落地页的时代已经过去了。

B2B 买家会核对你的数据，AI 搜索会引用你的内容，客户会在 390px 手机上打开你的网站。这个 Skill 把官网当成一个**真实交付物**来做：

> 先核实事实，再规划内容；先定设计骨相，再写页面；先在真浏览器里验收，最后才允许部署。

---

## 设计案例

六个行业，六种视觉语言与六套骨相：导航、Hero、数字表达、图片角色、Footer 全部不同。

<a href="showcase-industries/compare-side.webp">
  <img src="showcase-industries/compare-side.webp" alt="三个行业的设计对比：建筑表面、工业装备、AI 基础设施" width="100%" />
</a>

| A · 建筑表面 · Maximalist Collage | B · 工业装备 · Brutalist | C · AI 基础设施 · Space-age |
|---|---|---|
| <a href="showcase-industries/architecture-desktop.webp"><img src="showcase-industries/architecture-desktop.webp" alt="SORAIA 建筑表面官网" width="100%" /></a> | <a href="showcase-industries/industrial-desktop.webp"><img src="showcase-industries/industrial-desktop.webp" alt="KESTREL THERMAL 工业装备官网" width="100%" /></a> | <a href="showcase-industries/saas-desktop.webp"><img src="showcase-industries/saas-desktop.webp" alt="LATTICE AI 基础设施官网" width="100%" /></a> |
| **SORAIA** · 罗马洞石 / 微水泥 | **KESTREL THERMAL** · 液冷温控 / 热管理 | **LATTICE** · AI 推理基础设施 |
| 漂浮照片群 · 拼贴材料墙 · 票根 Footer | 超大黑体 · 印章数字 · 巨型字 Footer | 飞行读数 · 仪表盘 · 任务徽章 |
| [HTML 源码](showcase-industries/architecture.html) | [HTML 源码](showcase-industries/industrial.html) | [HTML 源码](showcase-industries/saas.html) |

本地打开 [showcase-industries/compare.html](showcase-industries/compare.html)，可以切换 A/B/C、并排对比、1440/390 视口。

### 更多行业

<a href="showcase-industries/compare-more-side.webp">
  <img src="showcase-industries/compare-more-side.webp" alt="更多行业设计对比：咨询、生物科技、全球物流" width="100%" />
</a>

| D · 咨询 · Swiss Index | E · 生物科技 · Research Dossier | F · 全球物流 · Documentary |
|---|---|---|
| <a href="showcase-industries/consulting-desktop.webp"><img src="showcase-industries/consulting-desktop.webp" alt="MERIDIAN 咨询官网" width="100%" /></a> | <a href="showcase-industries/biotech-desktop.webp"><img src="showcase-industries/biotech-desktop.webp" alt="HELIX BIO 生物科技官网" width="100%" /></a> | <a href="showcase-industries/logistics-desktop.webp"><img src="showcase-industries/logistics-desktop.webp" alt="HANSEATIC 全球物流官网" width="100%" /></a> |
| **MERIDIAN** · 战略 / 组织 / 增长 | **HELIX BIO** · 肿瘤 / 免疫管线 | **HANSEATIC** · 海运 / 清关 / 末端 |
| 编号索引 · 数字写进句子 · 细线表格 | 文件元数据 · 管线矩阵 · 图版与文献 | 杂志报头 · 全幅港口图 · 航程日志 |
| [HTML 源码](showcase-industries/consulting.html) | [HTML 源码](showcase-industries/biotech.html) | [HTML 源码](showcase-industries/logistics.html) |

本地打开 [showcase-industries/compare-more.html](showcase-industries/compare-more.html) 查看这三套的并排对比。

> 六套行业案例覆盖 Brutalist、Maximalist Collage、Space-age Technical、Swiss Index 等视觉语言，并各自重新组织版式骨架。

> 示例图片为 Unsplash 授权占位图，仅用于设计演示；真实项目会使用客户实拍或明确标注的示意图。

---

## 为什么不是“又一个 AI 建站模板”

AI 建站最常见的问题不是不会写页面，而是：

| 问题 | 常见结果 | 这个 Skill 的做法 |
|---|---|---|
| **模板味** | 同一个行业，三套方案只是换色、换字、换图 | 先选设计家族，再用 18 轴设计基因组推导 Hero、节奏、网格、几何、证明装置、Footer |
| **编造内容** | “服务 500 强”“出口 46 国” 没有来源 | 每一条公司声明都追溯到 `facts.json`，未核实内容不渲染 |
| **好看但上不了线** | 设计稿很炫，代码写不出来；或者上线后 SEO / a11y 一堆问题 | Astro + Tailwind 构建，Playwright + axe + Lighthouse 真浏览器验收 |
| **AI 搜索看不见** | 只有关键词堆砌，没有结构化信息 | 内置 JSON-LD、`llms.txt`、`llms-full.txt`、AI 提问意图映射 |

---

## 它能交付什么

- **一套可上线的官网**：Astro + Tailwind，静态输出，可部署到 Cloudflare Workers。
- **一套可追溯的事实库**：`facts.json` 记录每一条声明的证据、状态和更新时间。
- **3 个真正不同的设计方向**：不是三套皮肤，而是三种设计家族与版式骨相。
- **一个交互式对比面板**：A/B/C 单屏切换、并排对比、桌面/移动预览、WCAG 对比度实算。
- **一份设计验收报告**：视觉评分、克隆检测、构图节奏、Header/Footer 尺度、移动端问题。
- **一份浏览器验收报告**：多端截图、a11y 违规、断图、死链、表单、SEO/GEO 完整性、Lighthouse。
- **一个线上地址**：Cloudflare 部署后跑冒烟测试，输出最终交付摘要。

---

## 适合谁

**适合：**

- 出海 B2B、制造业、工业设备、SaaS、咨询、建筑 / 空间品牌
- 需要一个真正能上线、能被 AI 搜索引用、能承接询盘的官网
- 想让 AI 先出 3 个不同方向，再由人来选的设计 / 市场团队
- 老官网改版，希望保留品牌资产但彻底提升设计和转化

**不适合：**

- 只需要一张海报、一个单页活动页
- 需要复杂商城、会员系统、在线支付或大型后台
- 希望“10 分钟自动上线”，不准备提供公司事实和素材

---

## 快速安装

### 把这句话发给你的 AI Agent

支持 Gemini / Antigravity、Claude Code、Cursor、Codex 等遵循 Agent Skills 规范的 Agent。

> 帮我安装这个 Skill：https://github.com/beansmile/b2b-website-builder-skill ，请按仓库 README 中的「Agent 自动安装步骤」完成克隆、依赖安装和自检。

<details>
<summary><b>🤖 Agent 自动安装步骤（供 AI Agent 读取并执行）</b></summary>

1. **检查环境**：确认已安装 `git` 和 `node`（**Node.js ≥ 20**）。
2. **选择安装目录**：
   - Gemini / Antigravity：`~/.gemini/config/skills/b2b-website-builder`
   - Claude Code：`~/.claude/skills/b2b-website-builder`
   - Cursor / 通用项目级：`<项目根目录>/.agents/skills/b2b-website-builder`
3. **克隆或更新**：
   ```bash
   SKILL_DIR="${SKILL_DIR:-$HOME/.gemini/config/skills/b2b-website-builder}"
   mkdir -p "$(dirname "$SKILL_DIR")"
   if [ -d "$SKILL_DIR/.git" ]; then
     git -C "$SKILL_DIR" pull --ff-only
   else
     git clone https://github.com/beansmile/b2b-website-builder-skill.git "$SKILL_DIR"
   fi
   ```
4. **安装依赖与 Chromium**（每台机器一次）：
   ```bash
   cd "$SKILL_DIR/scripts" && npm install && npx playwright install chromium
   ```
5. **自检**：
   ```bash
   node "$SKILL_DIR/scripts/check_facts.mjs" "$SKILL_DIR/templates/facts.template.json"
   ```
6. **回报结果**：安装路径、Node 版本、依赖与自检状态。之后可以直接说：
   `用 b2b-website-builder 给 <公司名> 做官网`

</details>

### 手动安装

```bash
git clone https://github.com/beansmile/b2b-website-builder-skill.git ~/.gemini/config/skills/b2b-website-builder
cd ~/.gemini/config/skills/b2b-website-builder/scripts
npm install
npx playwright install chromium
node check_facts.mjs ../templates/facts.template.json
```

**环境要求**：Node.js ≥ 20、Git、Chromium（Playwright 自动安装）；部署阶段需要 Cloudflare 账号。

---

## 怎么用

安装后，在项目目录里对 Agent 说：

**从零新建官网**
> 用 b2b-website-builder 给「某某精密制造有限公司」（官网 `https://example.com`）做一个中英双语 B2B 官网，主打欧美工业采购询盘。这是公司介绍 PDF 和产品手册：`<文件路径>`。

**老官网改版**
> 用 b2b-website-builder 重构 `https://example.com`，保留原有品牌蓝，重点提升 AI 搜索收录和移动端询盘体验。

**先看设计方向**
> 用 b2b-website-builder 给这家公司出 3 个不同设计方向，先不要写代码，我要先选方向。

---

## 工作流

不是“一键生成”，而是像一支按交付物验收的建站团队：

```text
核实事实 → 规划内容 → 选设计方向 → 构建 → 真浏览器验收 → 授权部署
             ↑            ↑                         ↑
          你确认        你选方向                  你授权
```

| 阶段 | 你会看到什么 |
|---|---|
| **事实核查** | 可发布事实、冲突项、缺证据项，以及哪些内容会被隐藏 |
| **内容规划** | 站点地图、搜索词 / AI 提问意图映射、每页 CTA、内容缺口 |
| **设计方向** | 3 个不同设计家族 + 交互式对比面板，你在浏览器里选 |
| **工程构建** | Astro + Tailwind 站点、`llms.txt`、JSON-LD、OG 图、动效 |
| **设计验收** | 视觉评分、克隆检测、构图节奏、Header/Footer 尺度 |
| **浏览器验收** | 多端截图、a11y、断图、死链、表单、SEO/GEO、Lighthouse |
| **部署交付** | Cloudflare 预览 / 正式地址、冒烟测试、交付摘要 |

每个关键节点都会停下来给你看成果、列清问题，**你点头后才继续**。

---

## 设计不是换皮

多数 AI 建站工具只有一套“干净模板”。这个 Skill 先选**设计家族**，再生成项目的设计基因组：

| 家族 | 适合 | 视觉语言 |
|---|---|---|
| **Editorial / Frameless** | 建筑、家具、酒店、奢侈制造 | 衬线大字、无框图版、博物馆式图注、大留白 |
| **Soft Product / Floating** | SaaS、平台、AI 产品、技术服务 | 悬浮胶囊、产品画布、大圆角 Bento、柔和层次 |
| **Technical / Industrial** | 制造、装备、能源、物流 | 技术图纸、等宽参数轨、规格矩阵、直角网格 |
| **Warm Institutional** | 咨询、金融、法律、医疗、研究 | 沉稳留白、衬线标题、资质档案、克制表面 |

每个项目会生成 18 个设计轴：页面模型、Hero、节奏、网格、字体、明暗、证明装置、媒体、导航、签名细节、文案语气、密度曲线、Footer、设计家族、几何、标签策略、图片徽标、卡片模型。

同一行业的下一个项目会自动避开上一个项目的结构组合。**设计可以像同一个品牌，但不能像同一个模板。**

---

## 质量底线

- **零编造**：没有来源的数字、客户、认证、案例，不写。
- **移动端不将就**：390px 真实截图验收，不溢出、不裁字、不挤压。
- **可访问性**：axe-core 自动检查，键盘导航、对比度、减弱动效。
- **SEO + GEO**：语义化 HTML、JSON-LD、`llms.txt`、结构化 FAQ、AI 可引用内容。
- **设计门禁**：纯黑、eyebrow 刷屏、卡片泛滥、构图重复、克隆骨架都会阻塞。
- **部署前必须授权**：不会在你不知情的情况下发布到正式域名。

---

## 常见问题

<details>
<summary><b>需要会写代码吗？</b></summary>

不需要。你用自然语言告诉 Agent 公司信息、目标和素材，Agent 负责调研、设计、写代码、验收。你只需要在关键节点确认方向。

</details>

<details>
<summary><b>支持哪些 AI Agent？</b></summary>

Gemini / Antigravity、Claude Code、Cursor、Codex，以及其他遵循 Agent Skills 规范的 Agent。安装目录不同，使用方式一致。

</details>

<details>
<summary><b>没有好看的实拍图怎么办？</b></summary>

不会用“握手图”或 AI 伪造工厂/员工照。按优先级使用：技术原理 / 工艺流程 SVG → 基于真实数据的数据图 → 精细排版的参数表 → 图标能力矩阵 → 现有实拍图统一色调精修。

</details>

<details>
<summary><b>可以部署到哪里？</b></summary>

默认 Cloudflare Workers（Static Assets）。站点是标准静态输出，也可以部署到 Netlify、Vercel、GitHub Pages 或客户自己的服务器。

</details>

<details>
<summary><b>和模板建站、Framer、Webflow 有什么区别？</b></summary>

模板工具给你一套可拖拽的组件；这个 Skill 给你一个**可审计的交付流程**：事实有来源、设计有骨相、质量有验收、部署有授权。它输出的是代码和可上线的站点，不是平台内的一个页面。

</details>

<details>
<summary><b>数据安全吗？</b></summary>

事实库、设计决策、验收报告都保存在项目本地 `.site-brief/`。Cloudflare 授权在本地 `wrangler login` 完成，不需要在聊天里粘贴 Token。

</details>

---

## 高级：仓库结构

<details>
<summary><b>展开查看目录与脚本</b></summary>

```text
b2b-website-builder-skill/
├── SKILL.md                      # 总控编排：阶段定义、闸门与不可违背规则
├── NOTICE                        # 第三方字体与演示图片授权
├── references/                   # 按阶段加载的操作手册
│   ├── 01-company-research.md    # 事实核查与证据分级
│   ├── 02-sitemap-content.md     # 站点地图、搜索词 / GEO 意图映射
│   ├── 03-visual-direction.md    # 视觉方向、版式词汇、图片策略
│   ├── 03b-aesthetic-craft.md    # 视觉工艺标准
│   ├── 03c-design-variation.md   # 设计基因组、行业轮换与克隆门禁
│   ├── 04-motion.md              # 动效原则与预算
│   ├── 04b-design-review.md      # 视觉质检与修复闭环
│   ├── 05-build-astro.md         # Astro + Tailwind 工程规范
│   ├── 06-browser-verification.md# 真浏览器验收
│   └── 07-deploy-cloudflare.md   # Cloudflare 部署
├── templates/
│   ├── designs/                  # 7 套视觉预设（语法库，不是版式合同）
│   ├── genomes/                  # 预设的机器可读默认基因组
│   ├── design-genome.template.json
│   ├── style-tile.template.html  # 纯对比器外壳（无共享页面 CSS）
│   ├── pages/                    # 整页参考实现
│   └── astro/                    # Astro 工程与 RFQ Worker 起始模板
├── showcase-industries/          # 六套行业设计案例（演示，不是模板）
└── scripts/
    ├── check_facts.mjs
    ├── check_assets.mjs
    ├── check_aesthetics.mjs
    ├── check_design_variation.mjs
    ├── generate_design_genome.mjs
    ├── verify_site.mjs
    ├── run_lighthouse.mjs
    └── run_verification.sh
```

常用命令：

```bash
# 校验事实库
node scripts/check_facts.mjs .site-brief/facts.json

# 校验素材清单
node scripts/check_assets.mjs .site-brief/assets.json --public public

# 视觉质检
node scripts/check_aesthetics.mjs --url http://localhost:4321 --start "npm run preview" \
  --out .site-brief/design-review --pages /,/products/,/about/

# 克隆 / 模板检测
node scripts/check_design_variation.mjs --url http://localhost:4321 --pages / \
  --against docs/showcase --stage site --out .site-brief/design-review

# 完整验收
bash scripts/run_verification.sh --project . --url http://localhost:4321 --start "npm run preview"
```

</details>

---

<div align="center">

**给 Agent 一句话，开始你的下一个官网。**

`用 b2b-website-builder 给 <公司名> 做官网`

</div>
