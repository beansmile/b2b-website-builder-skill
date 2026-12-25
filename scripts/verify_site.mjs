#!/usr/bin/env node
// Browser verification for a built B2B site (Playwright + axe-core).
// Usage:
//   node verify_site.mjs --url http://localhost:4321 [--pages /,/about] [--facts .site-brief/facts.json]
//                        [--out .site-brief/verification] [--max-pages 40] [--skip-external]
//                        [--skip-coverage] [--skip-external]
// Locale purity (zh pages with English-only blocks), primary-nav coverage, and
// same-locale alt consistency are blockers; translated alt text across locales is allowed.
// Writes <out>/site.json and <out>/screenshots/*.png. Exit code is always 0 unless the run itself
// crashes; severity aggregation happens in make_report.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

/** Widgets such as Turnstile keep connections open forever: require load, treat network idle as best effort. */
async function gotoSettled(page, target, timeout) {
  const res = await page.goto(target, { waitUntil: 'load', timeout });
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  return res;
}

// ---------- args ----------
const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : def; };
const flag = (name) => argv.includes(`--${name}`);
const BASE = opt('url');
if (!BASE) { console.error('--url is required'); process.exit(2); }
const OUT = path.resolve(opt('out', '.site-brief/verification'));
const FACTS = opt('facts');
const ASSETS = opt('assets');
const PUBLIC_DIR = opt('public');
const MAX_PAGES = +opt('max-pages', 40);
const SKIP_EXTERNAL = flag('skip-external');
const PAGES_ARG = opt('pages');
const SHOTS = path.join(OUT, 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

const VIEWPORTS = [
  { name: 'desktop', viewport: { width: 1440, height: 900 } },
  { name: 'tablet', viewport: { width: 768, height: 1024 }, hasTouch: true },
  { name: 'mobile', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];
const base = new URL(BASE);
const issues = [];
const add = (severity, area, page, message, detail) => issues.push({ severity, area, page, message, ...(detail !== undefined && { detail }) });

// ---------- facts ----------
const PUBLISHABLE = new Set(['verified', 'client_confirmed']);
let facts = [];
const siteOrigins = new Set([base.origin]);
if (FACTS) {
  try {
    const raw = JSON.parse(fs.readFileSync(FACTS, 'utf8'));
    facts = raw.facts || [];
    if (raw.meta?.primaryDomain) siteOrigins.add(`https://${String(raw.meta.primaryDomain).replace(/^https?:\/\//, '').replace(/\/.*$/, '')}`);
  }
  catch (e) { add('warning', 'content', '*', `Could not read facts file ${FACTS}: ${e.message}`); }
}
/** Map a production-domain URL of this site onto base.origin so local preview checks actually verify it. */
const toCheckUrl = (u) => siteOrigins.has(u.origin) ? new URL(u.pathname + u.search, base) : null;
const displayStrings = (f) => {
  if (typeof f?.display === 'string') return [f.display.trim()].filter(Boolean);
  if (f?.display && typeof f.display === 'object') return Object.values(f.display).filter((v) => typeof v === 'string').map((v) => v.trim()).filter(Boolean);
  return [];
};
const numbersIn = (v) => (String(v ?? '').match(/\d+(?:[.,]\d+)*/g) || []).map((n) => n.replace(/,/g, ''));
const allowedNumbers = new Set(facts.filter((f) => PUBLISHABLE.has(f.status)).flatMap((f) => [...displayStrings(f).flatMap(numbersIn), ...numbersIn(f.value)]));
const forbiddenStrings = facts.filter((f) => !PUBLISHABLE.has(f.status)).flatMap((f) => {
  const out = [];
  const displays = displayStrings(f);
  for (const d of displays) if (d.length >= 2) out.push({ id: f.id, status: f.status, text: d });
  if (typeof f.value === 'string' && f.value.trim().length >= 4 && !displays.includes(f.value.trim())) out.push({ id: f.id, status: f.status, text: f.value.trim() });
  return out;
});
// Allowed if it equals a published display as well (e.g. same text published under another id).
const publishedDisplays = new Set(facts.filter((f) => PUBLISHABLE.has(f.status)).flatMap(displayStrings));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const containsForbidden = (text, needle) => needle.length < 4 ? new RegExp(`(?<![\\dA-Za-z])${escapeRe(needle)}(?![\\dA-Za-z])`).test(text) : text.includes(needle);

const PLACEHOLDER_RE = /\bTODO\b|lorem ipsum|\bPENDING\b|待确认|待补充|\{\{|\[\[fact:|\bundefined\b|\bNaN\b|\[object Object\]|Astro\.redirect\(|^\s*---\s*\n/gim;
// Template domains: example.com/.org/.net and the reserved `.example` TLD (RFC 2606).
const PLACEHOLDER_DOMAIN_RE = /https?:\/\/(?:[\w-]+\.)*(?:example\.(?:com|org|net)|[\w-]+\.example)\b/i;
const PRESET_LEAK_RE = /\bRESEARCH NOTE\s*[·•]/i;
const GENERIC_ANCHOR_RE = /^(click here|learn more|read more|here|more|点击这里|了解更多|查看更多|详情)$/i;
const assetsMap = new Map();
if (ASSETS) {
  try {
    const rawA = JSON.parse(fs.readFileSync(ASSETS, 'utf8'));
    for (const a of (rawA.assets || [])) if (a?.path) assetsMap.set(a.path, a);
  } catch (e) { add('warning', 'assets', '*', `Could not read assets file ${ASSETS}: ${e.message}`); }
}
const CLAIM_RE = /(\d+(?:[.,，]\d+)*)\s*([+＋])?\s*(%|％|年|家|个|位|项|余|多|万|亿|千|座|台|套|吨|平方米|㎡|名|countries|clients|customers|years|projects|patents|employees|engineers|partners|factories|sqm|m²|tons)/gi;

// ---------- SEO length limits (pixel-width weighted) ----------
// SERPs truncate by rendered width, not code points. A CJK glyph is roughly twice as wide as a
// Latin one, so counting raw characters both under-penalizes Chinese titles and over-penalizes
// mixed CN/EN ones. Weight CJK = 2, everything else = 1, then compare against a single budget:
// 60 units ≈ 30 CJK chars ≈ 60 Latin chars; 155 units ≈ 80 CJK ≈ 155 Latin.
const CJK_RE = /[\u1100-\u11FF\u2E80-\u303F\u3040-\u30FF\u3130-\u318F\u3400-\u4DBF\u4E00-\u9FFF\uA000-\uA4CF\uAC00-\uD7AF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF]/;
const TITLE_MAX = 60;
const DESC_MAX = 155;
const weightedLength = (s) => [...String(s ?? '')].reduce((n, ch) => n + (CJK_RE.test(ch) ? 2 : 1), 0);
const lengthIssue = (kind, value) => {
  const max = kind === 'title' ? TITLE_MAX : DESC_MAX;
  const n = weightedLength(value);
  return n > max ? { n, max, chars: [...value].length } : null;
};

// ---------- JSON-LD semantics ----------
// A schema block that parses is not necessarily correct. These checks catch the failures that
// actually cost rankings or AI citations: schema that contradicts the visible page, missing
// required entity fields, and fabricated review/price data.
const flattenJsonLd = (node) => {
  if (Array.isArray(node)) return node.flatMap(flattenJsonLd);
  if (!node || typeof node !== 'object') return [];
  const out = [node];
  if (Array.isArray(node['@graph'])) out.push(...node['@graph'].flatMap(flattenJsonLd));
  return out;
};

const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const visibleHas = (visibleText, needle) => {
  const n = norm(needle);
  if (!n) return true;
  // Schema text may differ from DOM only by punctuation/whitespace; compare on a loose basis.
  const strip = (x) => x.replace(/[\s.,;:!?、，。；：！？()（）【】\[\]"“”'‘’]/g, '').toLowerCase();
  return strip(visibleText).includes(strip(n));
};

function checkSchemaNode(node, page, visibleText) {
  const type = node['@type'];
  const types = Array.isArray(type) ? type : type ? [type] : [];
  if (!types.length) { add('blocker', 'geo', page, 'JSON-LD node has no @type'); return; }
  if (!node['@context'] && !node['@graph']) {
    // Nested nodes legitimately omit @context; only flag top-level-looking nodes.
  }

  if (types.includes('Organization') || types.includes('LocalBusiness')) {
    if (!node.name) add('blocker', 'geo', page, `${type} schema is missing "name"`);
    if (!node.url) add('warning', 'geo', page, `${type} schema is missing "url"`);
    if (!node.description) add('warning', 'geo', page, `${type} schema is missing "description" (weak GEO entity signal)`);
    if (!node.knowsAbout) add('warning', 'geo', page, `${type} schema is missing "knowsAbout" (weak GEO entity signal)`);
    if (!node.areaServed) add('warning', 'geo', page, `${type} schema is missing "areaServed"`);
    if (!node.address) add('warning', 'geo', page, `${type} schema is missing "address"`);
    if (!node.sameAs) {
      add('warning', 'geo', page, `${type} schema has no "sameAs" official profiles (entity verification)`);
    } else {
      const profiles = Array.isArray(node.sameAs) ? node.sameAs : [node.sameAs];
      const official = profiles.filter((u) => typeof u === 'string' && /^https?:\/\//.test(u));
      const placeholder = official.filter((u) => PLACEHOLDER_DOMAIN_RE.test(u));
      if (placeholder.length) add('blocker', 'geo', page, 'Organization sameAs contains a placeholder example domain', placeholder);
      if (official.length !== profiles.length) add('warning', 'geo', page, 'Organization sameAs has non-URL entries');
    }
  }

  if (types.includes('FAQPage')) {
    const qs = Array.isArray(node.mainEntity) ? node.mainEntity : [];
    if (!qs.length) { add('blocker', 'geo', page, 'FAQPage schema has no mainEntity questions'); return; }
    for (const q of qs) {
      const question = norm(q?.name);
      const answer = norm(q?.acceptedAnswer?.text);
      if (!question) { add('blocker', 'geo', page, 'FAQPage question has an empty name'); continue; }
      if (!answer) { add('blocker', 'geo', page, `FAQPage question has no acceptedAnswer.text: "${question}"`); continue; }
      // Google requires FAQ schema to match visible content; a mismatch is a manual-action risk.
      if (!visibleHas(visibleText, question)) add('blocker', 'geo', page, `FAQPage question is not visible on the page: "${question}"`);
      if (!visibleHas(visibleText, answer)) add('blocker', 'geo', page, `FAQPage answer is not visible on the page: "${question}"`);
    }
  }

  if (types.includes('Product') || types.includes('Service')) {
    if (node.aggregateRating) add('blocker', 'geo', page, `${type} schema has aggregateRating — only allowed with verified, visible reviews`);
    if (node.offers?.price !== undefined && node.offers?.price !== '0') {
      add('warning', 'geo', page, `${type} schema declares offers.price — confirm it is a real published price`);
    }
  }

  if (types.includes('Article')) {
    if (!node.headline) add('blocker', 'geo', page, 'Article schema is missing "headline"');
    if (!node.dateModified) add('warning', 'geo', page, 'Article schema is missing "dateModified" (E-E-A-T freshness signal)');
    if (!node.author) add('warning', 'geo', page, 'Article schema is missing "author" (E-E-A-T signal)');
  }

  if (types.includes('BreadcrumbList')) {
    const items = Array.isArray(node.itemListElement) ? node.itemListElement : [];
    const isLocaleHome = page === '/' || /^\/[a-z]{2}(?:-[a-z]{2})?\/$/i.test(page);
    if (!isLocaleHome && items.length < 2) {
      add('warning', 'geo', page, `BreadcrumbList on inner page has only ${items.length} item(s) (expected Home → Current)`);
    }
    items.forEach((it, i) => {
      if (it?.position !== i + 1) add('warning', 'geo', page, `BreadcrumbList position ${it?.position} should be ${i + 1}`);
    });
  }
}

// ---------- helpers ----------
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '_')) || 'home';
const normalize = (href) => {
  try {
    const u = new URL(href, base);
    if (u.origin !== base.origin) return null;
    if (/\.(pdf|zip|txt|xml|json|csv|ico|woff2?|css|js|jpe?g|png|webp|avif|gif|svg|mp4|docx?|xlsx?|pptx?)$/i.test(u.pathname)) return null;
    return u.pathname;
  } catch { return null; }
};

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.7));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 400));
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 200));
  });
}

const CLS_INIT = () => {
  window.__cls = 0;
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {}
};

function attachRuntimeListeners(page, pathName, vpName) {
  page.on('console', (m) => { if (m.type() === 'error') add('blocker', 'runtime', pathName, `Console error (${vpName})`, m.text().slice(0, 300)); });
  page.on('pageerror', (e) => add('blocker', 'runtime', pathName, `Uncaught exception (${vpName})`, String(e.message).slice(0, 300)));
  page.on('response', (r) => {
    const u = new URL(r.url());
    if (u.origin === base.origin && r.status() >= 400) add('blocker', 'runtime', pathName, `HTTP ${r.status()} for asset (${vpName})`, u.pathname);
  });
  page.on('requestfailed', (r) => {
    const u = new URL(r.url());
    if (u.origin === base.origin) add('blocker', 'runtime', pathName, `Request failed (${vpName})`, `${u.pathname} ${r.failure()?.errorText ?? ''}`);
  });
}

// ---------- main ----------
const browser = await chromium.launch();
const pagesVisited = [];
const allLinks = new Map(); // href -> Set(pages)
const allImages = new Map(); // normalizedPath -> { alts: Set<string>, pages: Set<string> }
const navPaths = new Set(); // primary-nav paths that must be covered by the run
const SKIP_COVERAGE = flag('skip-coverage');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(HERE, '..');

// Starter brand assets shipped by the template. A delivered site must replace them;
// otherwise the header/favicon/OG still say ACME / 示例工业.
const TEMPLATE_BRAND = [
  'templates/astro/public/logo.svg',
  'templates/astro/public/logo-light.svg',
  'templates/astro/public/favicon.svg',
  'templates/astro/public/og-image.png',
].map((rel) => path.join(SKILL_ROOT, rel));
const hashOf = (p) => {
  try { return createHash('sha256').update(fs.readFileSync(p)).digest('hex'); } catch { return null; }
};
const TEMPLATE_HASHES = new Set(TEMPLATE_BRAND.map(hashOf).filter(Boolean));
const BRAND_PLACEHOLDER = /(ACME Industrial|acme-industrial\.example|示例工业科技有限公司|Example Industrial)/i;
const queue = PAGES_ARG ? PAGES_ARG.split(',').map((p) => p.trim()) : ['/'];
const seen = new Set(queue);
const crawl = !PAGES_ARG;

try {
  while (queue.length && pagesVisited.length < MAX_PAGES) {
    const p = queue.shift();
    const url = new URL(p, base).toString();
    console.log(`→ ${p}`);
    const record = { path: p, url, screenshots: {}, cls: null, lighthouse: null };
    pagesVisited.push(record);

    // ===== Desktop pass: deep checks =====
    const ctx = await browser.newContext({ ...VIEWPORTS[0], ignoreHTTPSErrors: true });
    await ctx.addInitScript(CLS_INIT);
    const page = await ctx.newPage();
    attachRuntimeListeners(page, p, 'desktop');
    const resp = await gotoSettled(page, url, 45000).catch((e) => { add('blocker', 'runtime', p, 'Navigation failed', e.message); return null; });
    if (!resp) { await ctx.close(); continue; }
    if (resp.status() >= 400) {
      for (let k = issues.length - 1; k >= 0; k--) if (issues[k].page === p && issues[k].area === 'runtime') issues.splice(k, 1);
      add('blocker', 'runtime', p, `Page returned HTTP ${resp.status()} (linked from crawled pages) — skipped deep checks`);
      pagesVisited.pop();
      await ctx.close();
      continue;
    }
    const contentType = (resp.headers()['content-type'] || '').toLowerCase();
    if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      // Skip non-HTML endpoints (e.g. /llms.txt, feeds, APIs) so HTML/axe checks never false-positive.
      pagesVisited.pop();
      await ctx.close();
      continue;
    }

    // SEO & GEO basics
    const seo = await page.evaluate(() => ({
      title: document.title.trim(),
      description: document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '',
      h1: document.querySelectorAll('h1').length,
      lang: document.documentElement.getAttribute('lang') || '',
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
      jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent || ''),
      alternates: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => ({
        lang: l.getAttribute('hreflang') || '',
        href: l.getAttribute('href') || '',
      })),
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '',
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') || '',
      // Visible text, used to prove FAQPage schema matches what a human can actually read.
      visibleText: document.body.innerText.replace(/\s+/g, ' '),
    }));
    if (!seo.title) add('blocker', 'seo', p, 'Missing <title>');
    else {
      const t = lengthIssue('title', seo.title);
      if (t) add('warning', 'seo', p, `Title is too long: ${t.chars} chars / ${t.n} width units (limit ${t.max}; CJK counts 2)`, seo.title);
    }
    if (!seo.description) add('blocker', 'seo', p, 'Missing meta description');
    else {
      const d = lengthIssue('description', seo.description);
      if (d) add('warning', 'seo', p, `Meta description is too long: ${d.chars} chars / ${d.n} width units (limit ${d.max}; CJK counts 2)`, seo.description);
    }
    if (seo.h1 !== 1) add('blocker', 'seo', p, `Expected exactly one <h1>, found ${seo.h1}`);
    if (!seo.lang) add('blocker', 'seo', p, 'Missing <html lang>');

    // Locale purity: a Chinese page full of English section copy is not a bilingual
    // delivery. Check visible main-content blocks, not just html[lang] or llms files.
    const localeBlocks = await page.evaluate(() => {
      const main = document.querySelector('main') || document.body;
      const isVisible = (el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden';
      };
      return [...main.querySelectorAll('h1,h2,h3,p,li,button,summary,figcaption')]
        .filter(isVisible)
        .map((el) => ({ tag: el.tagName.toLowerCase(), text: (el.innerText || '').replace(/\s+/g, ' ').trim() }))
        .filter((x) => x.text.length >= 8);
    });
    const isZhPage = /^zh/i.test(seo.lang) || p.startsWith('/zh/');
    const isEnPage = /^en/i.test(seo.lang) || p.startsWith('/en/');
    if (isZhPage) {
      const leaks = localeBlocks.filter(({ tag, text }) => {
        // H1 may be an English display headline on a design-led Chinese page.
        if (tag === 'h1') return false;
        if (/[\u4e00-\u9fff]/.test(text)) return false;
        const words = text.match(/[A-Za-z]{2,}/g) || [];
        if (words.length < (tag.startsWith('h') ? 2 : 6)) return false;
        const letters = text.replace(/[^A-Za-z]/g, '');
        const caps = letters ? (letters.match(/[A-Z]/g) || []).length / letters.length : 0;
        return !(text.length < 40 && caps > 0.6);
      });
      if (leaks.length) {
        add(
          'blocker',
          'i18n',
          p,
          `Chinese page contains ${leaks.length} English-only content block(s)`,
          leaks.slice(0, 5).map((l) => `${l.tag}: ${l.text.slice(0, 90)}`).join(' | ')
        );
      }
    } else if (isEnPage) {
      const leaks = localeBlocks.filter(({ text }) => (text.match(/[\u4e00-\u9fff]/g) || []).length >= 4);
      if (leaks.length) {
        add('warning', 'i18n', p, `English page contains ${leaks.length} CJK-heavy content block(s)`, leaks.slice(0, 3).map((l) => l.text.slice(0, 90)).join(' | '));
      }
    }

    // Brand assets: the starter logo/favicon/OG must be replaced, not shipped.
    const brand = await page.evaluate(() => ({
      icons: [...document.querySelectorAll('link[rel~="icon"]')].map((l) => l.href),
      logos: [...document.querySelectorAll('header img, .nav-logo, .nav-logo-light, .nav-logo-default')].map((i) => i.src),
      og: document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '',
      text: document.body.innerText,
    }));
    if (BRAND_PLACEHOLDER.test(brand.text)) {
      add('blocker', 'brand', p, 'Starter brand copy is still visible (ACME / 示例工业 / Example Industrial)');
    }
    const brandUrls = [...new Set([...brand.icons, ...brand.logos, brand.og].filter(Boolean))];
    for (const raw of brandUrls) {
      let u;
      try { u = new URL(raw, base); } catch { continue; }
      // OG/meta URLs often point at the production domain while the audit runs on
      // localhost. Map the pathname back onto the audit origin and still check it.
      const local = u.origin === base.origin ? u : new URL(u.pathname, base);
      if (local.origin !== base.origin) continue;
      u = local;
      try {
        const r = await page.request.get(u.toString(), { timeout: 10000, failOnStatusCode: false });
        if (!r.ok()) continue;
        const buf = Buffer.from(await r.body());
        const hash = createHash('sha256').update(buf).digest('hex');
        const text = buf.toString('utf8', 0, Math.min(buf.length, 4096));
        const isPlaceholder = TEMPLATE_HASHES.has(hash) || (/\.svg(\?|$)/i.test(u.pathname) && BRAND_PLACEHOLDER.test(text));
        if (isPlaceholder) add('blocker', 'brand', p, `Starter brand asset still in use: ${u.pathname}`);
      } catch { /* individual brand asset failures are handled by runtime/links */ }
    }

    // Primary-nav coverage: a 5-page subset must not silently skip the factory,
    // quality, guide or about pages. Crawl mode also records nav gaps.
    const headerHrefs = navPaths.size === 0
      ? await page.evaluate(() =>
          [...document.querySelectorAll('header nav a[href], header a[href]')]
            .map((a) => a.getAttribute('href'))
            .filter((h) => h && !h.startsWith('#') && !/^(mailto:|tel:|javascript:)/i.test(h))
        )
      : [];
    for (const href of headerHrefs) {
      try {
        const u = new URL(href, url);
        if (u.origin !== new URL(url).origin) continue;
        if (/\.(pdf|zip|jpe?g|png|webp|avif|svg)$/i.test(u.pathname)) continue;
        const norm = u.pathname.replace(/\/+$/, '') || '/';
        navPaths.add(norm);
      } catch { /* ignore malformed href */ }
    }

    if (!seo.canonical) add('blocker', 'seo', p, 'Missing canonical link');
    else { try { siteOrigins.add(new URL(seo.canonical, base).origin); } catch {} }
    if (seo.jsonLd.length === 0) add('warning', 'geo', p, 'Missing JSON-LD structured data (Organization / page schema)');
    else {
      for (const raw of seo.jsonLd) {
        let parsed;
        try { parsed = JSON.parse(raw); } catch (e) { add('blocker', 'geo', p, 'Invalid JSON-LD script block', e.message); continue; }
        for (const node of flattenJsonLd(parsed)) checkSchemaNode(node, p, seo.visibleText);
      }
    }
    if (seo.ogImage) {
      try {
        const ogUrl = new URL(seo.ogImage, base);
        const fetchUrl = toCheckUrl(ogUrl) ?? ogUrl;
        const r = await page.request.get(fetchUrl.toString(), { timeout: 10000, failOnStatusCode: false });
        if (r.status() !== 200) add('blocker', 'seo', p, `og:image returned HTTP ${r.status()}`, ogUrl.pathname);
        else if (!(r.headers()['content-type'] || '').startsWith('image/')) {
          add('warning', 'seo', p, `og:image is not an image (${r.headers()['content-type']})`, ogUrl.pathname);
        }
      } catch (e) { add('warning', 'seo', p, 'Could not fetch og:image', e.message); }
    } else {
      add('warning', 'seo', p, 'Missing og:image');
    }
    if (seo.alternates.length) {
      // Every hreflang set must be self-referencing and mutually pointing back.
      const selfPath = new URL(seo.canonical || p, base).pathname;
      const self = seo.alternates.some((a) => { try { return new URL(a.href, base).pathname === selfPath; } catch { return false; } });
      if (!self) add('warning', 'seo', p, 'hreflang set has no self-referencing alternate', seo.alternates.map((a) => `${a.lang}=${a.href}`));
      for (const a of seo.alternates) {
        let target;
        try { target = new URL(a.href, base); } catch { add('blocker', 'seo', p, `Invalid hreflang href ${a.href}`); continue; }
        const checkTarget = toCheckUrl(target);
        if (!checkTarget || checkTarget.pathname === selfPath) continue;
        try {
          const r = await page.request.get(checkTarget.toString(), { timeout: 10000, failOnStatusCode: false });
          if (r.status() !== 200) { add('blocker', 'seo', p, `hreflang ${a.lang} target returned HTTP ${r.status()}`, target.pathname); continue; }
          const html = await r.text();
          const hrefs = [...html.matchAll(/rel=["']alternate["'][^>]*href=["']([^"']+)["']/gi)].map((m) => m[1]);
          const reciprocal = hrefs.some((h) => { try { return new URL(h, base).pathname === selfPath; } catch { return false; } });
          if (!reciprocal) add('warning', 'seo', p, `hreflang ${a.lang} does not link back to this page`, target.pathname);
        } catch (e) { add('warning', 'seo', p, `Could not verify hreflang ${a.lang}`, e.message); }
      }
    }
    record.seo = { ...seo, jsonLdCount: seo.jsonLd.length };
    delete record.seo.jsonLd;
    delete record.seo.visibleText;

    // Accessibility (axe)
    try {
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      for (const v of axe.violations) {
        const sev = v.impact === 'serious' || v.impact === 'critical' ? 'blocker' : 'warning';
        add(sev, 'a11y', p, `axe ${v.id} (${v.impact}): ${v.help}`, v.nodes.slice(0, 5).map((n) => n.target.join(' ')));
      }
    } catch (e) { add('warning', 'a11y', p, 'axe-core failed to run', e.message); }

    // Keyboard: skip link + visible focus on first 15 stops
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => {
      const a = document.activeElement;
      return a && a !== document.body ? { tag: a.tagName, href: a.getAttribute('href') || '', text: (a.textContent || '').trim().slice(0, 40), cls: a.className || '' } : null;
    });
    if (!first || first.tag !== 'A' || !first.href.startsWith('#')) add('blocker', 'keyboard', p, 'First focusable element is not a skip link', first);
    else {
      const targetOk = await page.evaluate((h) => !!document.getElementById(h.slice(1)), first.href);
      if (!targetOk) add('blocker', 'keyboard', p, `Skip link target ${first.href} does not exist`);
    }
    const noFocus = [];
    for (let i = 0; i < 15; i++) {
      if (i > 0) await page.keyboard.press('Tab');
      const res = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return { done: true };
        const pick = (s) => [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.backgroundColor, s.borderColor, s.color, s.textDecorationLine].join('|');
        const ring = getComputedStyle(el);
        const hasRing = (ring.outlineStyle !== 'none' && parseFloat(ring.outlineWidth) > 0) || ring.boxShadow !== 'none';
        const focused = pick(ring);
        el.blur();
        const blurred = pick(getComputedStyle(el));
        el.focus();
        const sel = el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
        return { done: false, visible: hasRing || focused !== blurred, sel, text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40) };
      });
      if (res.done) break;
      if (!res.visible) noFocus.push(`${res.sel} "${res.text}"`);
    }
    if (noFocus.length) add('blocker', 'keyboard', p, `${noFocus.length} focusable element(s) without a visible focus indicator`, noFocus);

    // Links, images, visual rhythm & forms (collected on desktop DOM)
    const dom = await page.evaluate(() => ({
      links: [...document.querySelectorAll('a[href]')].map((a) => ({
        href: a.getAttribute('href'),
        text: (a.textContent || '').replace(/\s+/g, ' ').trim(),
      })),
      images: [...document.querySelectorAll('img')].map((img) => ({
        src: img.getAttribute('src') || '',
        alt: (img.getAttribute('alt') || '').replace(/\s+/g, ' ').trim(),
      })),
      sections: [...document.querySelectorAll('main > section')].map((sec) => {
        const bg = getComputedStyle(sec).backgroundColor;
        const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        const lum = m ? (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255 : 1;
        const isDark = sec.classList.contains('section-dark') || sec.classList.contains('hero-atelier') || lum < 0.25;
        const hasTable = !!sec.querySelector('table');
        const cardCount = sec.querySelectorAll('article, .card-elevated, .card-dark').length;
        const comp = sec.getAttribute('data-composition') || (hasTable ? 'table' : cardCount >= 3 ? 'card-grid' : isDark ? 'dark-band' : 'content');
        return { isDark, comp, cardCount };
      }),
      ids: [...document.querySelectorAll('[id]')].map((e) => e.id),
      forms: [...document.querySelectorAll('form')].map((f, i) => {
        const fields = [...f.querySelectorAll('input, select, textarea')].filter((el) => !['hidden', 'submit', 'button', 'reset'].includes(el.type) && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[aria-hidden="true"]') && el.tabIndex !== -1);
        const unlabeled = fields.filter((el) => !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')).map((el) => el.name || el.id || el.type);
        const clone = f.cloneNode(true); // empty-submit check on a detached copy, never submits
        clone.querySelectorAll('input, textarea').forEach((el) => { if (!['hidden', 'submit', 'button', 'checkbox', 'radio'].includes(el.type)) el.value = ''; });
        clone.querySelectorAll('input[type=checkbox], input[type=radio]').forEach((el) => { el.checked = false; });
        document.body.appendChild(clone); clone.style.display = 'none';
        const emptyValid = clone.checkValidity();
        clone.remove();
        return { index: i, name: f.getAttribute('name') || f.id || `form#${i}`, action: f.getAttribute('action'), handler: f.dataset.formHandler || null, fieldCount: fields.length, unlabeled, emptyValid };
      }),
    }));
    const genericAnchors = [];
    for (const item of dom.links) {
      const h = item.href;
      if (!h) continue;
      if (!allLinks.has(h)) allLinks.set(h, new Set());
      allLinks.get(h).add(p);
      if (item.text && GENERIC_ANCHOR_RE.test(item.text)) genericAnchors.push(`"${item.text}" → ${h}`);
      if (h === '#') add('warning', 'links', p, 'Placeholder link href="#"');
      else if (h.startsWith('#') && !dom.ids.includes(h.slice(1))) add('blocker', 'links', p, `In-page anchor ${h} has no target`);
      if (crawl) {
        const n = normalize(h);
        if (n && !seen.has(n)) { seen.add(n); queue.push(n); }
      }
    }
    if (genericAnchors.length) add('warning', 'seo', p, `${genericAnchors.length} generic anchor text(s) (use descriptive copy instead)`, genericAnchors.slice(0, 8));

    for (const img of dom.images) {
      if (!img.src) continue;
      let imgPath = img.src;
      try { const u = new URL(img.src, base); if (u.origin === base.origin) imgPath = u.pathname; } catch {}
      if (!allImages.has(imgPath)) allImages.set(imgPath, { alts: new Set(), pages: new Set(), byLocale: new Map() });
      const imgLocale = /^\/zh(\/|$)/.test(p) ? 'zh' : /^\/en(\/|$)/.test(p) ? 'en' : 'und';
      if (img.alt) {
        allImages.get(imgPath).alts.add(img.alt);
        if (!allImages.get(imgPath).byLocale.has(imgLocale)) allImages.get(imgPath).byLocale.set(imgLocale, new Set());
        allImages.get(imgPath).byLocale.get(imgLocale).add(img.alt);
      }
      allImages.get(imgPath).pages.add(p);
      if (ASSETS && imgPath.startsWith('/images/')) {
        const rec = assetsMap.get(imgPath);
        if (!rec) add('blocker', 'assets', p, `Unregistered image not found in assets.json: ${imgPath}`);
        else if (!PUBLISHABLE.has(rec.status)) add('blocker', 'assets', p, `Unpublishable image (${rec.status}) rendered: ${imgPath}`);
        else if (rec.isRealClientAsset && rec.consent !== true) add('blocker', 'assets', p, `Client image missing consent:true in assets.json: ${imgPath}`);
      }
    }

    // Visual rhythm heuristic (references/03-visual-direction.md §5)
    if (dom.sections.length >= 3) {
      if (!dom.sections.some((s) => s.isDark)) add('warning', 'layout', p, 'Page has no dark-surface section (03 §5 rhythm)');
      const cardGrids = dom.sections.filter((s) => s.comp === 'card-grid').length;
      if (cardGrids > 1) add('warning', 'layout', p, `Page has ${cardGrids} card-grid sections (03 §5 recommends at most 1 per page)`);
      for (let si = 1; si < dom.sections.length; si++) {
        if (dom.sections[si].comp === 'card-grid' && dom.sections[si - 1].comp === 'card-grid') {
          add('warning', 'layout', p, `Two consecutive card-grid sections detected (section ${si} & ${si + 1})`);
        }
      }
    }
    for (const f of dom.forms) {
      if ((!f.action || f.action === '#' || f.action.startsWith('javascript:')) && !f.handler) {
        add('blocker', 'forms', p, `Form "${f.name}" has no action (set action= or data-form-handler= when JS submits)`);
      }
      if (f.unlabeled.length) add('blocker', 'forms', p, `Form "${f.name}" has unlabeled fields`, f.unlabeled);
      if (f.fieldCount > 0 && f.emptyValid) add('blocker', 'forms', p, `Form "${f.name}" accepts an empty submission (no required fields)`);
    }
    record.forms = dom.forms.map(({ name, action, handler, fieldCount }) => ({ name, action, handler, fieldCount }));

    // Content
    const text = await page.evaluate(() => document.body.innerText);
    const ph = [...new Set([...text.matchAll(PLACEHOLDER_RE)].map((m) => m[0].trim()))];
    if (ph.length) add('blocker', 'content', p, 'Placeholder or raw source leak found', ph);
    if (PRESET_LEAK_RE.test(text)) add('warning', 'content', p, 'Preset template eyebrow leak detected (e.g. "RESEARCH NOTE ·")');

    // Inline SVG text contrast guard (catches --color-ink-on-dark accidentally used inside light panels)
    const lowContrastSvg = await page.evaluate(() => {
      const parseRgb = (s) => {
        const m = String(s || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
      };
      const relLum = ({ r, g, b }) => {
        const ch = [r, g, b].map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
      };
      const bgOf = (el) => {
        let cur = el.parentElement;
        while (cur) {
          const rgb = parseRgb(getComputedStyle(cur).backgroundColor);
          if (rgb && rgb.a > 0.1) return rgb;
          cur = cur.parentElement;
        }
        return { r: 255, g: 255, b: 255, a: 1 };
      };
      const hits = [];
      for (const t of document.querySelectorAll('svg text')) {
        const txt = (t.textContent || '').trim();
        if (!txt) continue;
        const fg = parseRgb(getComputedStyle(t).fill);
        const bg = bgOf(t);
        if (!fg || !bg) continue;
        const l1 = relLum(fg), l2 = relLum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < 2.2) hits.push(`"${txt.slice(0, 20)}" (contrast ${ratio.toFixed(2)}:1)`);
      }
      return hits.slice(0, 5);
    });
    if (lowContrastSvg.length) add('blocker', 'a11y', p, 'Low-contrast inline SVG text (check light/dark surface tokens)', lowContrastSvg);
    for (const fs_ of forbiddenStrings) {
      if (containsForbidden(text, fs_.text) && !publishedDisplays.has(fs_.text)) add('blocker', 'content', p, `Unpublishable fact (${fs_.status}) appears on page: ${fs_.id}`, fs_.text);
    }
    if (FACTS) {
      const unsourced = [];
      for (const m of text.matchAll(CLAIM_RE)) {
        const n = m[1].replace(/[,，]/g, '');
        const unit = m[3];
        // Ignore calendar years like "2026 年" (e.g. copyright/dates) unless explicitly forbidden above.
        if (unit === '年' && /^(19|20)\d{2}$/.test(n)) continue;
        if (!allowedNumbers.has(n)) {
          const i = m.index ?? 0;
          unsourced.push(text.slice(Math.max(0, i - 20), i + m[0].length + 10).replace(/\s+/g, ' ').trim());
        }
      }
      if (unsourced.length) add('warning', 'content', p, `${unsourced.length} numeric claim(s) not matching any published fact`, [...new Set(unsourced)].slice(0, 15));
    }

    // Motion: CLS after full scroll + layout-property animations
    await scrollThrough(page);
    const motion = await page.evaluate(() => {
      const layoutProps = ['width', 'height', 'top', 'left', 'right', 'bottom', 'margin', 'marginTop', 'marginLeft', 'padding'];
      const bad = [];
      for (const a of document.getAnimations()) {
        const kf = a.effect?.getKeyframes?.() || [];
        const props = new Set(kf.flatMap((k) => Object.keys(k)));
        const hit = layoutProps.filter((p) => props.has(p));
        if (hit.length) bad.push(`${a.effect?.target?.tagName?.toLowerCase() || '?'}: ${hit.join(',')}`);
      }
      return { cls: Math.round((window.__cls || 0) * 1000) / 1000, layoutAnims: bad };
    });
    record.cls = motion.cls;
    if (motion.cls >= 0.1) add('blocker', 'motion', p, `CLS ${motion.cls} after scroll-through (≥ 0.1)`);
    else if (motion.cls >= 0.05) add('warning', 'motion', p, `CLS ${motion.cls} after scroll-through (≥ 0.05)`);
    if (motion.layoutAnims.length) add('warning', 'motion', p, 'Animations on layout properties (use transform/opacity)', motion.layoutAnims);

    const shotDesktop = path.join(SHOTS, `${slug(p)}__desktop.png`);
    await page.screenshot({ path: shotDesktop, fullPage: true });
    record.screenshots.desktop = path.relative(OUT, shotDesktop);
    const brokenImgs = await page.evaluate(() =>
      [...document.querySelectorAll('img')].filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.getAttribute('src') || '(no src)').slice(0, 10),
    );
    if (brokenImgs.length) add('blocker', 'runtime', p, `${brokenImgs.length} broken image(s) (naturalWidth === 0)`, brokenImgs);
    const overflowD = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflowD > 1) add('blocker', 'layout', p, `Horizontal overflow ${overflowD}px (desktop)`);
    const desktopMeta = await page.evaluate(() => {
      const headerNavLinks = document.querySelectorAll('header nav a[href]').length;
      const cta = document.querySelector('main [data-primary-cta], main .btn-primary');
      const ctaRect = cta ? cta.getBoundingClientRect() : null;
      return {
        headerNavLinks,
        ctaAboveFold: ctaRect ? (ctaRect.width > 0 && ctaRect.height > 0 && ctaRect.top < window.innerHeight) : null,
      };
    });
    if (desktopMeta.ctaAboveFold === false) {
      add('warning', 'layout', p, 'Primary CTA is below the fold on desktop (1440x900)');
    }
    await ctx.close();

    // ===== Tablet & mobile: overflow + mobile nav + above-the-fold CTA + screenshots =====
    for (const vp of VIEWPORTS.slice(1)) {
      const c = await browser.newContext({ ...vp, ignoreHTTPSErrors: true });
      const pg = await c.newPage();
      attachRuntimeListeners(pg, p, vp.name);
      await gotoSettled(pg, url, 45000).catch(() => {});

      if (vp.name === 'mobile') {
        const mob = await pg.evaluate(() => {
          const isVisible = (el) => {
            if (!el) return false;
            const s = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
          };
          const visibleNavLinks = [...document.querySelectorAll('header nav a[href]')].filter(isVisible).length;
          const toggle = document.querySelector('header button[aria-controls], header [data-mobile-menu-toggle]');
          const hasToggle = isVisible(toggle);
          const cta = document.querySelector('main [data-primary-cta], main .btn-primary');
          const ctaRect = cta ? cta.getBoundingClientRect() : null;
          return {
            visibleNavLinks,
            hasToggle,
            ctaAboveFold: ctaRect ? (ctaRect.width > 0 && ctaRect.height > 0 && ctaRect.top < window.innerHeight) : null,
          };
        });
        if (desktopMeta.headerNavLinks >= 2 && mob.visibleNavLinks === 0) {
          if (!mob.hasToggle) {
            add('blocker', 'layout', p, 'Header navigation is hidden on mobile (390px) with no menu toggle button');
          } else {
            const toggleSel = 'header button[aria-controls], header [data-mobile-menu-toggle]';
            await pg.click(toggleSel).catch(() => {});
            await pg.waitForTimeout(150);
            const openedLinks = await pg.evaluate(() =>
              [...document.querySelectorAll('header nav a[href], #mobile-nav a[href]')].filter((el) => {
                const s = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
              }).length,
            );
            if (openedLinks === 0) add('blocker', 'layout', p, 'Mobile menu toggle clicked but no navigation links became visible');
            await pg.click(toggleSel).catch(() => {});
            await pg.waitForTimeout(150);
          }
        }
        if (mob.ctaAboveFold === false) {
          add('warning', 'layout', p, 'Primary CTA is below the fold on mobile (390x844)');
        }
      }

      await scrollThrough(pg);
      const ov = await pg.evaluate(() => {
        const w = window.innerWidth;
        const diff = document.documentElement.scrollWidth - w;
        const culprits = diff > 1 ? [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > w + 1)
          .slice(0, 5).map((el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : '')) : [];
        return { diff, culprits };
      });
      if (ov.diff > 1) add('blocker', 'layout', p, `Horizontal overflow ${ov.diff}px (${vp.name})`, ov.culprits);
      const shot = path.join(SHOTS, `${slug(p)}__${vp.name}.png`);
      await pg.screenshot({ path: shot, fullPage: true });
      record.screenshots[vp.name] = path.relative(OUT, shot);
      await c.close();
    }

    // ===== Reduced motion =====
    const rc = await browser.newContext({ ...VIEWPORTS[0], reducedMotion: 'reduce', ignoreHTTPSErrors: true });
    const rp = await rc.newPage();
    await gotoSettled(rp, url, 45000).catch(() => {});
    await rp.waitForTimeout(300);
    const rm = await rp.evaluate(() => {
      const running = document.getAnimations().filter((a) => {
        if (a.playState !== 'running') return false;
        const t = a.effect?.getComputedTiming?.();
        return t && (t.endTime === Infinity || t.activeDuration > 50);
      }).map((a) => `${a.effect?.target?.tagName?.toLowerCase() || '?'} ${a.animationName || a.transitionProperty || ''}`.trim());
      const hidden = [...document.querySelectorAll('[data-reveal]')].filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99).length;
      return { running, hidden };
    });
    if (rm.running.length) add('blocker', 'motion', p, 'Animations still running with prefers-reduced-motion: reduce', rm.running.slice(0, 10));
    if (rm.hidden) add('blocker', 'motion', p, `${rm.hidden} [data-reveal] element(s) hidden under reduced motion`);
    await rc.close();
  }

  if (crawl && queue.length) add('warning', 'crawl', '*', `Stopped at --max-pages ${MAX_PAGES}; ${queue.length} page(s) not checked`);

  if (!SKIP_COVERAGE && navPaths.size > 0) {
    const visited = new Set(pagesVisited.map((r) => {
      try {
        return new URL(r.path, base).pathname.replace(/\/+$/, '') || '/';
      } catch {
        return r.path;
      }
    }));
    const missing = [...navPaths].filter((x) => !visited.has(x));
    if (missing.length) {
      add(
        crawl ? 'warning' : 'blocker',
        'coverage',
        '*',
        `${missing.length} primary-nav page(s) were not checked`,
        missing.join(', ')
      );
    }
  }

  // ===== Site-level SEO/GEO endpoints =====
  const reqCtx = await browser.newContext({ ignoreHTTPSErrors: true });
  const req = reqCtx.request;
  try {
    for (const ep of ['/robots.txt', '/llms.txt', '/llms-full.txt', '/sitemap-index.xml']) {
      try {
        const r = await req.get(new URL(ep, base).toString(), { timeout: 10000, failOnStatusCode: false });
        if (r.status() !== 200) {
          add('warning', 'geo', ep, `Missing or non-200 ${ep} (HTTP ${r.status()})`);
        } else if (ep === '/sitemap-index.xml') {
          const body = await r.text();
          if (PLACEHOLDER_DOMAIN_RE.test(body)) add('blocker', 'geo', ep, `Placeholder example domain still present in ${ep}`);
          const locs = [...body.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/gi)].map((m) => m[1].trim());
          if (!/<(?:sitemapindex|urlset)\b/i.test(body) || !locs.length) {
            add('warning', 'geo', ep, `${ep} does not look like a valid sitemap XML with <loc> entries`);
          } else {
            const pageLocs = [];
            for (const loc of locs) {
              let parsed; try { parsed = new URL(loc); } catch { continue; }
              const chk = toCheckUrl(parsed);
              if (!chk) continue;
              if (/\.xml$/i.test(parsed.pathname)) {
                const sr = await req.get(chk.toString(), { timeout: 10000, failOnStatusCode: false }).catch(() => null);
                if (!sr || sr.status() !== 200) add('blocker', 'geo', ep, `Child sitemap returned HTTP ${sr?.status() ?? 'err'}`, parsed.pathname);
                else {
                  const sb = await sr.text();
                  pageLocs.push(...[...sb.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/gi)].map((m) => m[1].trim()));
                }
              } else {
                pageLocs.push(loc);
              }
            }
            for (const ploc of [...new Set(pageLocs)].slice(0, 60)) {
              let parsed; try { parsed = new URL(ploc); } catch { continue; }
              const chk = toCheckUrl(parsed);
              if (!chk) continue;
              const pr = await req.get(chk.toString(), { timeout: 10000, failOnStatusCode: false }).catch(() => null);
              if (!pr || pr.status() !== 200) add('blocker', 'geo', ep, `Sitemap <loc> returned HTTP ${pr?.status() ?? 'err'}`, parsed.pathname);
            }
          }
        } else if (ep === '/robots.txt' || ep.startsWith('/llms')) {
          const body = await r.text();
          if (PLACEHOLDER_DOMAIN_RE.test(body)) add('blocker', 'geo', ep, `Placeholder example domain still present in ${ep}`);
          if (ep === '/robots.txt' && /#\s*Replace\b.*primary domain/i.test(body)) {
            add('blocker', 'geo', ep, 'Template instruction comment still present in robots.txt');
          }
          const epPh = [...new Set([...body.matchAll(PLACEHOLDER_RE)].map((m) => m[0]))];
          if (epPh.length) add('blocker', 'geo', ep, `Placeholder text found in ${ep}`, epPh);
          if (ep === '/llms.txt' || ep === '/llms-full.txt') {
            // Every URL advertised to AI engines must actually resolve (mapping production origin → base.origin locally).
            const mdUrls = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
            const bareUrls = ep === '/llms-full.txt' ? [...body.matchAll(/^-\s+(https?:\/\/[^\s—]+)/gm)].map((m) => m[1]) : [];
            const urls = [...new Set([...mdUrls, ...bareUrls])];
            for (const u of urls) {
              let parsed; try { parsed = new URL(u); } catch { add('blocker', 'geo', ep, `Malformed URL in ${ep}: ${u}`); continue; }
              const checkUrl = toCheckUrl(parsed);
              if (!checkUrl) continue;
              try {
                const rr = await req.get(checkUrl.toString(), { timeout: 10000, failOnStatusCode: false });
                if (rr.status() !== 200) add('blocker', 'geo', ep, `${ep} links to a non-200 URL (HTTP ${rr.status()})`, parsed.pathname);
              } catch { add('warning', 'geo', ep, `Could not verify ${ep} URL ${parsed.pathname}`); }
            }
            // Dynamic routes must not be advertised as literal [slug] placeholders (match /[slug], not [MarkdownLabel]).
            if (/\/\[(?:\.\.\.)?[a-z0-9_-]+\]/i.test(body)) add('blocker', 'geo', ep, `${ep} contains an unresolved dynamic route placeholder`);
            // Check per-locale llms.<lang>.txt advertised in /llms.txt for HTTP 200 and untranslated CJK leaks in non-CJK locales.
            if (ep === '/llms.txt') {
              const langFiles = [...new Set([...body.matchAll(/https?:\/\/[^\s)]+\/llms\.([a-z]{2}(?:-[A-Za-z]{2})?)\.txt/g)].map((m) => ({ url: m[0], loc: m[1] })))];
              for (const lf of langFiles) {
                let parsed; try { parsed = new URL(lf.url); } catch { continue; }
                const chk = toCheckUrl(parsed);
                if (!chk) continue;
                try {
                  const lr = await req.get(chk.toString(), { timeout: 10000, failOnStatusCode: false });
                  if (lr.status() !== 200) {
                    add('blocker', 'geo', `/llms.${lf.loc}.txt`, `Advertised locale file returned HTTP ${lr.status()}`);
                  } else if (!/^(zh|ja|ko)/i.test(lf.loc)) {
                    const lb = await lr.text();
                    const cjkCount = (lb.match(/[\u4E00-\u9FFF]/g) || []).length;
                    if (cjkCount > 25) add('warning', 'geo', `/llms.${lf.loc}.txt`, `Non-CJK locale file contains ${cjkCount} CJK characters (missing translations or labelI18n)`);
                  }
                } catch {}
              }
            }
          }
        }
      } catch {
        add('warning', 'geo', ep, `Could not fetch ${ep}`);
      }
    }

    // ===== Image consistency & unused asset hygiene =====
    for (const [imgPath, info] of allImages) {
      if (!imgPath.startsWith('/images/')) continue;
      // Alt text SHOULD differ across locales (zh/en translations). It must not
      // differ between two pages of the same locale.
      const conflicts = [...(info.byLocale || new Map())].filter(([, alts]) => alts.size > 1);
      for (const [locale, alts] of conflicts) {
        add('blocker', 'assets', [...info.pages].join(', '), `Same image ${imgPath} used with ${alts.size} conflicting ${locale} alt texts`, [...alts]);
      }
    }
    if (PUBLIC_DIR) {
      const imgDir = path.join(path.resolve(PUBLIC_DIR), 'images');
      if (fs.existsSync(imgDir)) {
        for (const entry of fs.readdirSync(imgDir, { withFileTypes: true })) {
          if (!entry.isFile()) continue;
          const webPath = `/images/${entry.name}`;
          if (!allImages.has(webPath)) {
            add('warning', 'assets', '*', `Unused image file in public/images/: ${webPath}`);
          }
        }
      }
    }

    // ===== Links =====
    for (const [href, from] of allLinks) {
      const pagesFrom = [...from].slice(0, 3).join(', ');
      if (href.startsWith('#')) continue;
      if (href.startsWith('mailto:')) { if (!/^mailto:[^@\s]+@[^@\s]+\.[^@\s?]+/.test(href)) add('blocker', 'links', pagesFrom, `Malformed mailto: ${href}`); continue; }
      if (href.startsWith('tel:')) { if (!/^tel:\+?[\d\-\s().]{5,}$/.test(decodeURIComponent(href))) add('blocker', 'links', pagesFrom, `Malformed tel: ${href}`); continue; }
      if (href.startsWith('javascript:')) { add('warning', 'links', pagesFrom, `javascript: link ${href}`); continue; }
      let u; try { u = new URL(href, base); } catch { add('blocker', 'links', pagesFrom, `Invalid URL ${href}`); continue; }
      const internal = u.origin === base.origin;
      if (!internal && SKIP_EXTERNAL) continue;
      let status = 0;
      try {
        let r = await req.fetch(u.toString(), { method: internal ? 'GET' : 'HEAD', timeout: 10000, maxRedirects: 5, failOnStatusCode: false });
        status = r.status();
        if (!internal && (status === 405 || status === 403)) { r = await req.get(u.toString(), { timeout: 10000, failOnStatusCode: false }); status = r.status(); }
      } catch (e) { status = -1; }
      if (status >= 400 || status === -1) {
        add(internal ? 'blocker' : 'warning', 'links', pagesFrom, `${internal ? 'Internal' : 'External'} link ${status === -1 ? 'unreachable' : 'HTTP ' + status}: ${href}`);
      }
    }
  } finally {
    await reqCtx.close();
  }
} finally {
  await browser.close();
}

const result = {
  base: BASE,
  generatedAt: new Date().toISOString(),
  factsFile: FACTS ? path.resolve(FACTS) : null,
  pages: pagesVisited,
  issues,
};
fs.writeFileSync(path.join(OUT, 'site.json'), JSON.stringify(result, null, 2));
const b = issues.filter((i) => i.severity === 'blocker').length;
console.log(`\nChecked ${pagesVisited.length} page(s): ${b} blocker(s), ${issues.length - b} warning(s) → ${path.join(OUT, 'site.json')}`);
// Non-zero exit so standalone/CI use cannot report a false green; run_verification.sh
// captures this status and still generates the merged report.
process.exit(b > 0 ? 1 : 0);
