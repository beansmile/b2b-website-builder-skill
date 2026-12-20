# Kestrel Thermal — 工业装备制造业官网案例

一套面向海外工业采购的制造业官网示例：Brutalist 工业视觉语言，超大字号、印章式数字、规格表、巨型字 Footer。

| 项目 | 内容 |
|---|---|
| 行业 | 工业装备 / 液冷与热管理（传统制造业出海） |
| 设计家族 | `technical-industrial`（目录命名 `technical-brutalist`） |
| 核心买家 | 海外工程采购、数据中心/电力电子设备集成商 |
| 证据结构 | 形态参数、认证、工厂/产线照片、应用行业、询盘入口 |
| 页面 | `industrial.html`（单页自包含，字体已内嵌） |

## 打开

```bash
cd showcase-industries
python3 -m http.server 8790
# http://localhost:8790/industrial.html
```

## 版式骨架（仅作反面基线，不要复制）

```text
hero-brutal → stamped-proof → manifesto → work-grid → spec-table → cta-close
```

基因组记录在 `design-genome.json`。图片为 Unsplash 授权占位图，仅用于演示；品牌与文案均为虚构。

## 验收

| 页面 | 视觉评分 | 反克隆检测 |
|---|---|---|
| Industrial | 88/100 · 0 blockers | 100/100 · 0 blockers |

```bash
node scripts/check_aesthetics.mjs --url http://localhost:8790 --pages /industrial.html --out /tmp/showcase-review-industrial
node scripts/check_design_variation.mjs --candidate showcase-industries/industrial.html \
  --against docs/showcase --genome showcase-industries/design-genome.json --direction B \
  --stage site --out /tmp/showcase-dv-industrial
```

本仓库不再包含 SaaS、咨询、生物科技、建筑表面、物流服务等非制造业案例。
