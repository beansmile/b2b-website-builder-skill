#!/usr/bin/env node
/**
 * check_aesthetics.mjs — measurable design gate for built B2B sites.
 *
 * Usage:
 *   node scripts/check_aesthetics.mjs --url http://localhost:4321 --out .site-brief/design-review
 *   node scripts/check_aesthetics.mjs --url http://localhost:4321 --pages /,/products/
 *   node scripts/check_aesthetics.mjs --url http://localhost:4321 --start "npm run preview"
 *
 * Exit codes: 0 = no hard blockers; 1 = hard blockers; 2 = usage / launch failure.
 *
 * Only four checks are hard blockers. Everything else is advisory so a false positive
 * never blocks delivery. The goal is to catch the recurring failure modes of AI-built
 * sites: pure black, eyebrow spam, timid type scale, and card floods.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
function arg(name, fallback = undefined) {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = args[i + 1];
  return v && !v.startsWith('--') ? v : true;
}

const url = String(arg('url', 'http://localhost:4321')).replace(/\/$/, '');
const outDir = path.resolve(String(arg('out', '.site-brief/design-review')));
const pages = String(arg('pages', '/'))
  .split(',')
  .map((p) => p.trim())
  .filter(Boolean);
const startCommand = arg('start', null);
const asJson = Boolean(arg('json', false));

if (arg('help', false)) {
  console.log('Usage: node check_aesthetics.mjs --url <base> [--out dir] [--pages /,/products/] [--start "npm run preview"] [--json]');
  process.exit(0);
}

function slugFor(page) {
  if (page === '/' || page === '') return 'home';
  return page.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
}

async function waitForServer(base, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(base, { redirect: 'manual' });
      if (res.status < 500) return true;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 600));
  }
  return false;
}

async function settle(page) {
  await page.waitForTimeout(350);
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 700) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(45);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
}

/** Runs inside the page. Returns raw measurements only — no scoring. */
function collectMetrics() {
  const main = document.querySelector('main');
  const root = main ?? document.body;
  const cs = (el) => getComputedStyle(el);
  const isVisible = (el) => {
    const r = el.getBoundingClientRect();
    const s = cs(el);
    return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0.01;
  };
  const all = Array.from(root.querySelectorAll('*')).filter(isVisible);
  const parseRgb = (value) => {
    const m = String(value).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const parts = m[1].split(',').map((n) => parseFloat(n.trim()));
    return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
  };
  const luminance = (rgb) => {
    if (!rgb) return null;
    const ch = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * ch(rgb.r) + 0.7152 * ch(rgb.g) + 0.0722 * ch(rgb.b);
  };
  const contrast = (a, b) => {
    const l1 = luminance(a);
    const l2 = luminance(b);
    if (l1 == null || l2 == null) return null;
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  };

  const sections = Array.from(root.querySelectorAll(':scope > section')).filter(isVisible);
  const bodyBg = parseRgb(cs(document.body).backgroundColor);
  const htmlBg = parseRgb(cs(document.documentElement).backgroundColor);
  const pageBg = bodyBg && bodyBg.a > 0.5 ? bodyBg : htmlBg;
  const sectionData = sections.map((s) => {
    const style = cs(s);
    const ownBg = parseRgb(style.backgroundColor);
    return {
      composition: s.getAttribute('data-composition') || null,
      surface: s.getAttribute('data-surface') || null,
      bg: ownBg && ownBg.a > 0.5 ? ownBg : pageBg,
      paddingTop: parseFloat(style.paddingTop) || 0,
      paddingBottom: parseFloat(style.paddingBottom) || 0,
      borderColor: parseRgb(style.borderTopColor),
      borderWidth: parseFloat(style.borderTopWidth) || 0,
    };
  });

  const headings = Array.from(root.querySelectorAll('h1,h2,h3')).filter(isVisible);
  const pureBlackText = headings.concat(Array.from(root.querySelectorAll('p')).filter(isVisible))
    .filter((el) => {
      const rgb = parseRgb(cs(el).color);
      return rgb && rgb.r === 0 && rgb.g === 0 && rgb.b === 0;
    })
    .map((el) => el.tagName.toLowerCase());

  const h1 = root.querySelector('h1');
  const firstBody = Array.from(root.querySelectorAll('p')).find((p) => isVisible(p) && p.textContent.trim().length > 20);
  const h1Size = h1 ? parseFloat(cs(h1).fontSize) : 0;
  const bodySize = firstBody ? parseFloat(cs(firstBody).fontSize) : 16;
  const typeRatio = bodySize > 0 ? h1Size / bodySize : 0;

  const eyebrows = Array.from(root.querySelectorAll('.eyebrow,[data-eyebrow]')).filter(isVisible).length;

  const cards = all.filter((el) => {
    const s = cs(el);
    const radius = parseFloat(s.borderTopLeftRadius) || 0;
    const shadow = s.boxShadow && s.boxShadow !== 'none';
    const border = parseFloat(s.borderTopWidth) > 0;
    return radius >= 8 && shadow && border;
  }).length;

  const radiusFlood = all.filter((el) => (parseFloat(cs(el).borderTopLeftRadius) || 0) >= 12).length / Math.max(1, all.length);

  const harshBorders = sectionData.filter((s) => {
    if (s.borderWidth <= 0) return false;
    if (!s.borderColor || !s.bg || s.borderColor.a === 0) return false;
    const r = contrast(s.borderColor, s.bg);
    return r != null && r > 2.2;
  }).length;

  const glass = all.filter((el) => {
    const v = cs(el).backdropFilter;
    return v && v !== 'none';
  }).length;

  const families = new Set();
  Array.from(root.querySelectorAll('h1,h2,h3,p,a,button')).filter(isVisible).forEach((el) => {
    const f = cs(el).fontFamily.split(',')[0].replace(/["']/g, '').trim();
    if (f) families.add(f);
  });

  const paragraphs = Array.from(root.querySelectorAll('p')).filter((p) => isVisible(p) && p.textContent.trim().length >= 80);
  const measureOutliers = paragraphs.filter((p) => {
    const width = p.getBoundingClientRect().width;
    const size = parseFloat(cs(p).fontSize) || 16;
    const ch = width / size;
    return ch < 30 || ch > 90;
  }).length;

  const smallSections = sectionData.filter((s) => {
    if (!s.composition) return false;
    if (s.composition === 'proof-band' || s.composition.startsWith('hero') || s.composition === 'dark-statement') return false;
    return s.paddingTop + s.paddingBottom < 112;
  }).length;

  const imagery = root.querySelectorAll('img,[data-art-plate],svg[role="img"]').length;
  const darkSections = sectionData.filter((s) => s.surface === 'dark').length;
  const compositions = sectionData.map((s) => s.composition).filter(Boolean);
  const distinctCompositions = new Set(compositions).size;
  let consecutiveDuplicates = 0;
  for (let i = 1; i < compositions.length; i += 1) {
    if (compositions[i] === compositions[i - 1]) consecutiveDuplicates += 1;
  }

  const firstSection = sections[0];
  const aboveFoldCtas = firstSection ? firstSection.querySelectorAll('.btn-primary,[data-primary-cta]').length : 0;

  return {
    sectionCount: sections.length,
    compositions,
    distinctCompositions,
    consecutiveDuplicates,
    darkSections,
    h1Size,
    bodySize,
    typeRatio,
    eyebrows,
    cards,
    radiusFlood,
    harshBorders,
    glass,
    families: Array.from(families),
    paragraphs: paragraphs.length,
    measureOutliers,
    smallSections,
    imagery,
    pureBlackText,
    pureBlackBackgrounds: sectionData.filter((s) => s.bg && s.bg.a > 0.9 && s.bg.r === 0 && s.bg.g === 0 && s.bg.b === 0).length,
    aboveFoldCtas,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
  };
}

function evaluatePage(m, page) {
  const blockers = [];
  const advisories = [];

  if (m.pureBlackBackgrounds > 0 || m.pureBlackText.length > 0) {
    blockers.push(`A1 pure black: ${m.pureBlackBackgrounds} section background(s), ${m.pureBlackText.length} text element(s)`);
  }
  if (m.eyebrows > 4) blockers.push(`A2 eyebrow spam: ${m.eyebrows} labels (target ≤3)`);
  else if (m.eyebrows === 4) advisories.push(`A2 eyebrow count: 4 (target ≤3)`);

  if (m.h1Size > 0 && m.typeRatio < 3.0) blockers.push(`A3 type scale: H1/body = ${m.typeRatio.toFixed(2)}× (<3.0)`);
  else if (m.h1Size > 0 && m.typeRatio < 3.2) advisories.push(`A3 type scale: ${m.typeRatio.toFixed(2)}× (target ≥3.2)`);

  if (m.cards > 8) blockers.push(`A4 card flood: ${m.cards} card-chrome elements (>8)`);
  else if (m.cards > 4) advisories.push(`A4 card chrome: ${m.cards} elements (target ≤4)`);

  if (page === pages[0]) {
    if (m.distinctCompositions < 3) blockers.push(`A5 composition variety: ${m.distinctCompositions} types (<3)`);
    else if (m.distinctCompositions < 4) advisories.push(`A5 composition variety: ${m.distinctCompositions} types (target ≥4)`);
  }
  if (m.consecutiveDuplicates > 0) blockers.push(`A6 consecutive duplicate composition: ${m.consecutiveDuplicates} pair(s)`);

  if (m.radiusFlood > 0.15) advisories.push(`A7 radius flood: ${(m.radiusFlood * 100).toFixed(0)}% of elements ≥12px (target <15%)`);
  if (m.harshBorders > 0) advisories.push(`A8 harsh borders: ${m.harshBorders} section border(s) >2.2:1`);
  if (m.glass > 2) advisories.push(`A9 glass surfaces: ${m.glass} (target ≤2)`);
  if (m.families.length > 3) advisories.push(`A10 font families: ${m.families.length} (${m.families.join(' / ')})`);
  if (m.measureOutliers > 0) advisories.push(`A11 measure: ${m.measureOutliers}/${m.paragraphs} paragraph(s) outside 30–90ch`);
  if (m.smallSections > 0) advisories.push(`A12 section padding: ${m.smallSections} section(s) under 112px total`);
  if (m.sectionCount >= 4 && m.imagery === 0) advisories.push('A13 no imagery / art plate');
  if (m.darkSections === 0) advisories.push('A14 no dark-surface section');
  if (m.aboveFoldCtas > 1) advisories.push(`A15 above-fold CTAs: ${m.aboveFoldCtas} solid buttons (target 1)`);
  if (m.horizontalOverflow) advisories.push('A16 horizontal overflow on this viewport');

  const score = Math.max(0, 100 - blockers.length * 25 - advisories.length * 3);
  return { blockers, advisories, score };
}

function markdownReport(results, baseUrl) {
  const lines = [];
  lines.push('# Aesthetic review');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push(`Base URL: ${baseUrl}`);
  lines.push('');
  const worst = Math.min(...results.map((r) => r.score));
  const blockers = results.reduce((n, r) => n + r.blockers.length, 0);
  lines.push(`**Overall score:** ${worst}/100 · **Hard blockers:** ${blockers}`);
  lines.push('');
  lines.push('| Page | Score | Blockers | Advisories | H1/body | Compositions | Eyebrows | Cards |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const r of results) {
    lines.push(`| \`${r.page}\` | ${r.score} | ${r.blockers.length} | ${r.advisories.length} | ${r.metrics.typeRatio.toFixed(2)}× | ${r.metrics.distinctCompositions} | ${r.metrics.eyebrows} | ${r.metrics.cards} |`);
  }
  for (const r of results) {
    lines.push('');
    lines.push(`## ${r.page}`);
    lines.push('');
    if (r.blockers.length === 0 && r.advisories.length === 0) {
      lines.push('No findings.');
    } else {
      if (r.blockers.length) {
        lines.push('### Hard blockers');
        r.blockers.forEach((b) => lines.push(`- ${b}`));
      }
      if (r.advisories.length) {
        lines.push('### Advisories');
        r.advisories.forEach((a) => lines.push(`- ${a}`));
      }
    }
  }
  lines.push('');
  lines.push('## Screenshots');
  lines.push('');
  lines.push('Desktop and mobile full-page screenshots are saved next to this report.');
  lines.push('');
  lines.push('## Pass criteria');
  lines.push('');
  lines.push('- 0 hard blockers on every page.');
  lines.push('- Overall score ≥85.');
  lines.push('- Advisories are reviewed by a human/agent in P4.5 but do not block delivery.');
  lines.push('');
  return lines.join('\n');
}

let child = null;
try {
  if (startCommand) {
    const { spawn } = await import('node:child_process');
    child = spawn(String(startCommand), { shell: true, stdio: 'ignore', detached: true });
    const up = await waitForServer(url);
    if (!up) throw new Error(`Preview server did not respond at ${url}`);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const results = [];

  for (const pagePath of pages) {
    const target = `${url}${pagePath.startsWith('/') ? pagePath : `/${pagePath}`}`;
    const slug = slugFor(pagePath);

    const desktop = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
    const dpage = await desktop.newPage();
    const res = await dpage.goto(target, { waitUntil: 'networkidle', timeout: 30000 });
    if (!res || res.status() >= 400) throw new Error(`Failed to load ${target} (${res ? res.status() : 'no response'})`);
    await settle(dpage);
    await dpage.screenshot({ path: path.join(outDir, `desktop-${slug}.png`), fullPage: true });
    const metrics = await dpage.evaluate(collectMetrics);
    await desktop.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const mpage = await mobile.newPage();
    await mpage.goto(target, { waitUntil: 'networkidle', timeout: 30000 });
    await settle(mpage);
    await mpage.screenshot({ path: path.join(outDir, `mobile-${slug}.png`), fullPage: true });
    const mobileMetrics = await mpage.evaluate(collectMetrics);
    await mobile.close();

    const verdict = evaluatePage(metrics, pagePath);
    results.push({
      page: pagePath,
      url: target,
      ...verdict,
      metrics,
      mobile: {
        typeRatio: mobileMetrics.typeRatio,
        eyebrows: mobileMetrics.eyebrows,
        horizontalOverflow: mobileMetrics.horizontalOverflow,
      },
    });
  }

  await browser.close();

  const overall = Math.min(...results.map((r) => r.score));
  const blockers = results.reduce((n, r) => n + r.blockers.length, 0);
  const report = { generatedAt: new Date().toISOString(), baseUrl: url, overallScore: overall, hardBlockers: blockers, pages: results };
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, 'report.md'), markdownReport(results, url));

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Aesthetic review → ${path.join(outDir, 'report.md')}`);
    console.log(`Overall: ${overall}/100 · hard blockers: ${blockers}`);
    for (const r of results) {
      console.log(`  ${r.page}: score ${r.score} · blockers ${r.blockers.length} · advisories ${r.advisories.length}`);
      r.blockers.forEach((b) => console.log(`    BLOCKER ${b}`));
    }
  }

  process.exitCode = blockers > 0 ? 1 : 0;
} catch (error) {
  console.error(`check_aesthetics failed: ${error.message}`);
  process.exitCode = 2;
} finally {
  if (child && child.pid) {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      try { child.kill('SIGTERM'); } catch { /* ignore */ }
    }
  }
  // Astro's preview daemonises and escapes the process group; stop it explicitly.
  if (startCommand) {
    try {
      const { spawnSync } = await import('node:child_process');
      spawnSync('npx astro preview stop', {
        cwd: process.cwd(),
        stdio: 'ignore',
        shell: true,
        timeout: 5000,
      });
    } catch {
      /* best effort */
    }
  }
}
