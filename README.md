<div align="center">

# 制造业出海官网 Builder

**让 AI 做出不像 AI 做的传统制造业出海官网。**

事实核查 · 工厂/产品实拍 · 差异化设计 · Astro 构建 · 真浏览器验收 · Cloudflare 部署

![Node](https://img.shields.io/badge/Node.js-%E2%89%A520-339933?logo=node.js&logoColor=white)
![Astro](https://img.shields.io/badge/Astro-ready-BC52EE?logo=astro&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)
![Agent Skill](https://img.shields.io/badge/Agent_Skill-Gemini_%7C_Claude_%7C_Cursor_%7C_Codex-111)

[看设计案例](#设计案例) · [快速安装](#快速安装) · [怎么用](#怎么用) · [常见问题](#常见问题)

</div>

---

这个 Skill 专做**传统制造业出海官网**：机械设备、精密零部件、五金硬件、OEM/ODM 工厂、汽车零部件、消费电子、家居家具、建材照明、包装材料等。

不做 SaaS、AI 软件、咨询、律所、生物科技或纯物流服务品牌。范围收窄之后，流程更聚焦在海外买家真正要看的东西：**工厂实力、产品参数、认证合规、OEM/ODM 能力、交期与 MOQ、真实案例和询盘入口**。

> 先核实事实，再规划内容；先看工厂和产品实拍，再定设计骨相；先在真浏览器里验收，最后才允许部署。

---

## 设计案例

工业装备制造商官网示例（英文，Brutalist 工业语言，完整 HTML 可直接打开）：

<a href="showcase-industries/industrial.html">
  <img src="showcase-industries/industrial-desktop.webp" alt="KESTREL THERMAL 工业装备制造商官网案例" width="100%" />
</a>

- [工业装备案例 HTML](showcase-industries/industrial.html) · [案例说明](showcase-industries/README.md)
- `docs/showcase/` 中保留两套制造业参考页：精密制造（`01-engineering-precision.html`）与家具/建材制造（`02-editorial-atelier.html`），仅作反面克隆基线与工艺参考，**绝不作为模板复制**。

> 示例图片为 Unsplash 授权占位图，仅用于设计演示；真实项目必须使用客户实拍并登记授权。

---

## 为什么不是“又一个 AI 建站模板”

| 问题 | 常见结果 | 这个 Skill 的做法 |
|---|---|---|
| **参数/认证靠编** | “出口 46 国”“ISO 认证”没有来源 | 每条公司声明都追溯到 `facts.json`，未核实内容不渲染 |
| **没有工厂感** | 只有握手图、渐变和卡片，像贸易皮包公司 | 先审计旧官网/CMS/展会素材，工厂、产线、质检、产品实拍优先 |
| **模板味** | 同行三套方案只是换色换字 | 设计基因组在 18 个轴上推导结构，三种制造业设计家族互相区分 |
| **海外买家看不懂** | 中式英语、参数藏在图片里、起订量和交期不说清 | 英文优先的站内内容、语义化参数表、认证说明、MOQ/交期/贸易条款事实化 |
| **AI 搜索看不见** | 只有关键词堆砌，没有结构化信息 | JSON-LD、`llms.txt`、`llms-full.txt`、英文采购意图映射与 FAQ |

---

## 它能交付什么

- **一套可上线的出海官网**：Astro + Tailwind，静态输出，可部署到 Cloudflare Workers。
- **英文优先**：默认英文站；可按确认的目标市场增加德语、西语、法语、阿语、俄语等 /locale/ 路由。中文仅作为客户沟通稿，除非主攻华语买家。
- **一套可追溯的制造业事实库**：`facts.json` 覆盖法人信息、工厂、产能、设备、认证、出口市场、MOQ、交期、OEM/ODM 能力和询盘联系方式。
- **3 个真正不同的设计方向**：来自 3 个制造业设计家族，不是三套换色皮肤。
- **一个交互式对比面板**：A/B/C 单屏切换、并排对比、桌面/移动预览、WCAG 对比度实算。
- **一份设计验收报告**：视觉评分、克隆检测、构图节奏、Header/Footer 尺度、移动端问题。
- **一份浏览器验收报告**：多端截图、a11y 违规、断图、死链、表单、SEO/GEO 完整性、Lighthouse。
- **一条完整的询盘链路**：产品目录 → 型号对比 → 带国家与图纸上传的询价表单 → 邮件 / 飞书 / 钉钉 / Slack 通知，附来源页追踪。
- **一个线上地址**：Cloudflare 部署后跑冒烟测试，输出最终交付摘要。

---

## 适合谁

**适合：**

- 机械设备、工业装备、精密加工、模具、阀门泵阀、自动化设备制造商
- 五金零部件、汽车零部件、电子硬件、OEM/ODM 工厂、工贸一体出口企业
- 家居家具、卫浴照明、建材、包装、新材料、消费电子等制造品牌出海
- 老官网改版或从零建站，需要英文站、询盘转化、AI 搜索可见性的团队

**不适合：**

- SaaS、AI 平台、软件开发、咨询、金融、律所、医疗服务、纯生物科技公司
- 纯物流/货代/营销服务品牌
- 只需要一张海报或单页活动页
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
   `用 b2b-website-builder 给 <公司名> 做出海官网`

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

**从零新建英文官网**
> 用 b2b-website-builder 给「某某精密制造有限公司」（官网 `https://example.com`）做一个英文出海官网，主打欧美工业采购询盘。这是公司介绍 PDF、产品手册和工厂照片：`<文件路径>`。

**老官网改版**
> 用 b2b-website-builder 重构 `https://example.com`，保留原有品牌色，改成英文优先，重点提升产品参数页、认证页、移动端询盘和 AI 搜索收录。

**先看设计方向**
> 用 b2b-website-builder 给这家 OEM/ODM 工厂出 3 个不同设计方向，先不要写代码，我要先选方向。

**多语种扩展**
> 先做英文站，确认后再加德语和西语版本。

---

## 工作流

不是“一键生成”，而是像一支按交付物验收的建站团队：

```text
核实工厂/产品/出口事实 → 规划英文站内容 → 选设计方向 → 构建 → 真浏览器验收 → 授权部署
              ↑                   ↑                      ↑
            你确认              你选方向                 你授权
```

| 阶段 | 你会看到什么 |
|---|---|
| **事实核查** | 可发布事实、冲突项、缺证据项，以及哪些内容会被隐藏 |
| **内容规划** | 英文站点地图、采购搜索词 / AI 提问意图映射、每页 CTA、内容缺口 |
| **设计方向** | 3 个不同设计家族 + 交互式对比面板，你在浏览器里选 |
| **工程构建** | Astro + Tailwind 站点、`llms.txt`、JSON-LD、OG 图、动效 |
| **设计验收** | 视觉评分、克隆检测、构图节奏、Header/Footer 尺度 |
| **浏览器验收** | 多端截图、a11y、断图、死链、表单、SEO/GEO、Lighthouse |
| **部署交付** | Cloudflare 预览 / 正式地址、冒烟测试、交付摘要 |
| **上线后** | Search Console / Bing 收录、真实询盘测试、来源统计、定期复查 |

每个关键节点都会停下来给你看成果、列清问题，**你点头后才继续**。

---

## 设计不是换皮

多数 AI 建站工具只有一套“干净模板”。这个 Skill 先选**制造业设计家族**，再生成项目的设计基因组：

| 家族 | 适合 | 视觉语言 |
|---|---|---|
| **Editorial / Frameless** (`editorial-frameless`) | 家具、建材、照明、设计驱动型消费制造 | 衬线大字、无框图版、博物馆式图注、大留白 |
| **Technical / Industrial** (`technical-industrial`) | 工业装备、精密零部件、机械、汽车零部件、电子硬件 | 技术图纸、等宽参数轨、规格矩阵、直角网格 |
| **Export / Trade** (`export-trade`) | OEM/ODM 工厂、工贸一体出口企业、包装材料、消费制造 | 海运蓝/信号琥珀、认证墙、贸易条款与市场覆盖图、双语友好排版 |

每个项目会生成 18 个设计轴：页面模型、Hero、节奏、网格、字体、明暗、证明装置、媒体、导航、签名细节、文案语气、密度曲线、Footer、设计家族、几何、标签策略、图片徽标、卡片模型。同一行业的下一个项目会自动避开上一个项目的结构组合。**设计可以像同一个品牌，但不能像同一个模板。**

---

## 质量底线

- **零编造**：没有来源的数字、出口国数量、认证、客户、产能、MOQ、交期不写。
- **实拍优先**：先审计旧站/CMS/展会素材；没有工厂/产品实拍时记录素材缺口和客户豁免，不用握手图或伪造车间。
- **移动端不将就**：390px 真实截图验收，不溢出、不裁字、不挤压；参数表可横向滚动。
- **可访问性**：axe-core 自动检查，键盘导航、对比度、减弱动效。
- **SEO + GEO**：英文语义化 HTML、JSON-LD、`llms.txt`、结构化 FAQ、可被 AI 引用的产品/认证内容。
- **设计门禁**：纯黑、eyebrow 刷屏、卡片泛滥、构图重复、克隆骨架都会阻塞。
- **部署前必须授权**：不会在你不知情的情况下发布到正式域名。

---

## 常见问题

<details>
<summary><b>需要会写代码吗？</b></summary>

不需要。你用自然语言告诉 Agent 公司信息、产品参数、认证、目标市场和素材，Agent 负责调研、设计、写代码、验收。你只需要在关键节点确认方向。

</details>

<details>
<summary><b>只有中文资料，能做英文站吗？</b></summary>

可以。中文资料用于事实核查和客户确认，站内正文以英文为规范语言；数字和事实仍须双向一致。需要德语、西语等版本时，只翻译客户确认的目标语言，不做默认全语种机器翻译。

</details>

<details>
<summary><b>没有好看的实拍图怎么办？</b></summary>

不会用“握手图”或 AI 伪造工厂/员工照。按优先级使用：技术原理 / 工艺流程 SVG → 基于真实参数的数据图 → 精细排版的规格表 → 认证矩阵 → 现有实拍统一色调精修；同时记录素材缺口、责任人和补拍计划。

</details>

<details>
<summary><b>可以部署到哪里？</b></summary>

默认 Cloudflare Workers（Static Assets）。站点是标准静态输出，也可以部署到 Netlify、Vercel、GitHub Pages 或客户自己的服务器。

</details>

<details>
<summary><b>适合 SaaS 或咨询公司吗？</b></summary>

不适合。这个 Skill 已收缩到传统制造业出海，设计预设、内容目录、案例和验收规则都围绕工厂型 B2B 买家。

</details>

<details>
<summary><b>数据安全吗？</b></summary>

事实库、设计决策、验收报告都保存在项目本地 `.site-brief/`。Cloudflare 授权在本地 `wrangler login` 完成，不需要在聊天里粘贴 Token。

</details>

---

## 仓库结构

<details>
<summary><b>展开查看目录与脚本</b></summary>

```text
b2b-website-builder-skill/
├── SKILL.md                      # 总控编排：阶段定义、闸门与不可违背规则
├── NOTICE                        # 第三方字体与演示图片授权
├── references/                   # 按阶段加载的操作手册（制造业出海版）
│   ├── 01-company-research.md    # 工厂/产品/出口事实核查
│   ├── 02-sitemap-content.md     # 英文站点地图、采购词 / GEO 意图映射
│   ├── 03-visual-direction.md    # 视觉方向、版式词汇、图片策略
│   ├── 03b-aesthetic-craft.md    # 视觉工艺标准
│   ├── 03c-design-variation.md   # 设计基因组、行业轮换与克隆门禁
│   ├── 04-motion.md              # 动效原则与预算
│   ├── 04b-design-review.md      # 视觉质检与修复闭环
│   ├── 05-build-astro.md         # Astro + Tailwind 工程规范
│   ├── 06-browser-verification.md# 真浏览器验收
│   ├── 07-deploy-cloudflare.md   # Cloudflare 部署
│   └── 08-post-launch.md         # 收录、询盘测试与定期复查
├── templates/
│   ├── designs/                  # 3 套制造业视觉语法（非版式合同）
│   ├── genomes/                  # 对应的机器可读默认基因组
│   ├── design-genome.template.json
│   ├── style-tile.template.html  # 纯对比器外壳（无共享页面 CSS）
│   ├── pages/                    # 制造业整页参考实现（英文）
│   ├── content/                  # 产品 / 分类 / 新闻内容样例
│   └── astro/                    # Astro 工程与 RFQ Worker 起始模板
├── showcase-industries/          # 工业装备制造业案例（演示，不是模板）
├── docs/showcase/                # 2 套制造业反面克隆基线
└── scripts/
    ├── check_facts.mjs
    ├── check_assets.mjs
    ├── check_aesthetics.mjs
    ├── check_design_variation.mjs
    ├── check_export_readiness.mjs
    ├── check_page_architecture.mjs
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

# 生成制造业设计基因组
node scripts/generate_design_genome.mjs --domain example.com --industry equipment \
  --history design-history --out .site-brief/design-genome.json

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

**给 Agent 一句话，开始你的下一个出海官网。**

`用 b2b-website-builder 给 <公司名> 做出海官网`

</div>
