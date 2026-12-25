#!/usr/bin/env node
/**
 * check_export_readiness.mjs — business gate for traditional-manufacturer export sites.
 *
 * The aesthetic gate asks "does it look finished?". This gate asks "can an overseas buyer
 * find the product and send an inquiry?". It enforces docs/export-site-contract.md:
 *
 *   E1  Products is in the primary nav (within the first 2 items)          blocker
 *   E2  Every page has a quote path ([data-rfq-cta])                        blocker
 *   E3  Every product category / detail page has a quote path in <main>    blocker
 *   E4  An RFQ form exists (contact page) with real action, POST, multipart blocker
 *   E5  RFQ form has a required country select                              blocker
 *   E6  RFQ form accepts attachments (drawings / spec PDFs)                 blocker
 *   E7  RFQ form records source_page                                        warning
 *   E8  Direct channel on every page (ContactDock: WhatsApp or email)       blocker
 *   E9  Analytics present ⇒ cookie consent present + consent-denied default blocker
 *   E10 No analytics configured                                             warning
 *   E11 RTL locales (ar/he/fa/ur) set <html dir="rtl">                      blocker
 *   E12 Hero states what is made: H1 present and not slogan-only (≥3 words) warning
 *   E13 Catalogue / datasheet path somewhere on the site                    warning
 *   E14 Certifications / quality page reachable from nav or footer          warning
 *   E16 Bundled Worker form carries a Turnstile widget                     blocker
 *   E15 Root is English (lang="en*") unless --allow-non-en-root             blocker
 *
 * Usage:
 *   node check_export_readiness.mjs --url http://localhost:4321 [--pages /,/products/a/b/]
 *     [--out .site-brief/verification] [--max-pages 60] [--contact /contact/]
 *     [--allow-non-en-root] [--start "npm run preview"] [--json]
 *
 * Pages default to sitemap-index.xml (falls back to crawling internal links from /).
 * Writes <out>/export-readiness.json and <out>/export-readiness.md.
 * Exit codes: 0 = no blockers, 1 = blockers, 2 = usage / site unreachable.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const opt = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : def;
};
const flag = (name) => argv.includes(`--${name}`);

if (flag('help') || !opt('url')) {
  console.log(
    'Usage: node check_export_readiness.mjs --url <base> [--pages /,/contact/] [--out dir] ' +
      '[--max-pages 60] [--contact /contact/] [--allow-non-en-root] [--start "npm run preview"] [--json]'
  );
  process.exit(flag('help') ? 0 : 2);
}

const base = new URL(String(opt('url')).replace(/\/?$/, '/'));
const OUT = path.resolve(String(opt('out', '.site-brief/verification')));
const MAX_PAGES = Number(opt('max-pages', 60));
const CONTACT = String(opt('contact', ''));
const START = opt('start');
const ALLOW_NON_EN_ROOT = flag('allow-non-en-root');
const RTL = new Set(['ar', 'he', 'fa', 'ur']);
const ANALYTICS_RE = /googletagmanager\.com|google-analytics\.com|gtag\(|plausible\.io|clarity\.ms|connect\.facebook\.net|hotjar/i;

const issues = [];
const add = (severity, code, page, message, detail) =>
  issues.push({ severity, area: 'export-readiness', code, page, message: `${code} ${message}`, ...(detail !== undefined && { detail }) });

let server;
async function reachable() {
  try {
    const r = await fetch(base, { redirect: 'manual' });
    return r.status < 500;
  } catch {
    return false;
  }
}
async function startServer() {
  if (!START) return;
  server = spawn(START, { shell: true, stdio: 'ignore', detached: true });
  for (let i = 0; i < 60; i++) {
    if (await reachable()) return;
    await new Promise((r) => setTimeout(r, 500));
  }
}
function stopServer() {
  if (server) {
    try {
      process.kill(-server.pid);
    } catch {
      /* already gone */
    }
  }
}

async function sitemapPaths() {
  const out = new Set();
  const read = async (u, depth = 0) => {
    if (depth > 2) return;
    try {
      const r = await fetch(u);
      if (!r.ok) return;
      const xml = await r.text();
      const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
      for (const loc of locs) {
        const parsed = new URL(loc, base);
        if (/\.xml$/i.test(parsed.pathname)) await read(new URL(parsed.pathname, base), depth + 1);
        else out.add(parsed.pathname);
      }
    } catch {
      /* no sitemap */
    }
  };
  await read(new URL('sitemap-index.xml', base));
  if (!out.size) await read(new URL('sitemap.xml', base));
  return [...out];
}

const norm = (p) => {
  const clean = p.split('#')[0].split('?')[0];
  return clean.endsWith('/') || /\.[a-z0-9]+$/i.test(clean) ? clean : `${clean}/`;
};
const isProductDetail = (p) => {
  const parts = p.replace(/^\/+|\/+$/g, '').split('/');
  const i = parts.findIndex((x) => x === 'products' || x === 'product');
  // /products/<category>/ and /products/<category>/<model>/ (or flat /products/<model>/) all
  // need an in-page quote path: category lists carry per-row "Request quote" links.
  return i >= 0 && parts.length - i >= 2;
};
const isContact = (p) => (CONTACT ? norm(p) === norm(CONTACT) : /\/(contact|contact-us|rfq|request-a-quote|inquiry|enquiry)\/?$/i.test(p));

async function main() {
  if (!(await reachable())) await startServer();
  if (!(await reachable())) {
    console.error(`Site not reachable at ${base.href} — run npm run preview or pass --start.`);
    process.exit(2);
  }

  let pages = opt('pages') ? String(opt('pages')).split(',').map((s) => norm(s.trim())).filter(Boolean) : await sitemapPaths();
  const crawl = !pages.length;
  if (crawl) pages = ['/'];
  pages = [...new Set(pages.map(norm))];
  if (!pages.includes('/')) pages.unshift('/');

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const results = [];
  const seen = new Set();
  const queue = [...pages];
  const footerOrNavLinks = new Set();
  let catalogueSeen = false;
  let rfqFormPages = [];

  while (queue.length && results.length < MAX_PAGES) {
    const p = queue.shift();
    if (seen.has(p)) continue;
    seen.add(p);
    const pg = await ctx.newPage();
    const resp = await pg.goto(new URL(p.replace(/^\//, ''), base).href, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => null);
    if (!resp || resp.status() >= 400) {
      add('warning', 'E0', p, `page returned HTTP ${resp?.status() ?? 'error'}; skipped`);
      await pg.close();
      continue;
    }
    await pg.waitForTimeout(250);
    const d = await pg.evaluate(() => {
      const $ = (s, r = document) => r.querySelector(s);
      const $$ = (s, r = document) => [...r.querySelectorAll(s)];
      const html = document.documentElement;
      const nav = $('header [data-primary-nav]') || $('header nav[aria-label*="rimary"]') || $('header nav');
      const navLinks = nav ? $$('a[href]', nav).map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim() })) : [];
      const forms = $$('form[data-rfq-form]').map((f) => ({
        action: f.getAttribute('action') || '',
        method: (f.getAttribute('method') || 'get').toLowerCase(),
        enctype: (f.getAttribute('enctype') || '').toLowerCase(),
        country: !!f.querySelector('select[name="country"]'),
        countryRequired: !!f.querySelector('select[name="country"][required]'),
        file: !!f.querySelector('input[type="file"][name^="attachment"]'),
        source: !!f.querySelector('input[name="source_page"]'),
        turnstileKey: f.querySelector('.cf-turnstile')?.getAttribute('data-sitekey') || '',
      }));
      const scripts = $$('script').map((s) => (s.src || '') + ' ' + (s.textContent || '').slice(0, 4000)).join('\n');
      const h1 = $('h1')?.textContent.replace(/\s+/g, ' ').trim() || '';
      return {
        lang: (html.getAttribute('lang') || '').toLowerCase(),
        dir: (html.getAttribute('dir') || '').toLowerCase(),
        navLinks,
        rfqCtaAll: $$('[data-rfq-cta]').length,
        rfqCtaMain: $$('main [data-rfq-cta]').length,
        forms,
        dock: !!$('[data-contact-dock]'),
        dockChannel: !!$('[data-contact-dock] a[href^="https://wa.me/"], [data-contact-dock] a[href^="mailto:"], [data-contact-dock] a[href^="tel:"]'),
        consent: !!$('[data-cookie-consent]'),
        analyticsMarker: !!$('[data-analytics]'),
        scripts,
        consentDefaultDenied: /consent['"]?\s*,\s*['"]default['"][\s\S]{0,400}denied/.test(scripts),
        h1,
        catalogue: !!$('[data-catalog-download], a[href$=".pdf"]'),
        footerNavHrefs: $$('header a[href], footer a[href]').map((a) => a.getAttribute('href')),
        internal: $$('a[href]').map((a) => a.getAttribute('href')),
      };
    });
    await pg.close();

    const r = { page: p, lang: d.lang, rfqCta: d.rfqCtaAll, forms: d.forms.length, dock: d.dockChannel, analytics: false };
    results.push(r);
    d.footerNavHrefs.forEach((h) => h && footerOrNavLinks.add(h));
    if (d.catalogue) catalogueSeen = true;

    // E1 products in nav
    const navIdx = d.navLinks.findIndex((l) => /^(\/[a-z]{2}(-[a-z]{2})?)?\/products?(\/|$)/i.test(l.href || '') || /^products?$/i.test(l.text));
    if (!d.navLinks.length) add('blocker', 'E1', p, 'no primary navigation found in <header>');
    else if (navIdx < 0) add('blocker', 'E1', p, 'primary nav has no Products link', d.navLinks.map((l) => l.text).join(' · '));
    else if (navIdx > 1) add('warning', 'E1', p, `Products is nav item #${navIdx + 1}; buyers expect it first`, d.navLinks.map((l) => l.text).join(' · '));

    // E2 / E3 quote path
    if (!d.rfqCtaAll) add('blocker', 'E2', p, 'no [data-rfq-cta] quote path on page');
    if (isProductDetail(p) && !d.rfqCtaMain && !d.forms.length) add('blocker', 'E3', p, 'product detail page has no quote CTA or RFQ form inside <main>');

    // E4–E7 form
    for (const f of d.forms) {
      rfqFormPages.push(p);
      if (!f.action || f.action === '#' || f.method !== 'post') add('blocker', 'E4', p, `RFQ form must POST to a real endpoint (action="${f.action}", method="${f.method}")`);
      if (!f.enctype.includes('multipart')) add('blocker', 'E4', p, 'RFQ form must use enctype="multipart/form-data" for attachments');
      if (!f.country) add('blocker', 'E5', p, 'RFQ form has no country <select name="country">');
      else if (!f.countryRequired) add('warning', 'E5', p, 'RFQ country select is not required');
      if (!f.file) add('blocker', 'E6', p, 'RFQ form has no attachments file input (drawings / spec sheets)');
      if (!f.source) add('warning', 'E7', p, 'RFQ form does not record source_page');
      // The bundled Worker rejects every submission without a Turnstile token.
      if (/^\/api\/rfq\/?$/.test(f.action)) {
        if (!f.turnstileKey) add('blocker', 'E16', p, 'form posts to the bundled Worker but has no Turnstile widget; every inquiry would be rejected (src/data/site.json → rfq.turnstileSiteKey)');
        else if (/^[123]x0{10,}/.test(f.turnstileKey)) add('warning', 'E16', p, 'Turnstile test site key in use; replace it before production deploy');
      }
    }

    // E8 direct channel
    if (!d.dockChannel) add('blocker', 'E8', p, 'no direct contact channel ([data-contact-dock] with WhatsApp / mailto / tel)');

    // E9 / E10 analytics & consent
    const hasAnalytics = d.analyticsMarker || ANALYTICS_RE.test(d.scripts);
    r.analytics = hasAnalytics;
    if (hasAnalytics && !d.consent) add('blocker', 'E9', p, 'analytics/tag script present without [data-cookie-consent] banner');
    if (hasAnalytics && /gtag|googletagmanager/i.test(d.scripts) && !d.consentDefaultDenied) add('blocker', 'E9', p, "Google tag loads without Consent Mode default 'denied'");

    // E11 RTL
    const primary = d.lang.split('-')[0];
    if (RTL.has(primary) && d.dir !== 'rtl') add('blocker', 'E11', p, `lang="${d.lang}" requires <html dir="rtl">`);

    // E12 hero H1
    if (!d.h1) add('warning', 'E12', p, 'page has no <h1>');
    else if (p === '/' && d.h1.split(/\s+/).length < 3 && !/[\u4e00-\u9fff]/.test(d.h1)) add('warning', 'E12', p, `home H1 "${d.h1}" is slogan-short; state what you make and where`);

    // E15 English root
    if (p === '/' && !ALLOW_NON_EN_ROOT && d.lang && !d.lang.startsWith('en')) add('blocker', 'E15', p, `root page lang="${d.lang}"; export sites ship English at / by default`);

    if (crawl) {
      for (const h of d.internal) {
        try {
          const u = new URL(h, new URL(p.replace(/^\//, ''), base));
          if (u.origin !== base.origin || /\.(pdf|xml|txt|jpg|jpeg|png|webp|svg|zip)$/i.test(u.pathname)) continue;
          const np = norm(u.pathname);
          if (!seen.has(np) && !queue.includes(np)) queue.push(np);
        } catch {
          /* ignore */
        }
      }
    }
  }
  await browser.close();

  if (!results.length) {
    console.error(`No page could be checked at ${base.href} (every request failed).`);
    stopServer();
    process.exit(2);
  }

  // Site-level rules
  if (!rfqFormPages.length) add('blocker', 'E4', '*', 'no RFQ form ([data-rfq-form]) found on any checked page');
  const contactPages = results.filter((r) => isContact(r.page));
  if (contactPages.length && !contactPages.some((r) => r.forms)) add('blocker', 'E4', contactPages[0].page, 'contact page has no RFQ form');
  if (!results.some((r) => r.analytics)) add('warning', 'E10', '*', 'no analytics configured (src/data/site.json → analytics); inquiries cannot be attributed');
  if (!catalogueSeen) add('warning', 'E13', '*', 'no catalogue / datasheet download ([data-catalog-download] or .pdf link)');
  if (![...footerOrNavLinks].some((h) => /quality|certific|compliance/i.test(h || ''))) add('warning', 'E14', '*', 'no Quality / Certifications page linked from header or footer');
  if (queue.length) add('warning', 'E0', '*', `stopped at --max-pages ${MAX_PAGES}; ${queue.length} page(s) unchecked`);

  const blockers = issues.filter((i) => i.severity === 'blocker');
  const warnings = issues.filter((i) => i.severity === 'warning');
  fs.mkdirSync(OUT, { recursive: true });
  const report = { base: base.href, generatedAt: new Date().toISOString(), pages: results, issues, summary: { blockers: blockers.length, warnings: warnings.length } };
  fs.writeFileSync(path.join(OUT, 'export-readiness.json'), JSON.stringify(report, null, 2));

  let md = `# Export readiness (buyer path)\n\n- Base: ${base.href}\n- Pages checked: ${results.length}\n`;
  md += `- **Result: ${blockers.length ? `❌ ${blockers.length} blocker(s)` : '✅ PASS'}**, ${warnings.length} warning(s)\n\n`;
  md += `| Page | lang | Quote CTAs | RFQ form | Direct channel | Analytics |\n|---|---|---|---|---|---|\n`;
  for (const r of results) md += `| ${r.page} | ${r.lang || '—'} | ${r.rfqCta} | ${r.forms ? '✓' : '—'} | ${r.dock ? '✓' : '✗'} | ${r.analytics ? '✓' : '—'} |\n`;
  const list = (title, xs) => `\n## ${title} (${xs.length})\n\n` + (xs.length ? xs.map((x) => `- **${x.page}** · ${x.message}${x.detail ? ` — \`${String(x.detail).slice(0, 200)}\`` : ''}`).join('\n') : 'None.') + '\n';
  md += list('Blockers', blockers) + list('Warnings', warnings);
  fs.writeFileSync(path.join(OUT, 'export-readiness.md'), md);

  if (flag('json')) console.log(JSON.stringify(report, null, 2));
  else console.log(`Export readiness: ${path.join(OUT, 'export-readiness.md')} — ${blockers.length} blocker(s), ${warnings.length} warning(s)`);
  stopServer();
  process.exit(blockers.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  stopServer();
  process.exit(2);
});
