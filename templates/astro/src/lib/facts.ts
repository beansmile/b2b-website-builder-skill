import company from '../data/company.json';

export type FactDisplay = string | Record<string, string>;

export type PublishedFact = {
  id: string;
  category: string;
  label: string;
  labelI18n?: Record<string, string>;
  badge?: FactDisplay;
  value: unknown;
  display: FactDisplay;
  status: 'verified' | 'client_confirmed';
  asOf?: string;
  validUntil?: string;
};

const SUB_FACT_RE = /\.(issuer|number|scope|code|date|note|notes)$/;

/** True for auxiliary metadata facts (e.g. `proof.cert.iso9001.issuer`) that should not render as standalone items. */
export function isSubFact(id: string): boolean {
  return SUB_FACT_RE.test(id);
}

const byId = new Map<string, PublishedFact>(
  (company.facts as PublishedFact[]).map((f) => [f.id, f]),
);

function resolveLocalized(val: FactDisplay | undefined, locale?: string): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') return val;
  if (locale && val[locale]) return val[locale];
  const short = locale?.split('-')[0];
  if (short) {
    const match = Object.entries(val).find(([k]) => k === short || k.startsWith(`${short}-`));
    if (match) return match[1];
  }
  return Object.values(val)[0];
}

/** Resolve a fact's display string for a given locale (e.g. 'en', optional 'de', 'es', 'zh-CN'). */
export function displayOf(f: PublishedFact | undefined, locale?: string): string | undefined {
  if (!f) return undefined;
  return resolveLocalized(f.display, locale);
}

/** Resolve a localized label (falls back to f.label when labelI18n is absent). */
export function labelOf(f: PublishedFact | undefined, locale?: string): string {
  if (!f) return '';
  return resolveLocalized(f.labelI18n, locale) ?? f.label;
}

/** Resolve a compact pill/badge label for certificates or tags (never dumps a full-sentence display). */
export function badgeOf(f: PublishedFact | undefined, locale?: string): string | undefined {
  if (!f) return undefined;
  const explicit = resolveLocalized(f.badge, locale);
  if (explicit) return explicit;
  const disp = displayOf(f, locale);
  if (disp && disp.length <= 24) return disp;
  return labelOf(f, locale) || disp;
}

/** Returns the published fact or undefined. Callers must render nothing when undefined. */
export function fact(id: string): PublishedFact | undefined {
  return byId.get(id);
}

/** Convenience helper: returns the localized display string or undefined. */
export function factDisplay(id: string, locale?: string): string | undefined {
  return displayOf(byId.get(id), locale);
}

/** All published facts whose id starts with a prefix, e.g. facts('proof.cert.'). */
export function facts(prefix: string): PublishedFact[] {
  return [...byId.values()].filter((f) => f.id.startsWith(prefix));
}

/** True only if every id is published — use to hide whole sections. */
export function hasFacts(...ids: string[]): boolean {
  return ids.every((id) => byId.has(id));
}

export const meta = company.meta;
