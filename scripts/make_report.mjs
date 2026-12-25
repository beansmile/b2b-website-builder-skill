#!/usr/bin/env node
// Merge site.json (+ lighthouse.json) into report.json and report.md. Exit 1 if blockers exist.
// Usage: node make_report.mjs --out .site-brief/verification
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const i = argv.indexOf('--out');
const OUT = path.resolve(i >= 0 ? argv[i + 1] : '.site-brief/verification');
const site = JSON.parse(fs.readFileSync(path.join(OUT, 'site.json'), 'utf8'));
const lhFile = path.join(OUT, 'lighthouse.json');
const lh = fs.existsSync(lhFile) ? JSON.parse(fs.readFileSync(lhFile, 'utf8')) : null;
const designFile = path.join(OUT, 'design-review', 'report.json');
const design = fs.existsSync(designFile) ? JSON.parse(fs.readFileSync(designFile, 'utf8')) : null;
const variationFile = path.join(OUT, 'design-review', 'design-variation.json');
const variation = fs.existsSync(variationFile) ? JSON.parse(fs.readFileSync(variationFile, 'utf8')) : null;

// Warning floor and hard-block floor. Performance is intentionally hard-gated at 75:
// a site that scores 60 is not "premium" no matter how clean its markup is.
const THRESH = { performance: 85, accessibility: 95, bestPractices: 95, seo: 95 };
const HARD = { performance: 75, accessibility: 90, bestPractices: 90, seo: 90 };
const issues = [...site.issues];
if (lh) {
  for (const r of lh.results) {
    if (r.error) { issues.push({ severity: 'warning', area: 'lighthouse', page: r.path, message: 'Lighthouse failed', detail: r.error }); continue; }
    for (const [k, min] of Object.entries(THRESH)) {
      const s = r.scores[k];
      if (HARD[k] && s < HARD[k]) issues.push({ severity: 'blocker', area: 'lighthouse', page: r.path, message: `${k} ${s} < ${HARD[k]}` });
      else if (s < min) issues.push({ severity: 'warning', area: 'lighthouse', page: r.path, message: `${k} ${s} < ${min}` });
    }
  }
}

if (design) {
  for (const r of design.pages) {
    for (const b of r.blockers) issues.push({ severity: 'blocker', area: 'aesthetics', page: r.page, message: b });
    for (const a of r.advisories) issues.push({ severity: 'warning', area: 'aesthetics', page: r.page, message: a });
  }
  const minAesthetic = Number(design.scoreThreshold || 85);
  if (design.overallScore < minAesthetic) {
    issues.push({ severity: 'blocker', area: 'aesthetics', page: '/', message: `aesthetic score ${design.overallScore} < ${minAesthetic}` });
  }
  for (const p of design.belowThreshold || []) {
    if (p.score < minAesthetic) issues.push({ severity: 'blocker', area: 'aesthetics', page: p.page, message: `aesthetic score ${p.score} < ${minAesthetic}` });
  }
}

if (variation) {
  for (const r of variation.pages) {
    for (const b of r.blockers) issues.push({ severity: 'blocker', area: 'design-variation', page: r.page, message: b });
    for (const a of r.advisories) issues.push({ severity: 'warning', area: 'design-variation', page: r.page, message: a });
  }
  if (variation.overallScore < 70) issues.push({ severity: 'warning', area: 'design-variation', page: '/', message: `design variation score ${variation.overallScore} < 70` });
}

const exportFile = path.join(OUT, 'export-readiness.json');
const exportReport = fs.existsSync(exportFile) ? JSON.parse(fs.readFileSync(exportFile, 'utf8')) : null;
if (exportReport) issues.push(...(exportReport.issues || []));

const archFile = path.join(OUT, 'page-architecture.json');
if (fs.existsSync(archFile)) {
  const arch = JSON.parse(fs.readFileSync(archFile, 'utf8'));
  for (const r of arch.results || []) {
    for (const b of r.blockers || []) issues.push({ severity: 'blocker', area: 'page-architecture', page: r.page, message: b });
  }
}

const blockers = issues.filter((x) => x.severity === 'blocker');
const warnings = issues.filter((x) => x.severity === 'warning');
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ ...site, lighthouse: lh, issues, summary: { blockers: blockers.length, warnings: warnings.length } }, null, 2));

const fmtDetail = (d) => d === undefined ? '' : Array.isArray(d) ? d.map((x) => `\n    - \`${String(typeof x === 'object' ? JSON.stringify(x) : x).replace(/`/g, "'")}\``).join('') : ` — \`${String(typeof d === 'object' ? JSON.stringify(d) : d).replace(/`/g, "'").slice(0, 300)}\``;
const section = (title, list) => {
  if (!list.length) return `## ${title}\n\nNone.\n`;
  const byArea = {};
  for (const x of list) (byArea[x.area] ||= []).push(x);
  return `## ${title} (${list.length})\n\n` + Object.entries(byArea).map(([area, xs]) =>
    `### ${area}\n\n` + xs.map((x) => `- **${x.page}** · ${x.message}${fmtDetail(x.detail)}`).join('\n')).join('\n\n') + '\n';
};

let md = `# Browser verification report\n\n`;
md += `- Base URL: ${site.base}\n- Generated: ${site.generatedAt}\n- Pages checked: ${site.pages.length}\n- Facts file: ${site.factsFile ?? '(none — content checks limited)'}\n`;
md += `- **Result: ${blockers.length === 0 ? '✅ PASS (0 blockers)' : `❌ FAIL (${blockers.length} blockers)`}**, ${warnings.length} warnings\n\n`;

if (design) {
  md += `## Aesthetic review\n\n- Overall score: **${design.overallScore}/100** · hard blockers: ${design.hardBlockers}\n- Full report: [design-review/report.md](design-review/report.md)\n\n`;
  md += `| Page | Score | Blockers | Advisories | H1/body | Compositions | Eyebrows | Cards |\n|---|---|---|---|---|---|---|---|\n`;
  for (const r of design.pages) {
    md += `| ${r.page} | ${r.score} | ${r.blockers.length} | ${r.advisories.length} | ${r.metrics.typeRatio.toFixed(2)}× | ${r.metrics.distinctCompositions} | ${r.metrics.eyebrows} | ${r.metrics.cards} |\n`;
  }
  md += '\n';
} else md += `## Aesthetic review\n\nSkipped.\n\n`;

if (variation) {
  md += `## Design variation (anti-clone)\n\n- Overall score: **${variation.overallScore}/100** · clone blockers: ${variation.blockers}\n- Full report: [design-review/design-variation.md](design-review/design-variation.md)\n\n`;
  md += `| Page | Score | Sections | Compositions | Max skeleton | Max copy | Closest source |\n|---|---|---|---|---|---|---|\n`;
  for (const r of variation.pages) {
    md += `| ${r.page} | ${r.score} | ${r.sectionCount} | ${new Set(r.compositions).size} | ${(r.worst.skeleton * 100).toFixed(0)}% | ${(r.worst.copy * 100).toFixed(0)}% | \`${r.worst.ref}\` |\n`;
  }
  md += '\n';
} else md += `## Design variation (anti-clone)\n\nSkipped.\n\n`;

if (exportReport) {
  md += `## Export readiness (buyer path)\n\n- Blockers: **${exportReport.summary.blockers}** · warnings: ${exportReport.summary.warnings} · pages: ${exportReport.pages.length}\n- Full report: [export-readiness.md](export-readiness.md)\n\n`;
} else md += `## Export readiness (buyer path)\n\nSkipped.\n\n`;

if (lh) {
  md += `## Lighthouse (mobile)\n\n| Page | Perf | A11y | Best | SEO | LCP | CLS | TBT |\n|---|---|---|---|---|---|---|---|\n`;
  for (const r of lh.results) {
    md += r.error ? `| ${r.path} | error | | | | | | |\n`
      : `| ${r.path} | ${r.scores.performance} | ${r.scores.accessibility} | ${r.scores.bestPractices} | ${r.scores.seo} | ${r.metrics.lcp ?? ''} | ${r.metrics.cls ?? ''} | ${r.metrics.tbt ?? ''} |\n`;
  }
  md += '\n';
} else md += `## Lighthouse\n\nSkipped.\n\n`;

md += section('Blockers', blockers) + '\n' + section('Warnings', warnings) + '\n';
md += `## Pages & screenshots\n\n| Page | CLS | Desktop | Tablet | Mobile |\n|---|---|---|---|---|\n`;
for (const p of site.pages) {
  const s = p.screenshots || {};
  const link = (k) => (s[k] ? `[${k}](${s[k]})` : '—');
  md += `| ${p.path} | ${p.cls ?? '—'} | ${link('desktop')} | ${link('tablet')} | ${link('mobile')} |\n`;
}
md += `\n> Manual review still required: inspect desktop + mobile screenshots for alignment, cropping, CTA visibility, and visual consistency with the approved direction.\n`;

fs.writeFileSync(path.join(OUT, 'report.md'), md);
console.log(`Report: ${path.join(OUT, 'report.md')} — ${blockers.length} blocker(s), ${warnings.length} warning(s)`);
process.exit(blockers.length ? 1 : 0);
