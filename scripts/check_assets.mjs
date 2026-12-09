#!/usr/bin/env node
// Validate .site-brief/assets.json against public/ images on disk.
// Usage: node check_assets.mjs <assets.json> [--public <publicDir>] [--json]
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const file = argv.find((a) => !a.startsWith('--'));
const pubIdx = argv.indexOf('--public');
const publicDir = pubIdx >= 0 ? path.resolve(argv[pubIdx + 1]) : null;
const asJson = argv.includes('--json');

if (!file) {
  console.error('Usage: node check_assets.mjs <assets.json> [--public <publicDir>] [--json]');
  process.exit(2);
}

const STATUSES = ['verified', 'client_confirmed', 'pending', 'rejected'];
const PUBLISHABLE = new Set(['verified', 'client_confirmed']);

let data;
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (e) {
  console.error(`Cannot read/parse ${file}: ${e.message}`);
  process.exit(1);
}

const errors = [];
const warnings = [];
const assets = Array.isArray(data.assets) ? data.assets : [];
if (!Array.isArray(data.assets)) errors.push('Top-level "assets" must be an array.');

const seen = new Set();
for (const [i, a] of assets.entries()) {
  const where = `assets[${i}]${a?.path ? ` (${a.path})` : ''}`;
  if (!a || typeof a !== 'object') { errors.push(`${where}: not an object`); continue; }
  if (!a.path || !String(a.path).startsWith('/')) errors.push(`${where}: path must start with "/" (e.g. "/images/hero.jpg")`);
  if (seen.has(a.path)) errors.push(`${where}: duplicate path`);
  seen.add(a.path);
  if (!STATUSES.includes(a.status)) errors.push(`${where}: status must be one of ${STATUSES.join(', ')}`);
  if (!a.source) errors.push(`${where}: source is required`);
  if (PUBLISHABLE.has(a.status)) {
    if (!a.alt || !String(a.alt).trim()) errors.push(`${where}: publishable asset requires non-empty alt`);
    if (a.isRealClientAsset && a.consent !== true) {
      errors.push(`${where}: real client asset requires consent: true to publish`);
    }
    if (a.isRealClientAsset === false && !/illustration|diagram|schematic|chart|icon|logo/i.test(String(a.alt))) {
      warnings.push(`${where}: non-client concept visual should note illustration/diagram/schematic in alt`);
    }
  }
  if (publicDir && a.path) {
    const diskPath = path.join(publicDir, a.path.replace(/^\/+/, ''));
    if (PUBLISHABLE.has(a.status) && !fs.existsSync(diskPath)) {
      errors.push(`${where}: file missing on disk at ${diskPath}`);
    } else if (PUBLISHABLE.has(a.status) && fs.existsSync(diskPath) && /\.(jpe?g|png|webp|avif)$/i.test(diskPath)) {
      const kb = Math.round(fs.statSync(diskPath).size / 1024);
      if (kb > 250) {
        warnings.push(`${where}: image is ${kb}KB (> 250KB; optimize to WebP/JPEG ≤ 200KB or use astro:assets <Image>)`);
      }
    }
  }
}

if (publicDir) {
  const imgDir = path.join(publicDir, 'images');
  if (fs.existsSync(imgDir)) {
    for (const entry of fs.readdirSync(imgDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const webPath = `/images/${entry.name}`;
      if (!seen.has(webPath)) {
        warnings.push(`Unregistered file in public/images/: ${webPath} (add to assets.json or remove unused file)`);
      }
    }
  }
}

const summary = { file: path.resolve(file), total: assets.length, errors, warnings };
if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`Assets: ${assets.length} registered`);
  warnings.forEach((w) => console.log('  ⚠ ' + w));
  errors.forEach((e) => console.log('  ✖ ' + e));
}
if (errors.length) process.exit(1);
