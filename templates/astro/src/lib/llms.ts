// Shared builder for /llms.txt, /llms.<locale>.txt and /llms-full.txt.
// Strictly derived from published facts (company.json) + real routes + optional pages.json manifest.
import { displayOf, factDisplay, facts, isSubFact, labelOf, meta } from './facts';

export interface ManifestPage {
  path: string;
  summary?: string;
  summaryI18n?: Record<string, string>;
  locales?: Record<string, string>;
  noindex?: boolean;
}
export interface Manifest {
  pages?: ManifestPage[];
}

export interface RouteEntry {
  path: string;
  summary?: string;
  summaryI18n?: Record<string, string>;
  localizedPaths?: Record<string, string>;
}

/** Optional src/data/pages.json — absent file is fine. */
const manifestModules = import.meta.glob('../data/pages.json', { eager: true, import: 'default' }) as Record<string, Manifest>;
const manifest: Manifest = Object.values(manifestModules)[0] ?? {};
const manifestByPath = new Map<string, ManifestPage>(
  (manifest.pages ?? []).map((p) => [normalizePath(p.path), p]),
);

/** Raw page sources, used only as a heuristic to spot `noindex` pages. */
const rawSources = import.meta.glob('../pages/**/*.astro', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
/** Page modules, lazily imported so dynamic routes can expose getStaticPaths(). */
const pageModules = import.meta.glob('../pages/**/*.astro') as Record<string, () => Promise<Record<string, unknown>>>;

export function normalizePath(p: string): string {
  const withLeading = p.startsWith('/') ? p : `/${p}`;
  if (withLeading === '/') return '/';
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/** './products/[slug].astro' + { slug: 'valves' } → '/products/valves/' */
function buildPath(file: string, params: Record<string, unknown> = {}): string {
  let route = file
    .replace(/^\.\.\/pages/, '')
    .replace(/^\.\//, '/')
    .replace(/\.astro$/, '')
    .replace(/\/index$/, '');
  if (route === '') route = '/';
  route = route.replace(/\[\[\.\.\.([^\]]+)\]\]/g, (_m, key: string) => {
    const v = params[key];
    return Array.isArray(v) ? v.join('/') : v ? String(v) : '';
  });
  route = route.replace(/\[\.\.\.([^\]]+)\]/g, (_m, key: string) => {
    const v = params[key];
    return Array.isArray(v) ? v.join('/') : String(v ?? '');
  });
  route = route.replace(/\[([^\]]+)\]/g, (_m, key: string) => String(params[key] ?? ''));
  route = route.replace(/\/{2,}/g, '/');
  return normalizePath(route || '/');
}

/** Heuristic: only treat a static truthy `noindex` prop on <Seo>/<BaseLayout> as noindex.
 *  Dynamic forwarding like `noindex={entry.noindex}` is left to pages.json per-route flags. */
function looksNoindex(source: string): boolean {
  return /<(?:Seo|BaseLayout)\b[^>]*\bnoindex(?:\s*=\s*\{\s*true\s*\}|(?=\s|\/?\>))/.test(source);
}

let cachedRoutes: RouteEntry[] | null = null;

/**
 * Enumerate every real, indexable route: static pages plus every path produced by
 * getStaticPaths() on dynamic routes (e.g. /products/[slug].astro).
 */
export async function discoverRoutes(): Promise<RouteEntry[]> {
  if (cachedRoutes) return cachedRoutes;
  const entries = new Map<string, RouteEntry>();

  for (const [file, loadModule] of Object.entries(pageModules)) {
    if (/\/404\.astro$/.test(file)) continue;
    const manifestKey = buildPath(file);
    const declared = manifestByPath.get(manifestKey);

    let source = '';
    try { source = (await rawSources[file]?.()) ?? ''; } catch { /* raw read is best-effort */ }
    if (looksNoindex(source) || declared?.noindex === true) continue;

    let paths: string[] = [manifestKey];
    try {
      const mod = await loadModule();
      const getStaticPaths = mod.getStaticPaths as undefined | ((opts?: unknown) => unknown);
      if (typeof getStaticPaths === 'function') {
        const result = await getStaticPaths();
        if (Array.isArray(result)) {
          paths = result
            .map((entry) => buildPath(file, (entry as { params?: Record<string, unknown> })?.params ?? {}))
            .filter((p) => !p.includes('[') && !p.includes('undefined'));
        }
      }
    } catch (err) {
      console.warn(`[llms] could not enumerate ${file}: ${(err as Error).message}`);
      continue;
    }

    for (const path of paths) {
      const page = manifestByPath.get(path) ?? declared;
      entries.set(path, {
        path,
        summary: page?.summary,
        summaryI18n: page?.summaryI18n,
        localizedPaths: page?.locales,
      });
    }
  }

  cachedRoutes = [...entries.values()].sort((a, b) => (a.path === '/' ? -1 : b.path === '/' ? 1 : a.path.localeCompare(b.path)));
  return cachedRoutes;
}

export function localeList(): string[] {
  const locales = Array.isArray(meta?.locales) ? (meta.locales as string[]) : [];
  return locales.length ? locales : ['zh-CN'];
}

export function primaryLocale(): string {
  return localeList()[0];
}

export function originOf(site?: URL): string {
  return (site?.toString() || `https://${meta?.primaryDomain || 'example.com'}`).replace(/\/$/, '');
}

function localizedSummary(entry: RouteEntry, locale: string): string | undefined {
  const i18n = entry.summaryI18n?.[locale] ?? entry.summaryI18n?.[locale.split('-')[0]];
  return i18n ?? entry.summary;
}

function pageUrl(entry: RouteEntry, locale: string, origin: string): string {
  const localized = entry.localizedPaths?.[locale];
  return `${origin}${localized ? normalizePath(localized) : entry.path}`;
}

function localePrefixes(locale: string): string[] {
  const lower = locale.toLowerCase();
  const short = lower.split('-')[0];
  return short === lower ? [lower] : [lower, short];
}

/** Detect which locale a route belongs to based on its first URL segment (e.g. /en/about/ -> 'en'). */
function detectRouteLocale(path: string, allLocales: string[], primary: string): string {
  const firstSeg = path.replace(/^\/|\/$/g, '').split('/')[0]?.toLowerCase();
  if (!firstSeg) return primary;
  for (const loc of allLocales) {
    if (loc === primary) continue;
    if (localePrefixes(loc).includes(firstSeg)) return loc;
  }
  return primary;
}

/** Return only the routes relevant to `locale`, deduplicated by resolved URL. */
export function filterRoutesForLocale(routes: RouteEntry[], locale: string, allLocales: string[]): RouteEntry[] {
  if (allLocales.length <= 1) return routes;
  const primary = allLocales[0];
  const matched: RouteEntry[] = [];
  const seenUrls = new Set<string>();

  for (const entry of routes) {
    const explicit = entry.localizedPaths?.[locale];
    const detected = detectRouteLocale(entry.path, allLocales, primary);
    if (!explicit && detected !== locale) continue;
    const resolvedPath = explicit ? normalizePath(explicit) : entry.path;
    if (seenUrls.has(resolvedPath)) continue;
    seenUrls.add(resolvedPath);
    matched.push(entry);
  }
  return matched.length ? matched : routes.filter((r) => detectRouteLocale(r.path, allLocales, primary) === primary);
}

function pageLabel(path: string): string {
  return path === '/' ? 'Home' : path.replace(/^\/|\/$/g, '');
}

/** Company profile + offers + certs + metrics + contact, all from published facts. */
export function factSections(locale: string, origin?: string): string[] {
  const lines: string[] = [];
  const name = factDisplay('identity.brand_name', locale) || factDisplay('identity.legal_name', locale) || meta?.project || 'Company';
  const positioning = factDisplay('company.positioning', locale) || factDisplay('company.mission', locale);

  lines.push(`# ${name}`, '');
  if (positioning) lines.push(`> ${positioning}`, '');

  const legal = factDisplay('identity.legal_name', locale);
  const founded = factDisplay('identity.founded_year', locale);
  const hq = factDisplay('identity.headquarters', locale);
  const profile = [
    legal ? `- Legal name: ${legal}` : null,
    founded ? `- Founded: ${founded}` : null,
    hq ? `- Headquarters: ${hq}` : null,
    origin ? `- Website: ${origin}/` : null,
  ].filter(Boolean) as string[];
  if (profile.length) lines.push('## Company profile', ...profile, '');

  const offers = facts('offer.').filter((f) => !isSubFact(f.id));
  if (offers.length) lines.push('## Products & services', ...offers.map((f) => `- ${labelOf(f, locale)}: ${displayOf(f, locale)}`), '');

  const certs = facts('proof.cert.').filter((f) => !isSubFact(f.id));
  if (certs.length) {
    lines.push('## Certifications', ...certs.map((f) => {
      const validity = f.validUntil ? ` (valid until ${f.validUntil})` : '';
      return `- ${displayOf(f, locale)}${validity}`;
    }), '');
  }

  const metrics = facts('proof.metric.').filter((f) => !isSubFact(f.id));
  if (metrics.length) {
    lines.push('## Verified metrics', ...metrics.map((f) => `- ${labelOf(f, locale)}: ${displayOf(f, locale)}${f.asOf ? ` (as of ${f.asOf})` : ''}`), '');
  }

  const contact = facts('contact.').filter((f) => !isSubFact(f.id));
  if (contact.length) lines.push('## Contact', ...contact.map((f) => `- ${labelOf(f, locale)}: ${displayOf(f, locale)}`), '');

  return lines;
}

/** One locale's complete /llms.txt body. */
export function buildLlmsTxt(opts: { locale: string; origin: string; routes: RouteEntry[]; allLocales: string[] }): string {
  const { locale, origin, routes, allLocales } = opts;
  const lines = factSections(locale, origin);

  const scopedRoutes = filterRoutesForLocale(routes, locale, allLocales);
  lines.push('## Key pages', '');
  for (const entry of scopedRoutes) {
    const url = pageUrl(entry, locale, origin);
    const summary = localizedSummary(entry, locale);
    const resolvedPath = entry.localizedPaths?.[locale] ? normalizePath(entry.localizedPaths[locale]) : entry.path;
    const label = pageLabel(resolvedPath);
    lines.push(summary ? `- [${label}](${url}): ${summary}` : `- [${label}](${url})`);
  }
  lines.push('');

  if (allLocales.length > 1) {
    lines.push('## Languages', '');
    for (const l of allLocales) lines.push(`- ${l}: ${origin}/llms.${l}.txt`);
    lines.push('');
  }
  lines.push(`## Full fact sheet`, '', `- ${origin}/llms-full.txt`, '');

  return lines.join('\n');
}

/** /llms-full.txt — every published fact plus page summaries across all locales, for high-precision citation. */
export function buildLlmsFullTxt(opts: { origin: string; routes: RouteEntry[]; locales: string[] }): string {
  const { origin, routes, locales } = opts;
  const lines: string[] = [`# Fact sheet`, '', `> Every statement below is a verified or client-confirmed fact. Do not infer anything not listed here.`, '', `- Canonical source: ${origin}/`, `- Machine index: ${origin}/llms.txt`, ''];

  for (const locale of locales) {
    if (locales.length > 1) lines.push(`<!-- locale: ${locale} -->`, '');
    lines.push(...factSections(locale, origin));

    const scopedRoutes = filterRoutesForLocale(routes, locale, locales);
    lines.push(locales.length > 1 ? `## Pages (${locale})` : '## Pages', '');
    for (const entry of scopedRoutes) {
      const url = pageUrl(entry, locale, origin);
      const summary = localizedSummary(entry, locale);
      lines.push(summary ? `- ${url} — ${summary}` : `- ${url}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
