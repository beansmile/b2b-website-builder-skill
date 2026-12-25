#!/usr/bin/env node
/**
 * check_page_architecture.mjs — make the P3.5 section map executable.
 *
 * The UI architecture doc is a contract: the built page must render the sections
 * it lists, in order. This gate parses the doc's Section Map table and compares it
 * with the page's data-composition attributes.
 *
 * Usage:
 *   node check_page_architecture.mjs --brief .site-brief --url http://localhost:4321 \
 *     --pages /zh/,/zh/products/ --out .site-brief/design-review
 *
 * Exit codes: 0 = no blockers, 1 = missing/extra sections, 2 = usage.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

/** Widgets such as Turnstile keep connections open forever: require load, treat network idle as best effort. */
async function gotoSettled(page, target, timeout) {
  const res = await page.goto(target, { waitUntil: 'load', timeout });
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  return res;
}

const argv = process.argv.slice(2);
const opt = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : def;
};
const flag = (name) => argv.includes(`--${name}`);

const brief = path.resolve(String(opt('brief', '.site-brief')));
const base = String(opt('url', 'http://localhost:4321')).replace(/\/$/, '');
const pages = String(opt('pages', '/'))
  .split(',')
  .map((p) => p.trim())
  .filter(Boolean);
const outDir = path.resolve(String(opt('out', path.join(brief, 'design-review'))));
const maxExtra = Number(opt('max-extra', 1));
const asJson = flag('json');

if (flag('help')) {
  console.log(
    'Usage: node check_page_architecture.mjs --brief .site-brief --url <base> ' +
      '[--pages /,/products/] [--out dir] [--max-extra 1] [--json]'
  );
  process.exit(0);
}

const KNOWN = [
  'hero-index',
  'hero-spec',
  'hero-editorial',
  'hero-image-overlay',
  'hero-carousel',
  'hero-video',
  'index-led-hero',
  'soft-bento',
  'bento',
  'hairline-metrics',
  'proof-band',
  'process-rail',
  'credential-wall',
  'trust-wall',
  'spec-table',
  'faq-block',
  'cta-close',
  'editorial-split',
  'image-split',
  'image-band',
  'dark-statement',
  'cert-gallery',
  'focused-form',
];

const family = (token) => {
  const t = String(token || '').toLowerCase();
  if (!t) return '';
  if (t.includes('hero')) return 'hero';
  if (t.includes('bento')) return 'bento';
  if (t.includes('metric') || t.includes('proof-band')) return 'metrics';
  if (t.includes('process') || t.includes('rail')) return 'process';
  if (t.includes('credential') || t.includes('trust-wall')) return 'credential';
  if (t.includes('spec-table') || t === 'table') return 'table';
  if (t.includes('faq')) return 'faq';
  if (t.includes('form')) return 'form';
  if (t.startsWith('cta')) return 'cta';
  if (t.includes('editorial') || t.includes('split')) return 'split';
  if (t.startsWith('image') || t.includes('gallery') || t.includes('plate')) return 'image';
  if (t.includes('cert')) return 'cert';
  if (t.includes('dark')) return 'statement';
  return t;
};

function docKeyFor(pagePath, docs) {
  const clean = pagePath.replace(/^\/+|\/+$/g, '');
  const parts = clean.split('/').filter(Boolean);
  const locale = /^[a-z]{2}(-[a-z]{2})?$/i.test(parts[0] || '') ? 1 : 0;
  const rest = parts.slice(locale);
  if (rest.length === 0) return 'home';
  const candidates = [rest[rest.length - 1], rest.join('-'), rest[0]];
  return candidates.find((c) => docs.includes(c)) || null;
}

function parseDoc(markdown) {
  const rows = [];
  for (const line of markdown.split(/\r?\n/)) {
    if (!/^\|\s*\d+\s*\|/.test(line)) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 4) continue;
    const section = cells[1] || '';
    if (/footer/i.test(section)) continue;
    const compositionCell = cells[3] || '';
    const exact = [...compositionCell.matchAll(/`([a-z][a-z0-9-]+)`/g)]
      .map((m) => m[1])
      .find((id) => KNOWN.includes(id));
    let token = exact;
    if (!token) {
      const text = `${section} ${compositionCell}`.toLowerCase();
      if (/faq/.test(text)) token = 'faq-block';
      else if (/hero/.test(text)) token = 'hero';
      else if (/statement|cta|close/.test(text)) token = 'cta-close';
      else if (/bento/.test(text)) token = 'bento';
      else if (/hairline|proof|metric/.test(text)) token = 'hairline-metrics';
      else if (/process|rail|step/.test(text)) token = 'process-rail';
      else if (/trust|credential|cert wall/.test(text)) token = 'credential-wall';
      else if (/table|spec/.test(text)) token = 'spec-table';
      else if (/editorial|split/.test(text)) token = 'editorial-split';
      else if (/image|plate|gallery/.test(text)) token = 'image-split';
    }
    if (token) rows.push({ section, token: family(token) });
  }
  return rows;
}

function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  const seq = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      seq.unshift(a[i - 1]);
      i -= 1;
      j -= 1;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) i -= 1;
    else j -= 1;
  }
  return seq;
}

const archDir = path.join(brief, 'ui-architecture');
if (!fs.existsSync(archDir)) {
  console.log(`Page architecture: skipped (no ${path.relative(process.cwd(), archDir)}).`);
  process.exit(0);
}
const docs = fs.readdirSync(archDir).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));

const browser = await chromium.launch();
const results = [];
try {
  for (const pagePath of pages) {
    const key = docKeyFor(pagePath, docs);
    if (!key) {
      results.push({ page: pagePath, status: 'skipped', reason: 'no ui-architecture doc' });
      continue;
    }
    const markdown = fs.readFileSync(path.join(archDir, `${key}.md`), 'utf8');
    const expectedRows = parseDoc(markdown);
    const expected = expectedRows.map((r) => r.token);
    if (expected.length === 0) {
      results.push({ page: pagePath, key, status: 'skipped', reason: 'no parseable Section Map' });
      continue;
    }

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await gotoSettled(page, new URL(pagePath, base).toString(), 45000);
    const actual = await page.evaluate(() =>
      [...document.querySelectorAll('[data-composition]')]
        .map((el) => el.getAttribute('data-composition'))
        .filter(Boolean)
    );
    await context.close();

    const actualFamily = actual.map(family);
    const common = lcs(expected, actualFamily);
    const missing = [...expected];
    for (const token of common) {
      const i = missing.indexOf(token);
      if (i >= 0) missing.splice(i, 1);
    }
    const extra = [...actualFamily];
    for (const token of common) {
      const i = extra.indexOf(token);
      if (i >= 0) extra.splice(i, 1);
    }

    const blockers = [];
    if (missing.length) blockers.push(`Missing section(s): ${missing.join(', ')}`);
    if (extra.length > maxExtra) blockers.push(`Unexpected section(s): ${extra.join(', ')} (max ${maxExtra})`);
    results.push({
      page: pagePath,
      key,
      status: blockers.length ? 'blocker' : 'pass',
      expected,
      actual: actualFamily,
      missing,
      extra,
      blockers,
    });
  }
} finally {
  await browser.close();
}

const blockerCount = results.reduce((n, r) => n + (r.blockers?.length || 0), 0);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'page-architecture.json'), JSON.stringify({ base, results }, null, 2));
const lines = ['# Page architecture check', '', `Base: ${base}`, ''];
for (const r of results) {
  lines.push(`## ${r.page}`);
  if (r.status === 'skipped') lines.push(`Skipped: ${r.reason}`, '');
  else {
    lines.push(`- Expected: \`${r.expected.join(' → ')}\``);
    lines.push(`- Actual: \`${r.actual.join(' → ')}\``);
    r.blockers.forEach((b) => lines.push(`- BLOCKER ${b}`));
    if (!r.blockers.length) lines.push('- PASS');
    lines.push('');
  }
}
fs.writeFileSync(path.join(outDir, 'page-architecture.md'), lines.join('\n'));

if (asJson) console.log(JSON.stringify({ results }, null, 2));
else {
  console.log(`Page architecture review → ${path.join(outDir, 'page-architecture.md')}`);
  for (const r of results) {
    console.log(`  ${r.page}: ${r.status}`);
    r.blockers?.forEach((b) => console.log(`    BLOCKER ${b}`));
  }
}
process.exit(blockerCount > 0 ? 1 : 0);
