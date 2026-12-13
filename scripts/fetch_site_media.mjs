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
    while (i < buf.length && buf[i] === 0xff) i++;
    if (i >= buf.length) break;
    const marker = buf[i];
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i++;
      continue;
    }
    if (i + 2 >= buf.length) break;
    const len = buf.readUInt16BE(i + 1);
    if (len < 2) break;
    if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf)) {
      if (i + 7 >= buf.length) break;
      return { height: buf.readUInt16BE(i + 4), width: buf.readUInt16BE(i + 6) };
    }
    i += 1 + len;
  }
  return null;
}

function readWebpSize(buf) {
  if (buf.length < 30 || buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8 ' && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === 'VP8L' && buf[20] === 0x2f) {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === 'VP8X') {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  return null;
}

function imageDims(buf) {
  return readPngSize(buf) || readJpegSize(buf) || readWebpSize(buf);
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
      let src = (tag.match(/\b(?:data-src|src)=["']([^"']+)["']/i) || [])[1];
      // WordPress/CMS often ships a thumbnail in src and the real file in srcset.
      const srcset = (tag.match(/\bsrcset=["']([^"']+)["']/i) || [])[1];
      if (srcset) {
        const best = srcset
          .split(',')
          .map((part) => part.trim().split(/\s+/))
          .map(([u, w]) => ({ u, w: parseInt(String(w || '').replace(/\D/g, ''), 10) || 0 }))
          .sort((a, b) => b.w - a.w)[0];
        if (best?.u) src = best.u;
      }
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
const usedNames = new Set();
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
    let filename = `${rawName}${ext}`;
    let dup = 2;
    while (usedNames.has(filename)) {
      filename = `${rawName}-${dup++}${ext}`;
    }
    usedNames.add(filename);
    fs.writeFileSync(path.join(OUT_DIR, filename), buf);
    const kb = Math.round(buf.length / 1024);
    const sizeNote = kb > 200 ? ` [⚠ ${kb}KB > 200KB budget — compress to WebP/JPEG before P4 build]` : '';
    assets.push({
      path: `/images/${filename}`,
      status: 'pending',
      isRealClientAsset: true,
      source: imgUrl,
      license: 'client_owned',
      consent: false,
      alt: meta.alt || `Client photography (${rawName.replace(/-/g, ' ')})`,
      notes: `Fetched from ${meta.page}${dims ? ` (${dims.width}x${dims.height})` : ''}, ${kb}KB.${sizeNote} Review visually and set status: "client_confirmed" + consent: true before publishing.`,
    });
    console.log(`  Saved ${filename} (${kb}KB${dims ? `, ${dims.width}x${dims.height}` : ''})${sizeNote}`);
  } catch { /* ignore individual failures */ }
}

// A zero-dependency contact sheet so the agent/client can review candidates before
// promoting them to client_confirmed. Kept in .site-brief, never in the deploy.
const sheetPath = path.resolve(opt('sheet', path.join(path.dirname(ASSETS_OUT), 'legacy-media-contact-sheet.html')));
const rel = path.relative(path.dirname(sheetPath), OUT_DIR).split(path.sep).join('/');
const cards = assets.map((a) => {
  const name = path.basename(a.path);
  return `<figure><img src="${rel}/${name}" alt="${String(a.alt).replace(/"/g, '&quot;')}" loading="lazy"><figcaption><b>${name}</b><span>${a.notes || ''}</span></figcaption></figure>`;
}).join('\n');
const sheet = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Legacy media audit</title>
<style>
body{margin:0;background:#f4f4ef;color:#111;font:14px/1.5 -apple-system,"PingFang SC",sans-serif}
header{padding:24px 28px;border-bottom:1px solid #ccc}
h1{margin:0 0 6px;font-size:24px}p{margin:0;color:#666}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;padding:24px 28px}
figure{margin:0;background:#fff;border:1px solid #ddd;border-radius:8px;overflow:hidden}
img{display:block;width:100%;height:200px;object-fit:cover;background:#eee}
figcaption{padding:10px 12px;display:grid;gap:4px;font-size:12px}
figcaption b{font-size:13px}figcaption span{color:#666}
</style>
<header><h1>Legacy media audit · ${base.origin}</h1><p>${assets.length} candidate(s). Review, crop, then set status: client_confirmed + consent: true in assets.json. This file is an audit artifact — do not deploy it.</p></header>
<div class="grid">${cards}</div></html>`;
fs.mkdirSync(path.dirname(sheetPath), { recursive: true });
fs.writeFileSync(sheetPath, sheet);
console.log(`Contact sheet → ${sheetPath}`);

fs.mkdirSync(path.dirname(ASSETS_OUT), { recursive: true });
fs.writeFileSync(ASSETS_OUT, JSON.stringify({
  meta: { sourceSite: base.origin, updatedAt: new Date().toISOString().slice(0, 10) },
  assets,
}, null, 2) + '\n');
console.log(`\nDone: saved ${assets.length} high-res candidate image(s) → ${OUT_DIR}`);
console.log(`Draft manifest written → ${ASSETS_OUT} (inspect images visually before setting client_confirmed).`);
