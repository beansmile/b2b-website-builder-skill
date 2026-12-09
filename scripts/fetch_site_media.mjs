#!/usr/bin/env node
// Fetch and filter high-resolution client photography from an existing website for P1/P4 rebuilds.
// Automatically skips logos, icons, tiny thumbnails, and banner-ratio graphics, then drafts .site-brief/assets.json.
// Usage:
//   node fetch_site_media.mjs --url https://www.client.com [--pages /,/products/,/projects/]
//                             [--out public/images] [--assets .site-brief/assets.json]
//                             [--min-width 800] [--min-bytes 25000] [--max 24]
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const opt = (name, def) => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : def; };
const BASE = opt('url');
if (!BASE) {
  console.error('Usage: node fetch_site_media.mjs --url https://client.com [--pages /,/products/] [--out public/images] [--assets .site-brief/assets.json]');
  process.exit(2);
}

const OUT_DIR = path.resolve(opt('out', 'public/images'));
const ASSETS_OUT = path.resolve(opt('assets', '.site-brief/assets.json'));
const MIN_WIDTH = +opt('min-width', 800);
const MIN_BYTES = +opt('min-bytes', 25000);
const MAX_IMAGES = +opt('max', 24);
const PAGES = opt('pages', '/').split(',').map((s) => s.trim()).filter(Boolean);

const SKIP_RE = /(logo|icon|favicon|avatar|flag|sprite|badge|qr|wechat|whatsapp|placeholder|spinner|loader|-\d{2,3}x\d{2,3}\.)/i;

function readPngSize(buf) {
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function readJpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    const len = buf.readUInt16BE(i + 2);
    if (len < 2) break;
    i += 2 + len;
  }
  return null;
}

function imageDims(buf) {
  return readPngSize(buf) || readJpegSize(buf);
}

const base = new URL(BASE);
const found = new Map(); // url -> { alt, page }

for (const p of PAGES) {
  const pageUrl = new URL(p, base).toString();
  console.log(`Scanning ${pageUrl} ...`);
  try {
    const res = await fetch(pageUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (SiteMediaAudit/1.0)' } });
    if (!res.ok) { console.warn(`  Skipped (${res.status}): ${pageUrl}`); continue; }
    const html = await res.text();
    for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
      const tag = m[0];
      const src = (tag.match(/\b(?:data-src|src)=["']([^"']+)["']/i) || [])[1];
      const alt = ((tag.match(/\balt=["']([^"']*)["']/i) || [])[1] || '').trim();
      if (!src || src.startsWith('data:')) continue;
      let u;
      try { u = new URL(src, pageUrl); } catch { continue; }
      if (!/\.(jpe?g|png|webp)$/i.test(u.pathname)) continue;
      if (SKIP_RE.test(u.pathname)) continue;
      if (!found.has(u.toString())) found.set(u.toString(), { alt, page: p });
    }
  } catch (e) {
    console.warn(`  Error fetching ${pageUrl}: ${e.message}`);
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const assets = [];
let idx = 0;

for (const [imgUrl, meta] of found) {
  if (assets.length >= MAX_IMAGES) break;
  try {
    const r = await fetch(imgUrl, { headers: { 'User-Agent': 'Mozilla/5.0 (SiteMediaAudit/1.0)' } });
    if (!r.ok) continue;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < MIN_BYTES) continue;
    const dims = imageDims(buf);
    if (dims) {
      const ratio = dims.width / Math.max(1, dims.height);
      if (dims.width < MIN_WIDTH || ratio > 3.2 || ratio < 0.35) {
        console.log(`  Skip low-res/banner (${dims.width}x${dims.height}): ${imgUrl}`);
        continue;
      }
    }
    const ext = path.extname(new URL(imgUrl).pathname).toLowerCase() || '.jpg';
    const rawName = path.basename(new URL(imgUrl).pathname, ext).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || `media-${++idx}`;
    const filename = `${rawName}${ext}`;
    fs.writeFileSync(path.join(OUT_DIR, filename), buf);
    assets.push({
      path: `/images/${filename}`,
      status: 'pending',
      isRealClientAsset: true,
      source: imgUrl,
      license: 'client_owned',
      consent: false,
      alt: meta.alt || `Client photography (${rawName.replace(/-/g, ' ')})`,
      notes: `Fetched from ${meta.page}${dims ? ` (${dims.width}x${dims.height})` : ''}. Review visually and set status: "client_confirmed" + consent: true before publishing.`,
    });
    console.log(`  Saved ${filename} (${Math.round(buf.length / 1024)}KB${dims ? `, ${dims.width}x${dims.height}` : ''})`);
  } catch { /* ignore individual failures */ }
}

fs.mkdirSync(path.dirname(ASSETS_OUT), { recursive: true });
fs.writeFileSync(ASSETS_OUT, JSON.stringify({
  meta: { sourceSite: base.origin, updatedAt: new Date().toISOString().slice(0, 10) },
  assets,
}, null, 2) + '\n');
console.log(`\nDone: saved ${assets.length} high-res candidate image(s) → ${OUT_DIR}`);
console.log(`Draft manifest written → ${ASSETS_OUT} (inspect images visually before setting client_confirmed).`);
