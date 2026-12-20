# Showcase references — manufacturing only, never templates

这些文件展示制造业出海官网的视觉上限，**不是**版式库，不得复制到客户项目。

保留的两份参考页：

| 文件 | 行业 | 视觉语言 | 用途 |
|---|---|---|---|
| `01-engineering-precision.html` | 工业装备 / 精密制造 | Technical Industrial：技术网格、规格表、硬边字阶 | 制造业技术型方向工艺参考 + 反面克隆基线 |
| `02-editorial-atelier.html` | 家具 / 建材制造 | Editorial Frameless：材质图版、无框图注、衬线大字 | 制造业设计驱动型方向工艺参考 + 反面克隆基线 |

打开方式：`python3 -m http.server 8790` 后访问 `docs/showcase/index.html`，或直接打开单页文件。

## 规则

1. 不复制这些文件的 markup、class 列表或 section 顺序。
2. 不复用示例文案；交付站点的每个句子都必须来自 `facts.json` 或客户确认内容。
3. 两份参考页来自不同行业、不同设计家族；它们既是灵感，也是反面测试样本。
4. Gate 3 前和 P4.5 运行：

   ```bash
   node <skill>/scripts/check_design_variation.mjs \
     --against <skill>/docs/showcase --stage site \
     --out .site-brief/design-review
   ```

   克隆参考页的候选站点会在 N1/N2/N3/N4 失败。
