#!/usr/bin/env node
/**
 * check_design_variation.mjs — anti-template gate for B2B site builds.
 *
 * Extracts a structural fingerprint from a candidate page (or a whole built site) and compares it
 * with reference corpora and prior project fingerprints. Fails when the candidate is a reskin of a
 * shipped demo / preset rather than a re-derived design.
 *
 * Usage — style tile:
 *   node check_design_variation.mjs \
 *     --candidate .site-brief/style-tiles/direction-a.html \
 *     --against docs/showcase \
 *     --history .site-brief/../design-history \
 *     --stage tile --out .site-brief/design-review
 *
 * Usage — built site:
 *   node check_design_variation.mjs --url http://localhost:4321 --pages / \
 *     --against docs/showcase --stage site --out .site-brief/design-review
 *
 * Exit codes: 0 = no blockers; 1 = blockers; 2 = usage / read failure.
 *
 * No third-party dependencies. Node >= 20 (global fetch for --url).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(HERE, '..');

const args = process.argv.slice(2);
function arg(name, fallback = undefined) {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = args[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
function argList(name, fallback = []) {
  const raw = arg(name, null);
  if (!raw || raw === true) return fallback;
  return String(raw)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

if (arg('help', false)) {
  console.log(
    'Usage: node check_design_variation.mjs (--candidate <html|dir> | --url <base> [--pages /,/about/]) ' +
      '[--against dir,dir] [--history dir] [--write-history dir] [--genome <file>] [--direction A|B|C] [--stage tile|site] [--out dir] [--json]'
  );
  process.exit(0);
}

const candidateArg = arg('candidate', null);
const url = arg('url', null);
const pages = argList('pages', ['/']);
const stage = String(arg('stage', 'site')).toLowerCase();
const outDir = path.resolve(String(arg('out', '.site-brief/design-review')));
const asJson = Boolean(arg('json', false));
const againstArgs = argList('against', []).map((p) => path.resolve(p));
const historyDir = arg('history', null) ? path.resolve(String(arg('history'))) : null;
const writeHistory = arg('write-history', null) ? path.resolve(String(arg('write-history'))) : null;
const genomeFile = arg('genome', null) ? path.resolve(String(arg('genome'))) : null;
const direction = String(arg('direction', 'A')).toUpperCase();

if (!candidateArg && !url) {
  console.error('Provide --candidate <html> or --url <base>.');
  process.exit(2);
}

const LIMITS = {
  skeletonBlock: 0.9,
  skeletonWarn: 0.82,
  compBlock: 0.99,
  copyBlock: 0.12,
  copyWarn: 0.06,
  classWarn: 0.95,
  minSections: 4,
  minCompositions: 3,
};

const BANNED = [
  '1:1 真实样块',
  '48 小时内顺丰寄出',
  '没有多余线条',
  'Westlake Residence',
  'Westlake Courtyard',
  'Hillside Residence',
  'Long Corridor House',
  'Travertine Apartment',
  'Detail Study 07',
  'Atelier Mûr',
  'ATELIER MÛR',
  'Soraia Architectural Surfaces',
  'Northline Precision',
  'Machined to ±0.005 mm.',
  'Industrial chillers, built for export.',
  'One platform, configured by market.',
  'Interiors made from real material.',
  'One plant, from drawing to delivery.',
  'MX-240 precision valve body',
  'Example Valve Co.',
  'Demo layout',
  'DEMO_COPY',
  'SAMPLE DATA',
];
// Placeholder credits are legitimate in style tiles but not in a delivered site.
const SITE_ONLY_BANNED = ['概念示意 · 实拍待补', '实拍待补', '设计占位'];

function readLocal(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

async function readTarget(target) {
  if (/^https?:\/\//i.test(target)) {
    const res = await fetch(target, { redirect: 'follow' });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${target}`);
    return res.text();
  }
  const html = readLocal(target);
  if (html == null) throw new Error(`Cannot read ${target}`);
  return html;
}

function walkHtml(entry, acc = []) {
  let stat;
  try {
    stat = fs.statSync(entry);
  } catch {
    return acc;
  }
  if (stat.isFile()) {
    if (/\.(html?|astro)$/i.test(entry)) acc.push(entry);
    return acc;
  }
  if (!stat.isDirectory()) return acc;
  for (const name of fs.readdirSync(entry)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    walkHtml(path.join(entry, name), acc);
  }
  return acc;
}

function extractDirectionTemplates(html, label) {
  const out = [];
  const re = /<template\b[^>]*\bid="(tpl-[^"]+)"[^>]*>([\s\S]*?)<\/template>/gi;
  let m;
  while ((m = re.exec(html))) {
    out.push({ page: `${label}#${m[1]}`, html: m[2] });
  }
  return out;
}

function stripNoise(html) {
  return String(html)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|noscript|template)\b[^>]*\/?>/gi, '')
    .replace(/url\(data:[^)]*\)/gi, 'url(DATA)');
}

function parseAttrs(raw) {
  const attrs = {};
  const re = /([:\w-]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(raw))) {
    const key = m[1].toLowerCase();
    attrs[key] = m[3] ?? m[4] ?? m[5] ?? '';
  }
  return attrs;
}

function normaliseClasses(value) {
  if (!value) return [];
  return String(value)
    .split(/\s+/)
    .map((c) => c.trim())
    .filter(Boolean)
    .filter((c) => !/^astro-/.test(c) && !/^data-astro-cid-/.test(c))
    .map((c) => c.replace(/[^\w:./-]/g, ''))
    .filter(Boolean)
    .sort();
}

/** Structural fingerprint: ordered tokens, composition order, class vocabulary, visible copy. */
function fingerprint(html, label = '') {
  const clean = stripNoise(html);
  const bodyMatch = clean.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const body = bodyMatch ? bodyMatch[1] : clean;

  const compositions = [];
  const sectionRe = /<section\b([^>]*)>/gi;
  let sm;
  while ((sm = sectionRe.exec(body))) {
    const attrs = parseAttrs(sm[1]);
    const comp = attrs['data-composition'] || normaliseClasses(attrs.class)[0] || '';
    if (comp) compositions.push(comp);
  }

  const tokens = [];
  const tagRe = /<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>])*?)(\/?)>/g;
  const skip = new Set([
    'script', 'style', 'noscript', 'template', 'svg', 'path', 'g', 'defs', 'use', 'symbol',
    'lineargradient', 'radialgradient', 'stop', 'circle', 'rect', 'line', 'polyline', 'polygon',
    'text', 'tspan', 'clippath', 'mask', 'filter', 'feblend', 'fegaussianblur', 'br', 'meta',
    'link', 'title', 'base',
  ]);
  let tm;
  while ((tm = tagRe.exec(body))) {
    const tag = tm[1].toLowerCase();
    if (skip.has(tag)) continue;
    const attrs = parseAttrs(tm[2]);
    const classes = normaliseClasses(attrs.class);
    const comp = attrs['data-composition'] ? `comp:${attrs['data-composition']}` : '';
    const surface = attrs['data-surface'] ? `surf:${attrs['data-surface']}` : '';
    tokens.push([tag, ...classes, comp, surface].filter(Boolean).join('.'));
  }

  const visible = body
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();

  return {
    label,
    sectionCount: compositions.length,
    compositions,
    tokens,
    classes: new Set(tokens.flatMap((t) => t.split('.').slice(1))),
    visible,
    textShingles: shingles(visible, 10),
    skeletonShingles: shingles(tokens, 4),
  };
}

function shingles(seq, k) {
  const arr = Array.isArray(seq) ? seq : Array.from(seq);
  const out = new Set();
  if (arr.length < k) {
    if (arr.length) out.add(arr.join('\u0001'));
    return out;
  }
  for (let i = 0; i <= arr.length - k; i += 1) out.add(arr.slice(i, i + k).join('\u0001'));
  return out;
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  const small = a.size <= b.size ? a : b;
  const large = a.size <= b.size ? b : a;
  for (const v of small) if (large.has(v)) inter += 1;
  return inter / (a.size + b.size - inter);
}

function lcsRatio(a, b) {
  if (!a.length || !b.length) return 0;
  const n = a.length;
  const m = b.length;
  if (n * m > 400000) {
    // Fall back to a set overlap for very large pages.
    return jaccard(new Set(a), new Set(b));
  }
  const dp = new Array(m + 1).fill(0);
  for (let i = 1; i <= n; i += 1) {
    let prev = 0;
    for (let j = 1; j <= m; j += 1) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[m] / Math.max(n, m);
}

function compare(candidate, ref) {
  const skeletonJaccard = jaccard(candidate.skeletonShingles, ref.skeletonShingles);
  const skeletonLcs = lcsRatio(candidate.tokens, ref.tokens);
  return {
    ref: ref.label,
    // Weighted toward order: component reuse alone (high Jaccard) is acceptable under a design
    // system; a near-identical ordered skeleton (high LCS) is the clone signal.
    skeleton: 0.7 * skeletonLcs + 0.3 * skeletonJaccard,
    skeletonJaccard,
    skeletonLcs,
    compositionLcs: lcsRatio(candidate.compositions, ref.compositions),
    compositionJaccard: jaccard(new Set(candidate.compositions), new Set(ref.compositions)),
    classJaccard: jaccard(candidate.classes, ref.classes),
    copy: jaccard(candidate.textShingles, ref.textShingles),
    refSections: ref.sectionCount,
    refCompositions: ref.compositions,
  };
}

function evaluate(candidate, refs, genomeRhythm = null, enforceMinSections = true) {
  const blockers = [];
  const advisories = [];

  // Internal monotony / completeness.
  if (enforceMinSections && candidate.sectionCount < LIMITS.minSections) {
    blockers.push(`N5 too few sections: ${candidate.sectionCount} (<${LIMITS.minSections}); this is not a designed page`);
  }
  const distinct = new Set(candidate.compositions).size;
  if (candidate.compositions.length && distinct < LIMITS.minCompositions) {
    blockers.push(`N5 composition variety: ${distinct} types (<${LIMITS.minCompositions})`);
  }
  let consecutive = 0;
  for (let i = 1; i < candidate.compositions.length; i += 1) {
    if (candidate.compositions[i] === candidate.compositions[i - 1]) consecutive += 1;
  }
  if (consecutive > 0) blockers.push(`N5 consecutive duplicate composition: ${consecutive} pair(s)`);
  if (!candidate.compositions.length) {
    advisories.push('N6 no data-composition markers found; structural comparison is weaker');
  } else {
    const missing = candidate.sectionCount - candidate.compositions.length;
    if (missing > Math.floor(candidate.sectionCount / 2)) {
      advisories.push(`N6 ${missing}/${candidate.sectionCount} section(s) carry no data-composition`);
    }
  }

  // Genome adherence: the built page must follow the generated rhythm order.
  if (Array.isArray(genomeRhythm) && genomeRhythm.length >= 3 && candidate.compositions.length >= 3) {
    const match = lcsRatio(candidate.compositions, genomeRhythm);
    if (match < 0.5) {
      blockers.push(
        `G1 build deviates from design-genome rhythm: ${(match * 100).toFixed(0)}% overlap ` +
          `(genome: ${genomeRhythm.join(' → ')})`
      );
    } else if (match < 0.75) {
      advisories.push(`G1 build follows ${(match * 100).toFixed(0)}% of the design-genome rhythm (target ≥75%)`);
    }
  }

  // Copy bans.
  const banned = [...BANNED, ...(stage === 'site' ? SITE_ONLY_BANNED : [])];
  const visibleLower = candidate.visible.toLowerCase();
  const hit = banned.filter((phrase) => visibleLower.includes(phrase.toLowerCase()));
  if (hit.length) {
    const msg = `N4 banned demo copy: ${hit.join(' / ')}`;
    if (stage === 'site') blockers.push(msg);
    else advisories.push(msg);
  }

  // Similarity against references.
  const comparisons = refs.map((ref) => compare(candidate, ref));
  for (const r of comparisons) {
    if (r.compositionLcs >= LIMITS.compBlock && candidate.sectionCount >= LIMITS.minSections) {
      blockers.push(
        `N2 identical composition sequence as ${r.ref} (LCS ${(r.compositionLcs * 100).toFixed(0)}%)`
      );
    }
    if (r.skeleton >= LIMITS.skeletonBlock) {
      blockers.push(
        `N1 markup skeleton clone of ${r.ref}: ${(r.skeleton * 100).toFixed(0)}% (limit ${LIMITS.skeletonBlock * 100}%)`
      );
    } else if (r.skeleton >= LIMITS.skeletonWarn) {
      advisories.push(
        `N1 markup skeleton resembles ${r.ref}: ${(r.skeleton * 100).toFixed(0)}% (warn ≥${LIMITS.skeletonWarn * 100}%)`
      );
    }
    if (r.copy >= LIMITS.copyBlock) {
      blockers.push(`N3 copy overlap with ${r.ref}: ${(r.copy * 100).toFixed(0)}% (limit ${LIMITS.copyBlock * 100}%)`);
    } else if (r.copy >= LIMITS.copyWarn) {
      advisories.push(`N3 copy overlap with ${r.ref}: ${(r.copy * 100).toFixed(0)}% (warn ≥${LIMITS.copyWarn * 100}%)`);
    }
    if (r.classJaccard >= LIMITS.classWarn) {
      advisories.push(`class vocabulary mirrors ${r.ref}: ${(r.classJaccard * 100).toFixed(0)}%`);
    }
  }

  const worst = comparisons.reduce(
    (acc, r) => ({
      skeleton: Math.max(acc.skeleton, r.skeleton),
      copy: Math.max(acc.copy, r.copy),
      compositionLcs: Math.max(acc.compositionLcs, r.compositionLcs),
      ref: r.skeleton >= acc.skeleton ? r.ref : acc.ref,
    }),
    { skeleton: 0, copy: 0, compositionLcs: 0, ref: '—' }
  );

  const score = Math.max(0, 100 - blockers.length * 25 - advisories.length * 4);
  return { blockers, advisories, score, comparisons, worst };
}

function markdown(results) {
  const lines = [];
  lines.push('# Design variation review');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push(`Stage: **${stage}**`);
  lines.push('');
  const blockers = results.reduce((n, r) => n + r.blockers.length, 0);
  const advisories = results.reduce((n, r) => n + r.advisories.length, 0);
  const worst = Math.min(...results.map((r) => r.score));
  lines.push(`**Overall score:** ${worst}/100 · **Cloners:** ${blockers} · **Warnings:** ${advisories}`);
  lines.push('');
  lines.push('| Page | Score | Sections | Compositions | Max skeleton | Max copy | Closest source |');
  lines.push('|---|---|---|---|---|---|---|');
  for (const r of results) {
    lines.push(
      `| \`${r.page}\` | ${r.score} | ${r.sectionCount} | ${new Set(r.compositions).size} | ` +
        `${(r.worst.skeleton * 100).toFixed(0)}% | ${(r.worst.copy * 100).toFixed(0)}% | \`${r.worst.ref}\` |`
    );
  }
  for (const r of results) {
    lines.push('');
    lines.push(`## ${r.page}`);
    lines.push('');
    lines.push(`Composition order: \`${r.compositions.join(' → ') || '(none)'}\``);
    if (r.genomeRhythm) lines.push(`Genome rhythm (${r.direction || 'A'}): \`${r.genomeRhythm.join(' → ')}\``);
    lines.push('');
    if (!r.blockers.length && !r.advisories.length) lines.push('No findings.');
    if (r.blockers.length) {
      lines.push('### Blockers');
      r.blockers.forEach((b) => lines.push(`- ${b}`));
    }
    if (r.advisories.length) {
      lines.push('### Warnings');
      r.advisories.forEach((a) => lines.push(`- ${a}`));
    }
    lines.push('');
    lines.push('Closest references:');
    lines.push('');
    lines.push('| Reference | Skeleton | Composition LCS | Copy | Classes |');
    lines.push('|---|---|---|---|---|');
    [...r.comparisons]
      .sort((a, b) => b.skeleton - a.skeleton)
      .slice(0, 8)
      .forEach((c) => {
        lines.push(
          `| \`${c.ref}\` | ${(c.skeleton * 100).toFixed(0)}% | ${(c.compositionLcs * 100).toFixed(0)}% | ` +
            `${(c.copy * 100).toFixed(0)}% | ${(c.classJaccard * 100).toFixed(0)}% |`
        );
      });
  }
  lines.push('');
  lines.push('## How to clear a blocker');
  lines.push('');
  lines.push('- **N1/N2**: re-derive the rhythm from `design-genome.json`; change the hero type, section order, and at least one proof/media device. Do not reskin the same skeleton.');
  lines.push('- **N3/N4**: replace sample sentences with verified `facts.json` copy; delete every demo string.');
  lines.push('- **N5**: add distinct compositions; no two adjacent sections may share one.');
  lines.push('- **N7**: make the three directions differ on ≥3 structural axes; two tiles with the same order are one direction with two palettes.');
  lines.push('- **G1**: rebuild the page in the order recorded in `design-genome.json`; if the genome itself is wrong, update it before coding.');
  lines.push('');
  return lines.join('\n');
}

function loadReferences() {
  const defaults = [path.join(SKILL_ROOT, 'docs/showcase')];
  const roots = againstArgs.length ? againstArgs : defaults.filter((p) => fs.existsSync(p));
  const files = [];
  for (const root of roots) {
    for (const f of walkHtml(root)) files.push(f);
  }
  return [...new Set(files)].map((f) => fingerprint(readLocal(f) || '', f));
}

function loadHistoryFingerprints() {
  if (!historyDir || !fs.existsSync(historyDir)) return [];
  const out = [];
  for (const name of fs.readdirSync(historyDir)) {
    if (!/\.(json|html?)$/i.test(name)) continue;
    const p = path.join(historyDir, name);
    if (/\.html?$/i.test(name)) {
      out.push(fingerprint(readLocal(p) || '', p));
      continue;
    }
    try {
      const data = JSON.parse(readLocal(p) || '{}');
      if (data.fingerprint) {
        out.push({
          label: p,
          sectionCount: data.fingerprint.sectionCount || 0,
          compositions: data.fingerprint.compositions || [],
          tokens: data.fingerprint.tokens || [],
          classes: new Set(data.fingerprint.classes || []),
          visible: data.fingerprint.visible || '',
          textShingles: new Set(data.fingerprint.textShingles || []),
          skeletonShingles: new Set(data.fingerprint.skeletonShingles || []),
        });
      } else if (Array.isArray(data.axes?.rhythm?.value)) {
        // A design-genome.json is enough to compare rhythms even without markup history.
        out.push({
          label: p,
          sectionCount: data.axes.rhythm.value.length,
          compositions: data.axes.rhythm.value,
          tokens: [],
          classes: new Set(),
          visible: '',
          textShingles: new Set(),
          skeletonShingles: new Set(),
        });
      }
    } catch {
      /* ignore malformed history files */
    }
  }
  return out;
}

async function main() {
  const refs = [...loadReferences(), ...loadHistoryFingerprints()];
  if (!refs.length) {
    console.error('No reference pages found. Pass --against <dir> or create docs/showcase.');
    process.exit(2);
  }

  let genomeRhythm = null;
  if (genomeFile) {
    try {
      const genome = JSON.parse(readLocal(genomeFile) || '{}');
      genomeRhythm =
        genome.directions?.[direction]?.axes?.rhythm?.value ||
        genome.axes?.rhythm?.value ||
        genome.directions?.A?.axes?.rhythm?.value ||
        null;
    } catch {
      console.error(`Cannot read genome: ${genomeFile}`);
      process.exit(2);
    }
  }

  const targets = [];
  if (candidateArg) {
    const p = String(candidateArg);
    let isDir = false;
    try {
      isDir = fs.statSync(p).isDirectory();
    } catch {
      isDir = false;
    }
    if (isDir) {
      const files = walkHtml(p);
      const pageFiles = files.length > 1
        ? files.filter((f) => !/(^|\/)(index|compare[^/]*)\.html$/i.test(f))
        : files;
      for (const f of (pageFiles.length ? pageFiles : files)) {
        const html = readLocal(f) || '';
        // Viewer shells (style-tile index pages) are not design candidates.
        if (/<iframe\b/i.test(html)) continue;
        targets.push({ page: f, html });
      }
      if (!targets.length) throw new Error(`No HTML page files found in ${p}`);
    } else {
      const html = await readTarget(p);
      const dirs = extractDirectionTemplates(html, p);
      if (dirs.length >= 2) targets.push(...dirs);
      else targets.push({ page: p, html });
    }
  } else {
    const base = String(url).replace(/\/$/, '');
    for (const p of pages) {
      const target = `${base}${p.startsWith('/') ? p : `/${p}`}`;
      const html = await readTarget(target);
      const dirs = extractDirectionTemplates(html, p);
      if (dirs.length >= 2) targets.push(...dirs);
      else targets.push({ page: p, html });
    }
  }

  const candidateReal = candidateArg ? path.resolve(String(candidateArg)) : null;
  const usableRefs = refs.filter(
    (r) => !candidateReal || path.resolve(String(r.label)) !== candidateReal
  );

  const isHomePath = (p) => p === '/' || /^\/[a-z]{2}(-[a-z]{2})?\/?$/i.test(String(p));
  const results = [];
  const fps = [];
  for (const t of targets) {
    const fp = fingerprint(t.html, t.page);
    fps.push(fp);
    // The genome rhythm is the Home contract. Applying it to every subpage
    // (products, quality, articles) produces false G1 blockers.
    const pageRhythm = !url || targets.length === 1 || isHomePath(t.page) ? genomeRhythm : null;
    // A blog/contact subpage is allowed to have 3 sections; N5 completeness is a Home check.
    const enforceMinSections = !url || targets.length === 1 || isHomePath(t.page);
    const verdict = evaluate(fp, usableRefs, pageRhythm, enforceMinSections);
    results.push({
      page: t.page,
      sectionCount: fp.sectionCount,
      compositions: fp.compositions,
      genomeRhythm: pageRhythm,
      direction,
      ...verdict,
    });
  }

  // Sibling directions must also differ from each other. In URL mode these are
  // pages of one site (home, product, quality, /en/), not A/B/C directions.
  if (!url) for (let i = 0; i < results.length; i += 1) {
    for (let j = i + 1; j < results.length; j += 1) {
      const a = fps[i];
      const b = fps[j];
      if (a.sectionCount < LIMITS.minSections || b.sectionCount < LIMITS.minSections) continue;
      const comp = lcsRatio(a.compositions, b.compositions);
      const skel =
        0.7 * lcsRatio(a.tokens, b.tokens) +
        0.3 * jaccard(a.skeletonShingles, b.skeletonShingles);
      const pair = `${results[i].page} ↔ ${results[j].page}`;
      if (comp >= LIMITS.compBlock) {
        const msg = `N7 sibling directions share a composition sequence (${pair}, LCS ${(comp * 100).toFixed(0)}%)`;
        results[i].blockers.push(msg);
        results[j].blockers.push(msg);
      } else if (skel >= LIMITS.skeletonBlock) {
        const msg = `N7 sibling directions are markup clones (${pair}, skeleton ${(skel * 100).toFixed(0)}%)`;
        results[i].blockers.push(msg);
        results[j].blockers.push(msg);
      }
    }
    results[i].score = Math.max(
      0,
      100 - results[i].blockers.length * 25 - results[i].advisories.length * 4
    );
  }

  fs.mkdirSync(outDir, { recursive: true });
  if (writeHistory) {
    fs.mkdirSync(writeHistory, { recursive: true });
    for (const fp of fps) {
      const base = path.basename(String(fp.label)).replace(/\.(html?|astro)$/i, '').replace(/[^\w.-]+/g, '-');
      const record = {
        label: fp.label,
        savedAt: new Date().toISOString(),
        industry: process.env.SITE_INDUSTRY || undefined,
        fingerprint: {
          sectionCount: fp.sectionCount,
          compositions: fp.compositions,
          tokens: fp.tokens,
          classes: [...fp.classes],
          visible: fp.visible,
          textShingles: [...fp.textShingles],
          skeletonShingles: [...fp.skeletonShingles],
        },
      };
      fs.writeFileSync(path.join(writeHistory, `${base}.json`), JSON.stringify(record));
    }
  }
  const blockers = results.reduce((n, r) => n + r.blockers.length, 0);
  const payload = {
    generatedAt: new Date().toISOString(),
    stage,
    overallScore: Math.min(...results.map((r) => r.score)),
    blockers,
    pages: results,
  };
  fs.writeFileSync(path.join(outDir, 'design-variation.json'), JSON.stringify(payload, null, 2));
  fs.writeFileSync(path.join(outDir, 'design-variation.md'), markdown(results));

  if (asJson) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(`Design variation review → ${path.join(outDir, 'design-variation.md')}`);
    console.log(`Overall: ${payload.overallScore}/100 · cloners: ${blockers}`);
    for (const r of results) {
      console.log(`  ${r.page}: ${new Set(r.compositions).size} compositions · closest ${r.worst.ref}`);
      r.blockers.forEach((b) => console.log(`    BLOCKER ${b}`));
      r.advisories.forEach((a) => console.log(`    WARN ${a}`));
    }
  }

  process.exitCode = blockers > 0 ? 1 : 0;
}

main().catch((error) => {
  console.error(`check_design_variation failed: ${error.message}`);
  process.exitCode = 2;
});
