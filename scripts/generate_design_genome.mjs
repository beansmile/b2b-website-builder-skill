#!/usr/bin/env node
/**
 * generate_design_genome.mjs — seeded design-variation engine.
 *
 * Guarantees that two projects (even in the same industry) do not receive the same design genome:
 * it rotates presets, heroes, rhythms, grids, type pairings, surface sequences, proof devices,
 * media treatments, navigation, footer models and signature details from constrained pools.
 *
 * Usage:
 *   node generate_design_genome.mjs \
 *     --domain acme-joinery.com --industry furniture --goal lead-gen \
 *     --history .site-brief/../design-history \
 *     --out .site-brief/design-genome.json
 *
 *   # force the anchor preset
 *   --preset editorial-atelier
 *
 * Exit codes: 0 = genome written and valid; 2 = usage/config error.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(HERE, '..');
const GENOME_DIR = path.join(SKILL_ROOT, 'templates', 'genomes');

const args = process.argv.slice(2);
function arg(name, fallback = undefined) {
  const i = args.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = args[i + 1];
  return v && !v.startsWith('--') ? v : true;
}
if (arg('help', false)) {
  console.log(
    'Usage: node generate_design_genome.mjs --domain <domain> --industry <industry> [--goal lead-gen] ' +
      '[--preset <preset>] [--history <dir>] [--out .site-brief/design-genome.json] [--directions 3] [--json]'
  );
  process.exit(0);
}

const domain = String(arg('domain', '')).trim();
const industryRaw = String(arg('industry', '')).trim().toLowerCase();
const goal = String(arg('goal', 'lead-gen')).trim();
const presetArg = arg('preset', null);
const historyDir = arg('history', null) ? path.resolve(String(arg('history'))) : null;
const outFile = path.resolve(String(arg('out', '.site-brief/design-genome.json')));
const directionCount = Math.min(3, Math.max(2, Number(arg('directions', 3)) || 3));
const asJson = Boolean(arg('json', false));

if (!domain || !industryRaw) {
  console.error('--domain and --industry are required.');
  process.exit(2);
}
if (!fs.existsSync(GENOME_DIR)) {
  console.error(`Missing preset genomes: ${GENOME_DIR}`);
  process.exit(2);
}

/* ------------------------------------------------------------------ seeded RNG */
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(a) {
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

/* ------------------------------------------------------------------ presets */
const ALL_PRESETS = fs
  .readdirSync(GENOME_DIR)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(GENOME_DIR, f), 'utf8')))
  .reduce((acc, p) => ({ ...acc, [p.preset]: p }), {});

const INDUSTRY_PRESETS = {
  furniture: ['editorial-atelier', 'calm-authority', 'engineering-precision', 'modern-product'],
  architecture: ['editorial-atelier', 'calm-authority', 'engineering-precision', 'modern-product'],
  spatial: ['editorial-atelier', 'calm-authority', 'engineering-precision', 'modern-product'],
  hospitality: ['editorial-atelier', 'calm-authority', 'modern-product'],
  industrial: ['engineering-precision', 'editorial-atelier', 'global-trade', 'dark-tech-platform'],
  manufacturing: ['engineering-precision', 'editorial-atelier', 'global-trade', 'dark-tech-platform'],
  hardware: ['engineering-precision', 'modern-product', 'dark-tech-platform', 'global-trade'],
  energy: ['engineering-precision', 'editorial-atelier', 'dark-tech-platform'],
  saas: ['modern-product', 'editorial-research', 'dark-tech-platform', 'calm-authority'],
  software: ['modern-product', 'editorial-research', 'dark-tech-platform', 'calm-authority'],
  tech: ['modern-product', 'editorial-research', 'dark-tech-platform', 'calm-authority'],
  ai: ['dark-tech-platform', 'editorial-research', 'modern-product'],
  devtools: ['dark-tech-platform', 'editorial-research', 'modern-product'],
  security: ['dark-tech-platform', 'editorial-research', 'modern-product'],
  consulting: ['calm-authority', 'editorial-research', 'modern-product'],
  finance: ['calm-authority', 'editorial-research', 'modern-product'],
  legal: ['calm-authority', 'editorial-research', 'modern-product'],
  medical: ['calm-authority', 'editorial-research', 'modern-product'],
  export: ['global-trade', 'engineering-precision', 'calm-authority', 'editorial-atelier'],
  logistics: ['global-trade', 'engineering-precision', 'calm-authority', 'editorial-atelier'],
  oem: ['global-trade', 'engineering-precision', 'editorial-atelier'],
  research: ['editorial-research', 'calm-authority', 'dark-tech-platform'],
  biotech: ['editorial-research', 'calm-authority', 'modern-product'],
};

function presetsForIndustry(industry) {
  for (const [key, list] of Object.entries(INDUSTRY_PRESETS)) {
    if (industry.includes(key)) return list;
  }
  return ['modern-product', 'editorial-research', 'calm-authority', 'engineering-precision'];
}

/* ------------------------------------------------------------------ pools */
const HEROES = {
  'engineering-precision': ['diagram-led', 'asymmetric-split-7-5', 'index-led', 'product-ui-canvas'],
  'calm-authority': ['editorial-type-only', 'asymmetric-split-7-5', 'index-led', 'bottom-anchored-overlay'],
  'modern-product': ['product-ui-canvas', 'asymmetric-split-7-5', 'index-led', 'bottom-anchored-overlay'],
  'global-trade': ['bottom-anchored-overlay', 'asymmetric-split-7-5', 'diagram-led', 'index-led'],
  'dark-tech-platform': ['asymmetric-split-7-5', 'product-ui-canvas', 'diagram-led', 'video-loop'],
  'editorial-research': ['editorial-type-only', 'index-led', 'asymmetric-split-7-5', 'diagram-led'],
  'editorial-atelier': ['full-bleed-image', 'bottom-anchored-overlay', 'index-led', 'carousel'],
};

const HERO_COMP = {
  'asymmetric-split-7-5': 'hero-split',
  'full-bleed-image': 'hero-editorial',
  'bottom-anchored-overlay': 'hero-image-overlay',
  'editorial-type-only': 'hero-index',
  'index-led': 'hero-index',
  'product-ui-canvas': 'hero-spec',
  'diagram-led': 'hero-spec',
  'video-loop': 'hero-video',
  carousel: 'hero-carousel',
};

const TYPE_PAIRS = {
  'engineering-precision': ['grotesk+inter', 'condensed-grotesk+inter', 'serif+mono', 'humanist+mono'],
  'calm-authority': ['editorial-serif+inter', 'serif+mono', 'humanist+mono', 'grotesk+inter'],
  'modern-product': ['grotesk+inter', 'condensed-grotesk+inter', 'humanist+mono', 'editorial-serif+inter'],
  'global-trade': ['humanist+mono', 'grotesk+inter', 'condensed-grotesk+inter', 'editorial-serif+inter'],
  'dark-tech-platform': ['grotesk+inter', 'serif+mono', 'condensed-grotesk+inter', 'humanist+mono'],
  'editorial-research': ['editorial-serif+inter', 'serif+mono', 'humanist+mono', 'grotesk+inter'],
  'editorial-atelier': ['editorial-serif+inter', 'serif+mono', 'grotesk+inter', 'humanist+mono'],
};

const GRIDS = ['12-col-asymmetric', '16-col-modular', 'baseline-editorial', 'full-bleed-stack', 'bento-modular', 'two-rail', 'offset-marginalia'];
const PROOFS = ['hairline-metrics', 'spec-table', 'cert-wall', 'timeline', 'quote-led', 'data-chart', 'before-after', 'process-diagram', 'material-swatch'];
const MEDIA = ['full-bleed', 'frameless-placard', 'duotone', 'plate-grid', 'ui-canvas', 'diagram', 'mixed'];
const NAVS = ['overlay-transparent', 'sticky-split', 'minimal-top', 'utility-bar'];
const FOOTERS = ['masthead+columns', 'statement+contact', 'index+legal', 'watermark'];
const VOICES = ['engineer-precise', 'editorial-restrained', 'founder-letter', 'field-report', 'spec-sheet', 'buyer-guide'];
const FAMILIES = ['editorial-frameless', 'soft-product', 'technical-industrial', 'warm-institutional'];
const GEOMETRIES = ['sharp-0-2', 'soft-12-24', 'warm-2-8', 'frameless-0', 'technical-0-2'];
const LABELS = ['none', 'sentence-kicker', 'mono-spec', 'pill-badge'];
const BADGES = ['none', 'museum-placard', 'figure-note', 'placeholder-only'];
const CARDS = ['frameless-plate', 'hairline-row', 'soft-bento', 'table', 'mixed'];
const FAMILY_DEFAULTS = {
  'editorial-frameless': { geometry: 'frameless-0', label_policy: 'none', image_badge_policy: 'museum-placard', card_model: 'frameless-plate' },
  'soft-product': { geometry: 'soft-12-24', label_policy: 'pill-badge', image_badge_policy: 'none', card_model: 'soft-bento' },
  'technical-industrial': { geometry: 'technical-0-2', label_policy: 'mono-spec', image_badge_policy: 'figure-note', card_model: 'table' },
  'warm-institutional': { geometry: 'warm-2-8', label_policy: 'sentence-kicker', image_badge_policy: 'museum-placard', card_model: 'hairline-row' },
};
const MODELS = ['monograph', 'spec-dossier', 'problem-to-proof', 'product-led', 'case-index', 'field-notes', 'dispatch-log', 'atelier-process', 'comparison-led'];

const SIGNATURES = {
  'engineering-precision': ['technical drawing + tolerance rail', 'interactive spec selector', 'material test coupon rack', 'line-side process animation'],
  'calm-authority': ['credentials dossier', 'case outcome ledger', 'regulatory jurisdiction map'],
  'modern-product': ['live product UI canvas', 'workflow animation', 'pricing/deployment configurator', 'API playground snapshot'],
  'global-trade': ['route / coverage map', 'port-to-door tracker', 'certification passport'],
  'dark-tech-platform': ['live telemetry panel', 'architecture topology map', 'latency budget chart', 'terminal-style command rail'],
  'editorial-research': ['lab notebook / paper plate', 'citation index', 'experiment timeline'],
  'editorial-atelier': ['material swatch rack', 'detail study index', '1:1 mockup log', 'project monograph'],
};

const INDUSTRY_SECTIONS = {
  furniture: ['proof-band', 'gallery-stagger', 'image-split', 'pinned-story', 'horizontal-rail', 'project-index', 'process-rail', 'spec-table', 'editorial-split', 'dark-statement'],
  spatial: ['proof-band', 'gallery-stagger', 'image-split', 'pinned-story', 'horizontal-rail', 'project-index', 'process-rail', 'spec-table', 'dark-statement'],
  industrial: ['proof-band', 'bento', 'process-rail', 'spec-table', 'horizontal-rail', 'image-split', 'dashboard-panel', 'dark-statement'],
  manufacturing: ['proof-band', 'bento', 'process-rail', 'spec-table', 'horizontal-rail', 'image-split', 'dashboard-panel', 'dark-statement'],
  hardware: ['proof-band', 'bento', 'spec-table', 'horizontal-rail', 'image-split', 'dashboard-panel', 'dark-statement'],
  energy: ['proof-band', 'bento', 'process-rail', 'spec-table', 'dashboard-panel', 'image-band', 'dark-statement'],
  saas: ['proof-band', 'bento', 'spec-table', 'image-split', 'dashboard-panel', 'horizontal-rail', 'editorial-split', 'dark-statement'],
  software: ['proof-band', 'bento', 'spec-table', 'image-split', 'dashboard-panel', 'horizontal-rail', 'editorial-split', 'dark-statement'],
  tech: ['proof-band', 'bento', 'spec-table', 'image-split', 'dashboard-panel', 'horizontal-rail', 'editorial-split', 'dark-statement'],
  ai: ['proof-band', 'bento', 'spec-table', 'dashboard-panel', 'image-band', 'pinned-story', 'dark-statement'],
  devtools: ['proof-band', 'bento', 'spec-table', 'dashboard-panel', 'horizontal-rail', 'dark-statement'],
  security: ['proof-band', 'bento', 'spec-table', 'dashboard-panel', 'trust-wall', 'dark-statement'],
  consulting: ['proof-band', 'process-rail', 'editorial-split', 'trust-wall', 'gallery-stagger', 'spec-table', 'dark-statement'],
  finance: ['proof-band', 'process-rail', 'editorial-split', 'trust-wall', 'spec-table', 'dark-statement'],
  legal: ['proof-band', 'process-rail', 'editorial-split', 'trust-wall', 'spec-table', 'dark-statement'],
  medical: ['proof-band', 'process-rail', 'editorial-split', 'trust-wall', 'spec-table', 'dark-statement'],
  export: ['proof-band', 'bento', 'spec-table', 'trust-wall', 'horizontal-rail', 'image-split', 'dark-statement'],
  logistics: ['proof-band', 'bento', 'spec-table', 'trust-wall', 'horizontal-rail', 'image-band', 'dark-statement'],
  oem: ['proof-band', 'bento', 'spec-table', 'trust-wall', 'horizontal-rail', 'image-split', 'dark-statement'],
  research: ['proof-band', 'process-rail', 'editorial-split', 'gallery-stagger', 'trust-wall', 'dark-statement'],
  biotech: ['proof-band', 'process-rail', 'editorial-split', 'gallery-stagger', 'trust-wall', 'dark-statement'],
};

function sectionsForIndustry(industry) {
  for (const [key, list] of Object.entries(INDUSTRY_SECTIONS)) {
    if (industry.includes(key)) return list;
  }
  return ['proof-band', 'bento', 'process-rail', 'spec-table', 'gallery-stagger', 'editorial-split', 'trust-wall', 'dark-statement'];
}

const ARCS = {
  monograph: ['hero', 'visual', 'proof', 'narrative', 'visual', 'index', 'statement', 'cta'],
  'spec-dossier': ['hero', 'proof', 'capability', 'process', 'spec', 'statement', 'cta'],
  'problem-to-proof': ['hero', 'narrative', 'proof', 'capability', 'data', 'statement', 'cta'],
  'product-led': ['hero', 'capability', 'proof', 'spec', 'visual', 'statement', 'cta'],
  'case-index': ['hero', 'proof', 'visual', 'index', 'compare', 'statement', 'cta'],
  'field-notes': ['hero', 'proof', 'narrative', 'visual', 'process', 'trust', 'cta'],
  'dispatch-log': ['hero', 'proof', 'capability', 'spec', 'trust', 'visual', 'cta'],
  'atelier-process': ['hero', 'visual', 'proof', 'process', 'visual', 'index', 'statement', 'cta'],
  'comparison-led': ['hero', 'proof', 'compare', 'spec', 'trust', 'statement', 'cta'],
};

const SURFACE_TEMPLATES = {
  light: ['light', 'alt', 'light', 'alt', 'dark', 'light'],
  warm: ['alt', 'light', 'alt', 'light', 'dark', 'light'],
  dark: ['dark', 'dark', 'light', 'alt', 'dark', 'dark'],
};

function polarityOf(sequence) {
  const dark = sequence.filter((s) => s === 'dark').length;
  if (dark >= Math.ceil(sequence.length / 2)) return 'dark';
  if (sequence[0] === 'alt') return 'warm';
  return 'light';
}

/* ------------------------------------------------------------------ history */
function loadHistory() {
  if (!historyDir || !fs.existsSync(historyDir)) return [];
  const out = [];
  for (const name of fs.readdirSync(historyDir)) {
    if (!/\.json$/i.test(name)) continue;
    try {
      const data = JSON.parse(fs.readFileSync(path.join(historyDir, name), 'utf8'));
      const axes = data.axes || data.directions?.A?.axes;
      if (axes) {
        out.push({
          file: path.join(historyDir, name),
          industry: data.industry || '',
          preset: data.preset_bias || data.directions?.A?.preset || '',
          axes,
        });
      }
    } catch {
      /* ignore */
    }
  }
  return out;
}

/* ------------------------------------------------------------------ genome helpers */
const AXIS_ORDER = [
  'page_model', 'hero', 'rhythm', 'grid', 'type_pair', 'surface_sequence', 'proof_device',
  'media_treatment', 'nav', 'signature_detail', 'copy_voice', 'density_curve', 'footer_model',
  'design_family', 'geometry', 'label_policy', 'image_badge_policy', 'card_model',
];
const STRUCTURAL = ['hero', 'rhythm', 'grid', 'surface_sequence', 'proof_device', 'media_treatment', 'nav', 'footer_model', 'design_family', 'geometry', 'label_policy', 'image_badge_policy', 'card_model'];

function axisValue(axes, key) {
  return axes?.[key]?.value;
}
function sameValue(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}
function countDiff(a, b, keys = AXIS_ORDER) {
  let n = 0;
  for (const key of keys) if (!sameValue(axisValue(a, key), axisValue(b, key))) n += 1;
  return n;
}
function diffKeys(a, b) {
  return STRUCTURAL.filter((key) => !sameValue(axisValue(a, key), axisValue(b, key)));
}

function makeAxis(value, rationale) {
  return {
    value,
    rationale,
  };
}

function chooseNonDefault(rng, pool, fallback, force) {
  const options = pool.filter((x) => x !== fallback);
  if (!options.length) return fallback;
  return force ? pick(rng, options) : (rng() < 0.75 ? pick(rng, options) : fallback);
}

function buildRhythm({ rng, model, heroComp, pool, proofDevice, mediaTreatment }) {
  const arc = ARCS[model] || ARCS['product-led'];
  const used = new Set();
  const rhythm = [];
  const push = (id) => {
    if (!id) return;
    if (rhythm[rhythm.length - 1] === id) return;
    rhythm.push(id);
  };

  for (const slot of arc) {
    let candidates = [];
    if (slot === 'hero') candidates = [heroComp];
    else if (slot === 'proof') candidates = ['proof-band'];
    else if (slot === 'spec') candidates = ['spec-table'];
    else if (slot === 'process') candidates = ['process-rail'];
    else if (slot === 'index') candidates = ['project-index'];
    else if (slot === 'trust') candidates = ['trust-wall'];
    else if (slot === 'statement') candidates = ['dark-statement'];
    else if (slot === 'data') candidates = ['dashboard-panel', 'spec-table'];
    else if (slot === 'compare') candidates = ['split-compare', 'spec-table'];
    else if (slot === 'visual') candidates = ['gallery-stagger', 'image-split', 'image-band', 'horizontal-rail', 'pinned-story'];
    else if (slot === 'capability') candidates = ['bento', 'horizontal-rail', 'gallery-stagger'];
    else if (slot === 'narrative') candidates = ['editorial-split', 'image-split', 'pinned-story'];
    else if (slot === 'cta') candidates = ['cta-close'];
    candidates = candidates.filter((c) => pool.includes(c) || c === heroComp || c === 'cta-close' || c === 'proof-band');
    if (!candidates.length) candidates = pool.filter((c) => !used.has(c));
    if (!candidates.length) candidates = [heroComp];
    const fresh = candidates.filter((candidate) => !used.has(candidate));
    const chosen = pick(rng, fresh.length ? fresh : candidates);
    used.add(chosen);
    push(chosen);
  }

  // Guarantee the proof device and a media slot appear even if the arc skipped one.
  const proofMap = {
    'hairline-metrics': 'proof-band', 'spec-table': 'spec-table', 'cert-wall': 'trust-wall',
    timeline: 'process-rail', 'quote-led': 'editorial-split', 'data-chart': 'dashboard-panel',
    'before-after': 'split-compare', 'process-diagram': 'process-rail', 'material-swatch': 'gallery-stagger',
  };
  const proofSection = proofMap[proofDevice] || 'proof-band';
  if (!rhythm.includes(proofSection) && pool.includes(proofSection)) rhythm.splice(Math.max(1, rhythm.length - 1), 0, proofSection);

  const mediaSections = ['gallery-stagger', 'image-split', 'image-band', 'horizontal-rail', 'pinned-story', 'split-compare'];
  if (!rhythm.some((id) => mediaSections.includes(id))) {
    const preferred = mediaTreatment === 'ui-canvas' ? 'horizontal-rail'
      : mediaTreatment === 'diagram' ? 'image-split'
      : mediaTreatment === 'full-bleed' ? 'image-band'
      : 'gallery-stagger';
    const mediaPool = pool.filter((id) => mediaSections.includes(id));
    const mediaPick = mediaPool.includes(preferred) ? preferred : pick(rng, mediaPool);
    if (mediaPick && !rhythm.includes(mediaPick)) rhythm.splice(Math.max(1, rhythm.length - 1), 0, mediaPick);
  }

  // Final CTA and no duplicate tail.
  if (rhythm[rhythm.length - 1] !== 'cta-close') rhythm.push('cta-close');
  const out = [];
  for (const id of rhythm) {
    if (id === 'cta-close' || !out.includes(id)) out.push(id);
  }
  return out.slice(0, 9);
}

function buildDirection({ rng, presetName, industry, polarity, model, forceDeviation, presetDefaults, pool }) {
  const preset = presetName;
  const hero = chooseNonDefault(rng, HEROES[preset], presetDefaults.hero, forceDeviation);
  const heroComp = HERO_COMP[hero];
  const grid = chooseNonDefault(rng, GRIDS, presetDefaults.grid, forceDeviation);
  const typePair = chooseNonDefault(rng, TYPE_PAIRS[preset], presetDefaults.type_pair, forceDeviation);
  const proofDevice = chooseNonDefault(rng, PROOFS, presetDefaults.proof_device, forceDeviation);
  const mediaTreatment = chooseNonDefault(rng, MEDIA, presetDefaults.media_treatment, forceDeviation);
  const nav = chooseNonDefault(rng, NAVS, presetDefaults.nav, forceDeviation);
  const footer = chooseNonDefault(rng, FOOTERS, presetDefaults.footer_model, forceDeviation);
  const voice = chooseNonDefault(rng, VOICES, presetDefaults.copy_voice, forceDeviation);
  // Direction A keeps the preset's family as the category anchor; B/C rotate to other families.
  const designFamily = forceDeviation ? presetDefaults.design_family : chooseNonDefault(rng, FAMILIES, presetDefaults.design_family, false);
  const familyDefaults = FAMILY_DEFAULTS[designFamily];
  // Geometry/label/badge/card are family-coherent by default. Do not randomise them independently:
  // that is how you get "soft product with 1px industrial mono everywhere".
  const geometry = familyDefaults.geometry;
  const labelPolicy = familyDefaults.label_policy;
  const badgePolicy = familyDefaults.image_badge_policy;
  const cardModel = familyDefaults.card_model;
  const signature = pick(rng, SIGNATURES[preset]);
  const rhythm = buildRhythm({ rng, model, heroComp, pool, proofDevice, mediaTreatment });
  const surface = [...SURFACE_TEMPLATES[polarity]];
  const scaleRatio = Number((3.2 + rng() * 1.4).toFixed(1));

  const axes = {
    page_model: makeAxis(model, `Narrative arc follows the ${model} decision sequence.`),
    hero: makeAxis(hero, `Chosen from the ${preset} hero pool; not the preset sample.`),
    rhythm: makeAxis(rhythm, `Derived from the ${model} arc and the buyer's proof sequence.`),
    grid: makeAxis(grid, `Grid language separated from the preset default (${presetDefaults.grid}).`),
    type_pair: makeAxis(typePair, `Type pairing and ${scaleRatio}× display/body jump.`),
    surface_sequence: makeAxis(surface, `${polarity}-first polarity to keep directions distinguishable.`),
    proof_device: makeAxis(proofDevice, `Proof device placed where buyer scepticism peaks.`),
    media_treatment: makeAxis(mediaTreatment, `Media treatment chosen for available assets and industry.`),
    nav: makeAxis(nav, `Navigation model sized for the page and buyer.`),
    signature_detail: makeAxis(signature, `One domain-authentic signature moment.`),
    copy_voice: makeAxis(voice, `Copy voice matched to the buyer's risk profile.`),
    density_curve: makeAxis(pick(rng, ['quiet-open→dense-proof→quiet-visual→dense-spec→quiet-close', 'dense-open→dense-proof→quiet-narrative→dense-spec→quiet-close', 'open-promise→dense-capability→quiet-proof→dense-comparison→quiet-close']), 'Pacing curve for the page.'),
    footer_model: makeAxis(footer, `Footer model chosen for a grand close, not a legal strip.`),
    design_family: makeAxis(designFamily, `Primary design family; drives geometry, label and card language.`),
    geometry: makeAxis(geometry, `Radius/geometry language for the ${designFamily} family.`),
    label_policy: makeAxis(labelPolicy, `Section label policy for this family.`),
    image_badge_policy: makeAxis(badgePolicy, `Image caption/badge policy; SHOT tags are placeholder-only.`),
    card_model: makeAxis(cardModel, `Card/module language for this family.`),
  };

  return {
    label: `${preset} · ${model}`,
    preset,
    axes,
    deviation_from_preset: countDiff(axes, presetDefaults),
  };
}

function validate(genome) {
  const errors = [];
  const a = genome.directions.A.axes;
  const rhythm = axisValue(a, 'rhythm');
  if (!Array.isArray(rhythm) || rhythm.length < 5 || rhythm.length > 9) errors.push('A.rhythm must have 5–9 sections');
  if (new Set(rhythm).size < 3) errors.push('A.rhythm needs ≥3 distinct compositions');
  for (let i = 1; i < rhythm.length; i += 1) if (rhythm[i] === rhythm[i - 1]) errors.push('A.rhythm has consecutive duplicates');
  if (rhythm[rhythm.length - 1] !== 'cta-close') errors.push('A.rhythm must end with cta-close');
  const mediaIds = ['gallery-stagger', 'image-split', 'image-band', 'horizontal-rail', 'pinned-story', 'split-compare', 'hero-editorial', 'hero-image-overlay', 'hero-carousel', 'hero-video'];
  if (!rhythm.some((id) => mediaIds.includes(id))) errors.push('A.rhythm needs at least one visual/media section');
  if (genome.directions.A.deviation_from_preset < 5) errors.push('A deviates on <5 axes from its preset');
  const dirs = Object.entries(genome.directions);
  for (let i = 0; i < dirs.length; i += 1) {
    for (let j = i + 1; j < dirs.length; j += 1) {
      const diff = diffKeys(dirs[i][1].axes, dirs[j][1].axes);
      if (diff.length < 3) errors.push(`${dirs[i][0]}/${dirs[j][0]} differ on <3 structural axes`);
    }
  }
  return errors;
}

/* ------------------------------------------------------------------ main */
const seedText = `${domain}|${goal}|${new Date().toISOString().slice(0, 7)}`;
const seed = hashSeed(seedText);
const rng = mulberry32(seed);

const industryPresets = presetsForIndustry(industryRaw);
const history = loadHistory();
const sameIndustry = history.filter((h) => h.industry && industryRaw.includes(h.industry.toLowerCase()));

let presetA;
if (presetArg) {
  presetA = String(presetArg);
} else {
  const anchor = industryPresets[0];
  const usedPresets = new Set(
    sameIndustry.map((h) => h.preset || h.axes?.preset || '').filter(Boolean)
  );
  const fresh = industryPresets.filter((p) => !usedPresets.has(p));
  const poolA = fresh.length ? fresh : industryPresets;
  // Keep the industry anchor as the default anchor, but rotate away from it when it was just used.
  presetA = poolA.includes(anchor) && rng() < 0.68 ? anchor : pick(rng, poolA);
}
if (!ALL_PRESETS[presetA]) {
  console.error(`Unknown preset "${presetA}". Available: ${Object.keys(ALL_PRESETS).join(', ')}`);
  process.exit(2);
}
const others = industryPresets.filter((p) => p !== presetA);
const presets = [presetA, ...shuffle(rng, others)].slice(0, directionCount);
while (presets.length < directionCount) {
  const extra = Object.keys(ALL_PRESETS).find((p) => !presets.includes(p));
  presets.push(extra);
}

const pool = sectionsForIndustry(industryRaw);
const models = shuffle(rng, MODELS);
const polarities = ['light', 'warm', 'dark'];
const userModels = [pick(rng, MODELS), ...shuffle(rng, MODELS.filter((m) => m !== models[0]))];
const directions = {};
const labels = ['A', 'B', 'C'];
for (let i = 0; i < directionCount; i += 1) {
  const presetName = presets[i];
  const d = buildDirection({
    rng,
    presetName,
    industry: industryRaw,
    polarity: polarities[i],
    model: userModels[i] || pick(rng, MODELS),
    forceDeviation: i === 0,
    presetDefaults: ALL_PRESETS[presetName].defaults,
    pool,
  });
  directions[labels[i]] = d;
}

// Prefer three different design families across A/B/C (not three palettes of one family).
const familyEntries = Object.entries(directions);
for (let i = 0; i < familyEntries.length; i += 1) {
  for (let j = i + 1; j < familyEntries.length; j += 1) {
    const a = familyEntries[i][1];
    const b = familyEntries[j][1];
    if (axisValue(a.axes, 'design_family') !== axisValue(b.axes, 'design_family')) continue;
    const used = new Set(familyEntries.map(([, d]) => axisValue(d.axes, 'design_family')));
    const next = FAMILIES.find((f) => !used.has(f));
    if (!next) continue;
    b.axes.design_family.value = next;
    const fd = FAMILY_DEFAULTS[next];
    b.axes.geometry.value = fd.geometry;
    b.axes.label_policy.value = fd.label_policy;
    b.axes.image_badge_policy.value = fd.image_badge_policy;
    b.axes.card_model.value = fd.card_model;
  }
}

// Prefer three visibly different opening compositions (hero type) across A/B/C.
const heroEntries = Object.entries(directions);
for (let i = 0; i < heroEntries.length; i += 1) {
  for (let j = i + 1; j < heroEntries.length; j += 1) {
    const a = heroEntries[i][1];
    const b = heroEntries[j][1];
    if (axisValue(a.axes, 'hero') !== axisValue(b.axes, 'hero')) continue;
    const used = new Set([axisValue(a.axes, 'hero')]);
    for (const [key, d] of heroEntries) if (key !== j) used.add(axisValue(d.axes, 'hero'));
    const nextHero = HEROES[b.preset].find((h) => !used.has(h));
    if (nextHero) {
      b.axes.hero.value = nextHero;
      const rhythm = [...axisValue(b.axes, 'rhythm')];
      rhythm[0] = HERO_COMP[nextHero] || rhythm[0];
      b.axes.rhythm.value = rhythm;
    }
  }
}

// If sibling directions collide, force structural axes apart.
for (let attempt = 0; attempt < 40; attempt += 1) {
  const entries = Object.entries(directions);
  let changed = false;
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const a = entries[i][1].axes;
      const b = entries[j][1].axes;
      if (diffKeys(a, b).length >= 3) continue;
      changed = true;
      const key = pick(rng, STRUCTURAL);
      if (key === 'hero') {
        const preset = entries[j][1].preset;
        const next = pick(rng, HEROES[preset].filter((h) => h !== axisValue(a, 'hero')));
        b.hero.value = next;
        const heroComp = HERO_COMP[next];
        const rhythm = [...axisValue(b, 'rhythm')];
        if (HERO_COMP[axisValue(b, 'hero')]) rhythm[0] = heroComp;
        b.rhythm.value = rhythm;
      } else if (key === 'rhythm') {
        const rhythm = [...axisValue(b, 'rhythm')];
        const body = rhythm.slice(1, -1);
        b.rhythm.value = [rhythm[0], ...shuffle(rng, body), rhythm[rhythm.length - 1]];
      } else if (key === 'surface_sequence') {
        b.surface_sequence.value = SURFACE_TEMPLATES[polarities[(i + 1) % 3]];
      } else if (key === 'footer_model') {
        b.footer_model.value = pick(rng, FOOTERS.filter((f) => f !== axisValue(a, 'footer_model')));
      } else if (key === 'nav') {
        b.nav.value = pick(rng, NAVS.filter((n) => n !== axisValue(a, 'nav')));
      } else if (key === 'proof_device') {
        b.proof_device.value = pick(rng, PROOFS.filter((p) => p !== axisValue(a, 'proof_device')));
      } else if (key === 'media_treatment') {
        b.media_treatment.value = pick(rng, MEDIA.filter((m) => m !== axisValue(a, 'media_treatment')));
      } else if (key === 'grid') {
        b.grid.value = pick(rng, GRIDS.filter((g) => g !== axisValue(a, 'grid')));
      }
    }
  }
  if (!changed) break;
}

const genome = {
  project: String(arg('project', '')),
  domain,
  industry: industryRaw,
  goal,
  seed: String(seed),
  seed_input: seedText,
  generatedAt: new Date().toISOString(),
  preset_bias: presetA,
  axes: directions.A.axes,
  deviation_from_preset: directions.A.deviation_from_preset,
  deviation_from_industry_history: null,
  directions,
  structural_axes_differing: {},
};

// Compare against same-industry history; force ≥3 axis differences.
for (let i = 0; i < sameIndustry.length; i += 1) {
  const h = sameIndustry[i];
  let diff = diffKeys(genome.axes, h.axes).length;
  let guard = 0;
  while (diff < 3 && guard < 40) {
    const key = pick(rng, STRUCTURAL);
    if (key === 'rhythm') {
      const rhythm = axisValue(genome.axes, 'rhythm');
      const body = rhythm.slice(1, -1);
      genome.axes.rhythm.value = [rhythm[0], ...shuffle(rng, body), 'cta-close'];
    } else if (key === 'surface_sequence') {
      const current = axisValue(genome.axes, 'surface_sequence');
      const polarity = polarityOf(current) === 'dark' ? 'light' : 'dark';
      genome.axes.surface_sequence.value = [...SURFACE_TEMPLATES[polarity]];
    } else if (key === 'hero') {
      genome.axes.hero.value = pick(rng, HEROES[presetA].filter((x) => x !== axisValue(genome.axes, 'hero')));
    } else if (key === 'footer_model') {
      genome.axes.footer_model.value = pick(rng, FOOTERS.filter((x) => x !== axisValue(genome.axes, 'footer_model')));
    } else if (key === 'nav') {
      genome.axes.nav.value = pick(rng, NAVS.filter((x) => x !== axisValue(genome.axes, 'nav')));
    } else if (key === 'proof_device') {
      genome.axes.proof_device.value = pick(rng, PROOFS.filter((x) => x !== axisValue(genome.axes, 'proof_device')));
    } else if (key === 'media_treatment') {
      genome.axes.media_treatment.value = pick(rng, MEDIA.filter((x) => x !== axisValue(genome.axes, 'media_treatment')));
    } else if (key === 'grid') {
      genome.axes.grid.value = pick(rng, GRIDS.filter((x) => x !== axisValue(genome.axes, 'grid')));
    }
    diff = diffKeys(genome.axes, h.axes).length;
    guard += 1;
  }
  genome.deviation_from_industry_history = Math.min(genome.deviation_from_industry_history ?? 99, diff);
}

const dirEntries = Object.entries(directions);
for (let i = 0; i < dirEntries.length; i += 1) {
  for (let j = i + 1; j < dirEntries.length; j += 1) {
    const key = `${dirEntries[i][0]}_vs_${dirEntries[j][0]}`;
    genome.structural_axes_differing[key] = diffKeys(dirEntries[i][1].axes, dirEntries[j][1].axes);
  }
}

const errors = validate(genome);
if (errors.length) {
  console.error('Generated genome failed validation:');
  errors.forEach((e) => console.error(`  - ${e}`));
  process.exit(2);
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `${JSON.stringify(genome, null, 2)}\n`);

if (asJson) {
  console.log(JSON.stringify(genome, null, 2));
} else {
  console.log(`Design genome → ${outFile}`);
  console.log(`Seed: ${seed} · industry: ${industryRaw} · preset bias: ${presetA}`);
  console.log(`A deviation from preset: ${genome.deviation_from_preset}/18 axes`);
  if (genome.deviation_from_industry_history != null) {
    console.log(`Closest same-industry history deviation: ${genome.deviation_from_industry_history}/18 axes`);
  }
  for (const [key, d] of Object.entries(directions)) {
    console.log(`  ${key} · ${d.label}`);
    console.log(`    rhythm: ${axisValue(d.axes, 'rhythm').join(' → ')}`);
    console.log(`    hero: ${axisValue(d.axes, 'hero')} · surfaces: ${axisValue(d.axes, 'surface_sequence').join('/')} · footer: ${axisValue(d.axes, 'footer_model')}`);
  }
  for (const [pair, keys] of Object.entries(genome.structural_axes_differing)) {
    console.log(`  ${pair}: ${keys.length} structural axes differ (${keys.join(', ')})`);
  }
}
