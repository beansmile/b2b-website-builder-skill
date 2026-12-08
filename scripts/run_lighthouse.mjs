#!/usr/bin/env node
// Run Lighthouse (mobile preset) for each page listed in <out>/site.json, using Playwright's Chromium.
// Usage: node run_lighthouse.mjs --out .site-brief/verification [--limit 10]
// Writes <out>/lighthouse.json and <out>/lighthouse/<page>.json.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : d; };
const OUT = path.resolve(opt('out', '.site-brief/verification'));
const LIMIT = +opt('limit', 15);
const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, 'node_modules', 'lighthouse', 'cli', 'index.js');
if (!fs.existsSync(cli)) { console.error(`Lighthouse not installed. Run: cd ${here} && npm install`); process.exit(2); }

const site = JSON.parse(fs.readFileSync(path.join(OUT, 'site.json'), 'utf8'));
const dir = path.join(OUT, 'lighthouse');
fs.mkdirSync(dir, { recursive: true });
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '_')) || 'home';

const results = [];
for (const pg of site.pages.slice(0, LIMIT)) {
  const file = path.join(dir, `${slug(pg.path)}.json`);
  console.log(`→ Lighthouse ${pg.path}`);
  const r = spawnSync(process.execPath, [cli, pg.url,
    '--output=json', `--output-path=${file}`, '--quiet',
    '--only-categories=performance,accessibility,best-practices,seo',
    '--chrome-flags=--headless=new --no-sandbox',
  ], { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, encoding: 'utf8', timeout: 180000 });
  if (r.status !== 0 || !fs.existsSync(file)) {
    results.push({ path: pg.path, error: (r.stderr || r.error?.message || 'unknown error').slice(-500) });
    continue;
  }
  const lhr = JSON.parse(fs.readFileSync(file, 'utf8'));
  const score = (k) => Math.round((lhr.categories[k]?.score ?? 0) * 100);
  results.push({
    path: pg.path,
    scores: { performance: score('performance'), accessibility: score('accessibility'), bestPractices: score('best-practices'), seo: score('seo') },
    metrics: {
      lcp: lhr.audits['largest-contentful-paint']?.displayValue,
      cls: lhr.audits['cumulative-layout-shift']?.displayValue,
      tbt: lhr.audits['total-blocking-time']?.displayValue,
    },
    report: path.relative(OUT, file),
  });
}
fs.writeFileSync(path.join(OUT, 'lighthouse.json'), JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2));
console.log(`Lighthouse done for ${results.length} page(s).`);
