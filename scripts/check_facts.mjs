#!/usr/bin/env node
// Validate .site-brief/facts.json and optionally export publishable facts for the site.
// Usage: node check_facts.mjs <facts.json> [--export <out.json>] [--json]
// Exit 1 on schema errors (export is refused). Pending/conflict facts are reported, not errors.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const exportIdx = args.indexOf('--export');
const exportPath = exportIdx >= 0 ? args[exportIdx + 1] : null;
const asJson = args.includes('--json');
if (!file) {
  console.error('Usage: node check_facts.mjs <facts.json> [--export <out.json>] [--json]');
  process.exit(2);
}

const STATUSES = ['verified', 'client_confirmed', 'pending', 'conflict', 'rejected'];
const PUBLISHABLE = new Set(['verified', 'client_confirmed']);
const SOURCE_TYPES = ['registry', 'client', 'official_site', 'press', 'third_party'];
const INDEPENDENT = new Set(['registry', 'press', 'third_party']);
const HIGH_RISK = new Set(['metrics', 'clients', 'certifications', 'awards', 'partners', 'testimonials']);
/** Categories a registry record alone cannot substantiate: they describe relationships/claims, not legal facts. */
const REGISTRY_ONLY_INVALID = new Set(['clients', 'testimonials', 'awards', 'partners']);
const PERMISSION_REQUIRED = new Set(['clients', 'testimonials', 'partners', 'team']);
const ID_RE = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/;
const STALE_MONTHS = 24;

let data;
try {
  data = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (e) {
  console.error(`Cannot read/parse ${file}: ${e.message}`);
  process.exit(1);
}

const errors = [];
const warnings = [];
const facts = Array.isArray(data.facts) ? data.facts : [];
if (!Array.isArray(data.facts)) errors.push('Top-level "facts" must be an array.');
if (!data.meta?.primaryDomain) warnings.push('meta.primaryDomain is missing (identity not locked).');
else {
  const domain = String(data.meta.primaryDomain).replace(/^https?:\/\//i, '').split('/')[0].replace(/\/$/, '');
  if (/example\.(com|org|net)$|\.example$/i.test(domain)) {
    warnings.push('meta.primaryDomain still uses a placeholder example domain — replace it before publishing.');
  }
}

const seen = new Set();
const now = new Date();
const factsDir = path.dirname(path.resolve(file));
const numsIn = (s) => (String(s ?? '').match(/\d+(?:[.,]\d+)*/g) || []).map((n) => n.replace(/,/g, '')).sort().join(',');

function isExpired(validUntil) {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(validUntil);
  if (!m) return false;
  const [, ys, ms, ds] = m;
  const y = +ys;
  // Valid through the end of the specified year, month, or day.
  const endExclusive = ds ? new Date(y, +ms - 1, +ds + 1) : ms ? new Date(y, +ms, 1) : new Date(y + 1, 0, 1);
  return endExclusive <= now;
}

for (const [i, f] of facts.entries()) {
  const where = `facts[${i}]${f?.id ? ` (${f.id})` : ''}`;
  if (!f || typeof f !== 'object') { errors.push(`${where}: not an object`); continue; }
  if (!f.id || !ID_RE.test(f.id)) errors.push(`${where}: id must be dotted lowercase, e.g. "proof.metric.clients"`);
  if (seen.has(f.id)) errors.push(`${where}: duplicate id`);
  seen.add(f.id);
  if (!f.category) errors.push(`${where}: category is required`);
  if (!STATUSES.includes(f.status)) errors.push(`${where}: status must be one of ${STATUSES.join(', ')}`);
  if (f.value === undefined || f.value === null || f.value === '') {
    if (PUBLISHABLE.has(f.status)) errors.push(`${where}: publishable fact needs a value`);
  }
  const hasDisplayString = typeof f.display === 'string' && f.display.trim().length > 0;
  const hasDisplayMap = f.display && typeof f.display === 'object' && !Array.isArray(f.display)
    && Object.keys(f.display).length > 0
    && Object.values(f.display).every((v) => typeof v === 'string' && v.trim().length > 0);
  if (PUBLISHABLE.has(f.status) && !hasDisplayString && !hasDisplayMap) {
    errors.push(`${where}: publishable fact needs a non-empty "display" string or locale map`);
  }
  if (hasDisplayMap) {
    const entries = Object.entries(f.display);
    if (entries.length > 1) {
      const baseNums = numsIn(entries[0][1]);
      for (const [loc, text] of entries.slice(1)) {
        if (numsIn(text) !== baseNums) {
          warnings.push(`${where}: numbers in display["${loc}"] differ from display["${entries[0][0]}"]`);
        }
      }
    }
  }

  const sources = Array.isArray(f.sources) ? f.sources : [];
  if (sources.length === 0) errors.push(`${where}: at least one source is required`);
  for (const [j, s] of sources.entries()) {
    if (!SOURCE_TYPES.includes(s?.type)) errors.push(`${where}.sources[${j}]: type must be one of ${SOURCE_TYPES.join(', ')}`);
    if (!s?.ref) errors.push(`${where}.sources[${j}]: ref is required (URL, document + page, or email)`);
    if (s?.ref && /^https?:/.test(s.ref) && !s.accessedAt) warnings.push(`${where}.sources[${j}]: URL source without accessedAt`);
    if (s?.evidence && typeof s.evidence === 'string' && !/^https?:/.test(s.evidence)) {
      const evPath = path.resolve(factsDir, s.evidence);
      if (!fs.existsSync(evPath)) warnings.push(`${where}.sources[${j}]: evidence file not found at ${s.evidence}`);
    }
  }
  const types = new Set(sources.map((s) => s?.type));

  if (f.id.startsWith('identity.profile.')) {
    if (!types.has('client')) {
      warnings.push(`${where}: official-profile URL should carry a client source confirming the account is owned by the company`);
    }
    if (typeof f.value === 'string' && /example\.(com|org|net)(?:\/|$)|\.example(?:\/|$)/i.test(f.value)) {
      warnings.push(`${where}: profile URL still points at a placeholder domain`);
    }
  }

  if (f.status === 'verified') {
    const ok = types.has('registry') || ([...types].some((t) => INDEPENDENT.has(t)) && types.size >= 2);
    if (!ok) errors.push(`${where}: "verified" requires a registry source, or client/official + an independent (registry/press/third_party) source`);
    if (REGISTRY_ONLY_INVALID.has(f.category) && types.size === 1 && types.has('registry')) {
      errors.push(`${where}: "${f.category}" cannot be verified by a registry record alone — add client/third-party proof`);
    }
  }
  if (f.status === 'client_confirmed') {
    if (!types.has('client')) errors.push(`${where}: "client_confirmed" requires a client source recording the confirmation`);
    if (HIGH_RISK.has(f.category) && !sources.some((s) => s?.evidence)) {
      errors.push(`${where}: high-risk category "${f.category}" cannot be client_confirmed without sources[].evidence (attached proof)`);
    }
  }
  if (PUBLISHABLE.has(f.status) && PERMISSION_REQUIRED.has(f.category) && f.permission !== true) {
    errors.push(`${where}: category "${f.category}" needs "permission": true to be published`);
  }
  if (f.category === 'metrics' && PUBLISHABLE.has(f.status) && !f.asOf) {
    warnings.push(`${where}: metric without asOf date`);
  }
  if (f.asOf && /^\d{4}(-\d{2})?$/.test(f.asOf)) {
    const [y, m = '01'] = f.asOf.split('-');
    const months = (now.getFullYear() - +y) * 12 + (now.getMonth() + 1 - +m);
    if (months > STALE_MONTHS) warnings.push(`${where}: asOf ${f.asOf} is older than ${STALE_MONTHS} months — ask for an update`);
  }
  if (f.validUntil && isExpired(f.validUntil) && PUBLISHABLE.has(f.status)) {
    errors.push(`${where}: validUntil ${f.validUntil} has passed — certificate/award expired`);
  }
  if (f.id === 'proof.cert.issuer') {
    warnings.push(`${where}: bind certificate issuers per certificate id (e.g. proof.cert.iso9001.issuer) rather than a shared proof.cert.issuer`);
  }
}

const by = Object.fromEntries(STATUSES.map((s) => [s, facts.filter((f) => f.status === s)]));
const publishable = facts.filter((f) => PUBLISHABLE.has(f.status));
const summary = {
  file: path.resolve(file),
  counts: Object.fromEntries(STATUSES.map((s) => [s, by[s].length])),
  publishable: publishable.length,
  errors,
  warnings,
  open: [...by.conflict, ...by.pending].map((f) => ({ id: f.id, status: f.status, highRisk: HIGH_RISK.has(f.category), notes: f.notes || '' })),
};

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`Facts: ${facts.length} total, ${publishable.length} publishable`);
  console.log('  ' + STATUSES.map((s) => `${s}=${summary.counts[s]}`).join('  '));
  if (summary.open.length) {
    console.log('\nOpen items (not rendered on site):');
    for (const o of summary.open) console.log(`  [${o.status}${o.highRisk ? ', high-risk' : ''}] ${o.id}${o.notes ? ' — ' + o.notes : ''}`);
  }
  if (warnings.length) { console.log('\nWarnings:'); warnings.forEach((w) => console.log('  ⚠ ' + w)); }
  if (errors.length) { console.log('\nErrors:'); errors.forEach((e) => console.log('  ✖ ' + e)); }
}

if (errors.length) {
  if (exportPath) console.error('\nExport refused: fix errors first.');
  process.exit(1);
}

if (exportPath) {
  const out = {
    meta: { ...data.meta, exportedAt: new Date().toISOString() },
    facts: publishable.map(({ id, category, label, labelI18n, badge, value, display, status, asOf, validUntil }) =>
      ({ id, category, label, ...(labelI18n && { labelI18n }), ...(badge && { badge }), value, display, status, ...(asOf && { asOf }), ...(validUntil && { validUntil }) })),
  };
  fs.mkdirSync(path.dirname(path.resolve(exportPath)), { recursive: true });
  fs.writeFileSync(exportPath, JSON.stringify(out, null, 2) + '\n');
  if (!asJson) console.log(`\nExported ${out.facts.length} publishable facts → ${exportPath}`);
}
