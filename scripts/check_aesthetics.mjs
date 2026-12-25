#!/usr/bin/env node
/**
 * check_aesthetics.mjs — measurable design gate for built B2B sites.
 *
 * Usage:
 *   node scripts/check_aesthetics.mjs --url http://localhost:4321 --out .site-brief/design-review
 *   node scripts/check_aesthetics.mjs --url http://localhost:4321 --pages /,/products/
 *   node scripts/check_aesthetics.mjs --url http://localhost:4321 --start "npm run preview"
 *   node scripts/check_aesthetics.mjs --url http://localhost:4321 --pages /,/products/ --min-score 85
 *
 * Exit codes: 0 = pass (no blockers and every page ≥ --min-score); 1 = gate fail; 2 = usage / launch failure.
 *
 * Hard blockers cover pure black (A1), eyebrow spam (A2), timid type scale (A3), card floods (A4),
 * composition monotony (A5-A6), visual dryness (V1, every page), photo deficit (V6), desktop margin
 * asymmetry (V2), and mobile edge-touching text (V3). Every page below --min-score (default 85) also fails.
 * Text grids marked data-visual-slot do not count as imagery.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

/** Widgets such as Turnstile keep connections open forever: require load, treat network idle as best effort. */
async function gotoSettled(page, target, timeout) {
  const res = await page.goto(target, { waitUntil: 'load', timeout });
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  return res;
}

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
const minScore = Number(arg('min-score', 85));
const allowSchematic = Boolean(arg('allow-schematic', false));

if (arg('help', false)) {
  console.log(
    'Usage: node check_aesthetics.mjs --url <base> [--out dir] [--pages /,/products/] ' +
      '[--start "npm run preview"] [--min-score 85] [--allow-schematic] [--json]'
  );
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
  // Measure the settled state, never a mid-reveal frame. Reduced motion makes
  // [data-reveal] content visible immediately; forcing the class covers pages
  // whose reveal CSS does not honor the media query.
  await page.emulateMedia({ reducedMotion: 'reduce' }).catch(() => {});
  await page.waitForTimeout(300);
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 700) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(45);
  }
  await page.evaluate(() => {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
  });
  await page.evaluate(() => {
    const pending = [...document.images].filter((img) => !img.complete);
    if (!pending.length) return;
    return Promise.all(
      pending.map(
        (img) =>
          new Promise((resolve) => {
            const done = () => resolve(true);
            img.addEventListener('load', done, { once: true });
            img.addEventListener('error', done, { once: true });
            setTimeout(done, 1500);
          })
      )
    );
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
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

  // Count top-level sections even when a page wraps them in layout <div>s.
  // Exclude sections nested inside another section to avoid double-counting.
  const sections = Array.from(root.querySelectorAll('section'))
    .filter((s) => !s.parentElement?.closest('section'))
    .filter(isVisible);
  const bodyBg = parseRgb(cs(document.body).backgroundColor);
  const htmlBg = parseRgb(cs(document.documentElement).backgroundColor);
  const pageBg = bodyBg && bodyBg.a > 0.5 ? bodyBg : htmlBg;
  const sectionData = sections.map((s) => {
    const style = cs(s);
    const ownBg = parseRgb(style.backgroundColor);
    const bg = ownBg && ownBg.a > 0.5 ? ownBg : pageBg;
    const declared = s.getAttribute('data-surface') || null;
    // Derive polarity from the rendered background. Generated pages often omit
    // data-surface; without this, dark sections are invisible to A14.
    const lum = bg ? luminance(bg) : null;
    const derived = lum == null ? declared : lum < 0.36 ? 'dark' : lum > 0.7 ? 'light' : 'alt';
    return {
      composition: s.getAttribute('data-composition') || null,
      surface: derived || declared,
      bg,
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
    if (s.composition === 'proof-band' || s.composition.startsWith('hero') || s.composition === 'dark-statement' || s.composition === 'image-band' || s.composition === 'visual-band') return false;
    return s.paddingTop + s.paddingBottom < 112;
  }).length;

  const dedupe = (nodes) => nodes.filter((el) => !nodes.some((other) => other !== el && other.contains(el)));
  const isPhotoNode = (el) => {
    if (!isVisible(el)) return false;
    const r = el.getBoundingClientRect();
    if (el.tagName === 'IMG') {
      const natW = el.naturalWidth || 0;
      const natH = el.naturalHeight || 0;
      // Logos and icons are not photographs. Require a loaded, reasonably large raster.
      return el.complete && natW > 0 && r.width >= 160 && r.height >= 100 && !(natW < 120 && natH < 120);
    }
    if (el.tagName === 'VIDEO') return r.width >= 200 && r.height >= 120;
    return false;
  };
  const photoNodes = Array.from(root.querySelectorAll('img,video')).filter(isPhotoNode);
  // Raster CSS backgrounds count; gradients, SVG patterns and data-URI noise do not.
  const bgPhotoNodes = Array.from(root.querySelectorAll('*')).filter((el) => {
    if (!isVisible(el)) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 300 || r.height < 200) return false;
    const bg = cs(el).backgroundImage;
    if (!bg || bg === 'none' || !bg.includes('url(') || bg.includes('data:image')) return false;
    return /\.(jpe?g|png|webp|avif)([?#]|$)/i.test(bg);
  });
  const photoNodesAll = dedupe([...photoNodes, ...bgPhotoNodes]);

  const isSchematicNode = (el) => {
    if (!isVisible(el)) return false;
    if (el.closest('img,video')) return false;
    const r = el.getBoundingClientRect();
    if (el.tagName.toLowerCase() === 'svg') return r.width >= 200 && r.height >= 80;
    return r.width >= 200 && r.height >= 120 && !el.querySelector('img,video');
  };
  const schematicNodes = Array.from(
    root.querySelectorAll('[data-art-plate],.ui-canvas,.media-frame,svg[role="img"]')
  ).filter(isSchematicNode);
  const schematicNodesAll = dedupe(schematicNodes);

  // Photographs and schematics are counted separately. A text grid marked with
  // data-visual-slot is not imagery; that attribute is intent, not a rendered medium.
  const photoVisuals = photoNodesAll.length;
  const schematicVisuals = schematicNodesAll.length;
  const realVisualNodes = [...photoNodesAll, ...schematicNodesAll];
  const realVisuals = realVisualNodes.length;
  const imagery = realVisuals;

  // Max consecutive visible sections with zero real visual anchors (excluding proof strips).
  let maxConsecutiveTextSections = 0;
  let textRun = 0;
  for (const s of sections) {
    const comp = s.getAttribute('data-composition') || '';
    const hasVisual = realVisualNodes.some((v) => s.contains(v)) || s.querySelector('svg[role="img"]');
    if (hasVisual || comp === 'proof-band') {
      textRun = 0;
    } else {
      textRun += 1;
      if (textRun > maxConsecutiveTextSections) maxConsecutiveTextSections = textRun;
    }
  }

  // V2 off-centre: check L/R outer margin symmetry of primary containers on desktop.
  const vw = window.innerWidth;
  let maxMarginDrift = 0;
  let offCentreCount = 0;
  if (vw >= 1024) {
    const rootRect = root.getBoundingClientRect();
    for (const s of sections) {
      const candidate =
        s.querySelector(':scope > .container, :scope > [class*="container"], :scope > [class*="inner"], :scope > div') || s;
      if (!isVisible(candidate)) continue;
      const r = candidate.getBoundingClientRect();
      // Skip full-bleed bands or tiny sub-elements.
      if (r.width >= vw - 8 || r.width < 480) continue;
      const left = Math.max(0, r.left - rootRect.left);
      const right = Math.max(0, rootRect.right - r.right);
      const drift = Math.abs(left - right);
      if (drift > maxMarginDrift) maxMarginDrift = drift;
      if (drift >= 16) offCentreCount += 1;
    }
  }

  // V3 edge-text: check mobile text elements crowding the viewport edge.
  let edgeTextCount = 0;
  let minEdgeGap = 999;
  if (vw <= 480) {
    const textEls = Array.from(root.querySelectorAll('h1,h2,h3,h4,p,li,a,button')).filter((el) => {
      if (!isVisible(el)) return false;
      if (el.closest('table,[data-scroll-x]')) return false;
      return (el.textContent || '').trim().length >= 4;
    });
    for (const el of textEls) {
      const r = el.getBoundingClientRect();
      if (r.width >= vw - 4) continue;
      const gap = Math.min(r.left, vw - r.right);
      if (gap < 14) {
        edgeTextCount += 1;
        if (gap < minEdgeGap) minEdgeGap = gap;
      }
    }
  }

  // V4 blank-gap: largest empty vertical stretch inside <main> on desktop.
  let maxBlankGap = 0;
  if (vw >= 1024) {
    const blocks = Array.from(
      root.querySelectorAll('h1,h2,h3,h4,p,img,video,canvas,table,form,button,a,[data-art-plate],[data-visual-slot],.media-frame,.ui-canvas,svg')
    )
      .filter((el) => {
        if (!isVisible(el)) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 24 && r.height >= 16;
      })
      .map((el) => {
        const r = el.getBoundingClientRect();
        return [r.top + window.scrollY, r.bottom + window.scrollY];
      })
      .sort((a, b) => a[0] - b[0]);
    if (blocks.length >= 2) {
      let curEnd = blocks[0][1];
      for (let i = 1; i < blocks.length; i += 1) {
        const [start, end] = blocks[i];
        if (start > curEnd) {
          const gap = start - curEnd;
          if (gap > maxBlankGap) maxBlankGap = gap;
        }
        if (end > curEnd) curEnd = end;
      }
    }
  }

  const darkSections = sectionData.filter((s) => s.surface === 'dark').length;
  const compositions = sectionData.map((s) => s.composition).filter(Boolean);
  const distinctCompositions = new Set(compositions).size;
  let consecutiveDuplicates = 0;
  for (let i = 1; i < compositions.length; i += 1) {
    if (compositions[i] === compositions[i - 1]) consecutiveDuplicates += 1;
  }

  const firstSection = sections[0];
  const aboveFoldCtas = firstSection ? firstSection.querySelectorAll('.btn-primary,[data-primary-cta]').length : 0;

  // Chrome scale: header/footer must carry the same weight as the hero (anti "petty nav / small footer").
  const header = document.querySelector('header[data-site-header]') || document.querySelector('header');
  const footer = document.querySelector('footer');
  const headerHeight = header && isVisible(header) ? header.getBoundingClientRect().height : 0;
  const footerHeight = footer && isVisible(footer) ? footer.getBoundingClientRect().height : 0;
  // Primary links only: a 12px utility strip (email / certifications) is a legitimate export pattern.
  const primaryNav = header?.querySelector('[data-primary-nav]');
  const navLinks = header
    ? Array.from((primaryNav || header).querySelectorAll(primaryNav ? 'a' : 'nav:not(.nav-utility-list) a')).filter((el) => isVisible(el) && (el.textContent || '').trim().length > 0)
    : [];
  const navLinkMin = navLinks.length
    ? Math.min(...navLinks.map((el) => parseFloat(cs(el).fontSize) || 0))
    : 0;
  const footerLinks = footer
    ? Array.from(footer.querySelectorAll('nav a, ul a')).filter((el) => isVisible(el) && (el.textContent || '').trim().length > 0)
    : [];
  const footerLinkMin = footerLinks.length
    ? Math.min(...footerLinks.map((el) => parseFloat(cs(el).fontSize) || 0))
    : 0;

  // V7 covered-text: a heading line painted over by an opaque sibling (highlight block, image, card).
  const coveredText = [];
  const startY = window.scrollY;
  const isOpaque = (el) => {
    if (/^(IMG|VIDEO|CANVAS)$/.test(el.tagName)) return true;
    const c = cs(el).backgroundColor.match(/[\d.]+/g);
    return !!c && (c.length < 4 || Number(c[3]) > 0.5);
  };
  for (const h of document.querySelectorAll('main h1, main h2, main h3, body > section h1, body > section h2')) {
    if (!isVisible(h)) continue;
    h.scrollIntoView({ block: 'center', behavior: 'instant' });
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    let covered = 0;
    let total = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        if (r.width < 8 || r.height < 8) continue;
        for (const fx of [0.15, 0.5, 0.85]) {
          for (const fy of [0.35, 0.5, 0.7]) {
            const hit = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy);
            if (!hit) continue;
            total += 1;
            if (hit.closest('header, dialog, [data-contact-dock], [data-cookie-consent]')) continue;
            for (let el = hit; el && !el.contains(node); el = el.parentElement) {
              if (isOpaque(el)) { covered += 1; break; }
            }
          }
        }
      }
    }
    if (total && covered / total >= 0.1) coveredText.push((h.textContent || '').trim().slice(0, 60));
  }
  window.scrollTo({ top: startY, behavior: 'instant' });

  return {
    coveredText,
    viewportWidth: window.innerWidth,
    family: document.body.dataset.family || '',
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
    realVisuals,
    photoVisuals,
    schematicVisuals,
    maxConsecutiveTextSections,
    maxMarginDrift,
    offCentreCount,
    edgeTextCount,
    minEdgeGap: edgeTextCount > 0 ? minEdgeGap : null,
    maxBlankGap,
    pureBlackText,
    pureBlackBackgrounds: sectionData.filter((s) => s.bg && s.bg.a > 0.9 && s.bg.r === 0 && s.bg.g === 0 && s.bg.b === 0).length,
    aboveFoldCtas,
    headerHeight,
    footerHeight,
    navLinkMin,
    footerLinkMin,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
  };
}

function evaluatePage(m, mobile, page) {
  const blockers = [];
  const advisories = [];

  if (m.pureBlackBackgrounds > 0 || m.pureBlackText.length > 0) {
    blockers.push(`A1 pure black: ${m.pureBlackBackgrounds} section background(s), ${m.pureBlackText.length} text element(s)`);
  }
  if (m.eyebrows > 4) blockers.push(`A2 eyebrow spam: ${m.eyebrows} labels (target ≤3)`);
  else if (m.eyebrows === 4) advisories.push(`A2 eyebrow count: 4 (target ≤3)`);

  if (m.h1Size > 0 && m.typeRatio < 3.0) blockers.push(`A3 type scale: H1/body = ${m.typeRatio.toFixed(2)}× (<3.0)`);
  else if (m.h1Size > 0 && m.typeRatio < 3.2) advisories.push(`A3 type scale: ${m.typeRatio.toFixed(2)}× (target ≥3.2)`);

  const cardLimit = m.family === 'editorial-frameless' ? 4 : 8;
  if (m.cards > cardLimit) blockers.push(`A4 card flood: ${m.cards} card-chrome elements (>${cardLimit} for ${m.family || 'default'})`);
  else if (m.cards > Math.max(4, cardLimit - 4)) advisories.push(`A4 card chrome: ${m.cards} elements (target ≤${Math.max(4, cardLimit - 4)})`);

  if (m.sectionCount >= 4) {
    if (m.distinctCompositions < 3) blockers.push(`A5 composition variety: ${m.distinctCompositions} types (<3)`);
    else if (m.distinctCompositions < 4) advisories.push(`A5 composition variety: ${m.distinctCompositions} types (target ≥4)`);
  }
  if (m.consecutiveDuplicates > 0) blockers.push(`A6 consecutive duplicate composition: ${m.consecutiveDuplicates} pair(s)`);

  // V1/V6: visual density and real-photo coverage, on every content page.
  const pagePath = (() => {
    try {
      return new URL(page, url).pathname;
    } catch {
      return page;
    }
  })();
  const segments = pagePath.split('/').filter(Boolean);
  const isHome = pagePath === '/' || (segments.length === 1 && /^[a-z]{2}(-[a-z]{2})?$/i.test(segments[0]));
  const isUtility = /(privacy|terms|legal|cookie|contact)/i.test(pagePath);
  const isArticle = /\/(blog|news|insights|articles?)\//i.test(pagePath);
  const isProof = /(product|manufactur|quality|capabilit|service|solution|factory|case|project|export|logistic)/i.test(pagePath);
  const minVisuals = isUtility ? 0 : isHome ? 3 : isProof ? 2 : isArticle ? 1 : 1;
  const minPhotos = isUtility ? 0 : isHome ? 2 : isProof ? 1 : 0;

  if (minVisuals > 0 && m.sectionCount >= 3) {
    if (m.realVisuals < minVisuals) {
      blockers.push(
        `V1 few-pictures: only ${m.realVisuals} real visual/media slot(s) on ${pagePath} ` +
          `(min ${minVisuals}${isHome ? ', target 4–5' : ''}; text grids marked data-visual-slot do not count)`
      );
    } else if (m.realVisuals < minVisuals + 1) {
      advisories.push(`V1 few-pictures: ${m.realVisuals} real visual/media slots on ${pagePath} (target ${minVisuals + 1}+)`);
    }
  }

  if (minPhotos > 0 && m.photoVisuals < minPhotos) {
    const msg =
      `V6 photo-deficit: ${m.photoVisuals} real photograph(s) on ${pagePath} (min ${minPhotos}); ` +
      `schematics/art plates do not substitute for facility, product or people photography`;
    if (allowSchematic) advisories.push(msg + ' — allowed by --allow-schematic');
    else blockers.push(msg + '. Add real media or pass --allow-schematic with a recorded media plan.');
  }
  if (m.maxMarginDrift >= 32) {
    blockers.push(`V2 off-centre: ${m.offCentreCount} section(s) misaligned on desktop (max L/R drift ${Math.round(m.maxMarginDrift)}px, limit 32px)`);
  } else if (m.maxMarginDrift >= 16) {
    advisories.push(`V2 off-centre: desktop L/R margin drift ${Math.round(m.maxMarginDrift)}px (target <16px)`);
  }
  if (mobile && mobile.edgeTextCount > 0) {
    const gap = Math.round(mobile.minEdgeGap ?? 0);
    if (gap < 12) {
      blockers.push(`V3 edge-text (390px): ${mobile.edgeTextCount} text element(s) within ${gap}px of viewport edge (min 12px)`);
    } else {
      advisories.push(`V3 edge-text (390px): ${mobile.edgeTextCount} text element(s) within ${gap}px of viewport edge (target ≥16px)`);
    }
  }
  if (m.maxBlankGap >= 360) {
    advisories.push(`V4 blank-gap: ${Math.round(m.maxBlankGap)}px empty vertical stretch inside <main> (target <320px)`);
  }
  if (m.maxConsecutiveTextSections > 2) {
    advisories.push(`V5 text-wall: ${m.maxConsecutiveTextSections} consecutive sections with no visual anchor (max 2)`);
  }

  for (const [vp, metrics] of [['desktop', m], ['390px', mobile]]) {
    if (metrics?.coveredText?.length) blockers.push(`V7 covered text (${vp}): ${metrics.coveredText.map((t) => `"${t}"`).join(', ')} is painted over by another element`);
  }

  const radiusLimit = 0.15;
  if (m.radiusFlood > radiusLimit) advisories.push(`A7 radius flood: ${(m.radiusFlood * 100).toFixed(0)}% of elements ≥12px (target <${Math.round(radiusLimit * 100)}% for ${m.family || 'default'})`);
  if (m.harshBorders > 0) advisories.push(`A8 harsh borders: ${m.harshBorders} section border(s) >2.2:1`);
  if (m.glass > 2) advisories.push(`A9 glass surfaces: ${m.glass} (target ≤2)`);
  if (m.families.length > 3) advisories.push(`A10 font families: ${m.families.length} (${m.families.join(' / ')})`);
  if (m.measureOutliers > 0) advisories.push(`A11 measure: ${m.measureOutliers}/${m.paragraphs} paragraph(s) outside 30–90ch`);
  if (m.smallSections > 0) advisories.push(`A12 section padding: ${m.smallSections} section(s) under 112px total`);
  if (m.sectionCount >= 4 && m.imagery === 0 && page !== pages[0]) advisories.push('A13 no imagery / art plate');
  if (m.darkSections === 0) advisories.push('A14 no dark-surface section');
  if (m.aboveFoldCtas > 1) advisories.push(`A15 above-fold CTAs: ${m.aboveFoldCtas} solid buttons (target 1)`);
  if (m.horizontalOverflow || mobile?.horizontalOverflow) {
    const vp = m.horizontalOverflow && mobile?.horizontalOverflow ? 'desktop & 390px' : m.horizontalOverflow ? 'desktop' : '390px';
    advisories.push(`A16 horizontal overflow on ${vp}`);
  }

  // C1–C4: chrome scale. A grand hero with a 64px nav and a 34px footer is the classic "虎头蛇尾".
  const desktop = (m.viewportWidth || 1440) >= 1024;
  if (desktop && m.headerHeight > 0) {
    if (m.headerHeight < 64) blockers.push(`C1 header height: ${Math.round(m.headerHeight)}px (<64px; target ≥80px)`);
    else if (m.headerHeight < 80) advisories.push(`C1 header height: ${Math.round(m.headerHeight)}px (target 80–96px)`);
  }
  if (desktop && m.footerHeight > 0) {
    if (m.footerHeight < 240) blockers.push(`C2 footer height: ${Math.round(m.footerHeight)}px (<240px; target ≥320px with masthead/contact)`);
    else if (m.footerHeight < 320) advisories.push(`C2 footer height: ${Math.round(m.footerHeight)}px (target ≥320px)`);
  }
  if (desktop && m.navLinkMin > 0) {
    if (m.navLinkMin < 13) blockers.push(`C3 nav link size: ${m.navLinkMin.toFixed(1)}px (<13px; target 15–16px)`);
    else if (m.navLinkMin < 14) advisories.push(`C3 nav link size: ${m.navLinkMin.toFixed(1)}px (target 15–16px)`);
  }
  if (desktop && m.footerLinkMin > 0) {
    if (m.footerLinkMin < 12.5) blockers.push(`C4 footer link size: ${m.footerLinkMin.toFixed(1)}px (<12.5px; target 15–16px)`);
    else if (m.footerLinkMin < 14) advisories.push(`C4 footer link size: ${m.footerLinkMin.toFixed(1)}px (target 15–16px)`);
  }
  if (!desktop && mobile?.headerHeight > 0 && mobile.headerHeight < 56) {
    advisories.push(`C1 mobile header height: ${Math.round(mobile.headerHeight)}px (target ≥64px)`);
  }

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
  lines.push('| Page | Score | Blockers | Advisories | H1/body | Visuals | L/R Drift | Compositions | Eyebrows | Cards | Header | Footer |');
  lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of results) {
    lines.push(`| \`${r.page}\` | ${r.score} | ${r.blockers.length} | ${r.advisories.length} | ${r.metrics.typeRatio.toFixed(2)}× | ${r.metrics.realVisuals} | ${Math.round(r.metrics.maxMarginDrift)}px | ${r.metrics.distinctCompositions} | ${r.metrics.eyebrows} | ${r.metrics.cards} | ${Math.round(r.metrics.headerHeight)}px | ${Math.round(r.metrics.footerHeight)}px |`);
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
    const res = await gotoSettled(dpage, target, 30000);
    if (!res || res.status() >= 400) throw new Error(`Failed to load ${target} (${res ? res.status() : 'no response'})`);
    await settle(dpage);
    await dpage.screenshot({ path: path.join(outDir, `desktop-${slug}.png`), fullPage: true });
    const metrics = await dpage.evaluate(collectMetrics);
    await desktop.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const mpage = await mobile.newPage();
    await gotoSettled(mpage, target, 30000);
    await settle(mpage);
    await mpage.screenshot({ path: path.join(outDir, `mobile-${slug}.png`), fullPage: true });
    const mobileMetrics = await mpage.evaluate(collectMetrics);
    await mobile.close();

    const verdict = evaluatePage(metrics, mobileMetrics, pagePath);
    results.push({
      page: pagePath,
      url: target,
      ...verdict,
      metrics,
      mobile: {
        typeRatio: mobileMetrics.typeRatio,
        eyebrows: mobileMetrics.eyebrows,
        edgeTextCount: mobileMetrics.edgeTextCount,
        minEdgeGap: mobileMetrics.minEdgeGap,
        headerHeight: mobileMetrics.headerHeight,
        footerHeight: mobileMetrics.footerHeight,
        navLinkMin: mobileMetrics.navLinkMin,
        horizontalOverflow: mobileMetrics.horizontalOverflow,
      },
    });
  }

  await browser.close();

  const overall = Math.min(...results.map((r) => r.score));
  const blockers = results.reduce((n, r) => n + r.blockers.length, 0);
  const belowThreshold = results.filter((r) => r.score < minScore);
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: url,
    overallScore: overall,
    hardBlockers: blockers,
    scoreThreshold: minScore,
    belowThreshold: belowThreshold.map((r) => ({ page: r.page, score: r.score })),
    pages: results,
  };
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, 'report.md'), markdownReport(results, url));

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Aesthetic review → ${path.join(outDir, 'report.md')}`);
    console.log(`Overall: ${overall}/100 · hard blockers: ${blockers} · threshold: ${minScore}`);
    for (const r of results) {
      console.log(`  ${r.page}: score ${r.score} · blockers ${r.blockers.length} · advisories ${r.advisories.length}`);
      r.blockers.forEach((b) => console.log(`    BLOCKER ${b}`));
    }
    if (belowThreshold.length) {
      console.log(
        `FAIL score threshold: ${belowThreshold.map((r) => `${r.page} ${r.score}`).join(', ')} (<${minScore})`
      );
    }
  }

  process.exitCode = blockers > 0 || belowThreshold.length > 0 ? 1 : 0;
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
