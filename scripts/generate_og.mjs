#!/usr/bin/env node
// Generate a brand-consistent 1200x630 Open Graph PNG (public/og-image.png) from facts.json + tokens.css.
// Usage:
//   node generate_og.mjs [--facts .site-brief/facts.json] [--tokens .site-brief/tokens.css]
//                        [--out public/og-image.png] [--lang zh-CN]
//                        [--title "..."] [--subtitle "..."] [--domain "..."]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const opt = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : def;
};

const factsPath = opt('facts', '.site-brief/facts.json');
const tokensPath = opt('tokens', '.site-brief/tokens.css');
const outPath = path.resolve(opt('out', 'public/og-image.png'));
const lang = opt('lang', 'zh-CN');

let factsData = null;
if (factsPath && fs.existsSync(factsPath)) {
  try { factsData = JSON.parse(fs.readFileSync(factsPath, 'utf8')); } catch {}
}

const resolveLocalized = (val) => {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    const short = lang.split('-')[0];
    return val[lang] || val[short] || Object.values(val)[0] || '';
  }
  return '';
};
const displayOf = (f) => resolveLocalized(f?.display);
const badgeOf = (f) => {
  const explicit = resolveLocalized(f?.badge);
  if (explicit) return explicit;
  const disp = displayOf(f);
  if (disp && disp.length <= 24) return disp;
  return resolveLocalized(f?.labelI18n) || f?.label || disp;
};
const SUB_FACT_RE = /\.(issuer|number|scope|code|date|note|notes)$/;
const findFact = (id) => (factsData?.facts || []).find((f) => f.id === id && ['verified', 'client_confirmed'].includes(f.status));
const findCerts = () => (factsData?.facts || [])
  .filter((f) => f.id?.startsWith('proof.cert.') && !SUB_FACT_RE.test(f.id) && ['verified', 'client_confirmed'].includes(f.status))
  .map(badgeOf)
  .filter(Boolean)
  .slice(0, 4);

const title = opt('title', displayOf(findFact('identity.brand_name')) || displayOf(findFact('identity.legal_name')) || factsData?.meta?.project || 'B2B Company');
const subtitle = opt('subtitle', displayOf(findFact('company.positioning')) || displayOf(findFact('company.mission')) || '');
const domain = opt('domain', factsData?.meta?.primaryDomain || '');
const certs = findCerts();

// Read frozen color tokens when available so the OG card matches the Gate 3 direction.
const tokens = {
  bg: '#0f1318',
  bgAlt: '#171d26',
  ink: '#f2f4f7',
  muted: '#a7b0bd',
  line: '#28313e',
  brand: '#7fb2e5',
  accent: '#c2410c',
};
if (tokensPath && fs.existsSync(tokensPath)) {
  const css = fs.readFileSync(tokensPath, 'utf8');
  const pick = (name) => css.match(new RegExp(`--color-${name}\\s*:\\s*([^;]+);`))?.[1]?.trim();
  tokens.bg = pick('surface-dark') || tokens.bg;
  tokens.bgAlt = pick('surface-dark-alt') || tokens.bgAlt;
  tokens.ink = pick('ink-on-dark') || tokens.ink;
  tokens.muted = pick('ink-on-dark-muted') || tokens.muted;
  tokens.line = pick('line-dark') || tokens.line;
  tokens.brand = pick('brand-on-dark') || pick('brand') || tokens.brand;
  tokens.accent = pick('accent') || tokens.accent;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const html = `<!doctype html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background: ${tokens.bg}; color: ${tokens.ink};
    font-family: "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 64px 72px; position: relative;
    background-image:
      radial-gradient(60% 60% at 88% 12%, color-mix(in srgb, ${tokens.brand} 16%, transparent), transparent 72%),
      linear-gradient(to right, color-mix(in srgb, ${tokens.ink} 4%, transparent) 1px, transparent 1px),
      linear-gradient(to bottom, color-mix(in srgb, ${tokens.ink} 4%, transparent) 1px, transparent 1px);
    background-size: 100% 100%, 40px 40px, 40px 40px;
  }
  .top { display: flex; align-items: center; justify-content: space-between; }
  .eyebrow {
    display: inline-flex; align-items: center; gap: 10px;
    font-size: 18px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
    color: ${tokens.brand};
  }
  .dot { width: 10px; height: 10px; border-radius: 999px; background: ${tokens.accent}; }
  .domain { font-family: ui-monospace, monospace; font-size: 18px; color: ${tokens.muted}; }
  .main { max-width: 960px; }
  h1 {
    font-size: 62px; font-weight: 700; line-height: 1.15; letter-spacing: -0.025em;
    color: ${tokens.ink}; margin-bottom: 24px;
  }
  p {
    font-size: 26px; line-height: 1.5; color: ${tokens.muted};
    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  }
  .footer {
    display: flex; align-items: center; justify-content: space-between;
    border-top: 1px solid ${tokens.line}; padding-top: 24px;
  }
  .certs { display: flex; gap: 12px; flex-wrap: wrap; }
  .pill {
    padding: 8px 14px; border-radius: 6px; font-family: ui-monospace, monospace; font-size: 16px;
    background: ${tokens.bgAlt}; border: 1px solid ${tokens.line}; color: ${tokens.muted};
  }
  .bar { width: 72px; height: 6px; border-radius: 999px; background: ${tokens.accent}; }
</style>
</head>
<body>
  <div class="top">
    <div class="eyebrow"><span class="dot"></span>${esc(lang.toLowerCase().startsWith('zh') ? '官方站点' : 'OFFICIAL SITE')}</div>
    ${domain ? `<div class="domain">https://${esc(domain)}</div>` : ''}
  </div>
  <div class="main">
    <h1>${esc(title)}</h1>
    ${subtitle ? `<p>${esc(subtitle)}</p>` : ''}
  </div>
  <div class="footer">
    <div class="certs">
      ${certs.map((c) => `<span class="pill">${esc(c)}</span>`).join('')}
    </div>
    <div class="bar"></div>
  </div>
</body>
</html>`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: outPath, type: 'png' });
  console.log(`Generated OG image (1200x630) → ${outPath}`);
} finally {
  await browser.close();
}
