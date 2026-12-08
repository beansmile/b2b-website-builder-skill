import company from '../data/company.json';

export type FactDisplay = string | Record<string, string>;

export type PublishedFact = {
  id: string;
  category: string;
  label: string;
  value: unknown;
  display: FactDisplay;
  status: 'verified' | 'client_confirmed';
  asOf?: string;
  validUntil?: string;
};

const byId = new Map<string, PublishedFact>(
  (company.facts as PublishedFact[]).map((f) => [f.id, f]),
);

/** Resolve a fact's display string for a given locale (e.g. 'zh-CN', 'en'). */
export function displayOf(f: PublishedFact | undefined, locale?: string): string | undefined {
  if (!f) return undefined;
  if (typeof f.display === 'string') return f.display;
  if (locale && f.display[locale]) return f.display[locale];
  const short = locale?.split('-')[0];
  if (short) {
    const match = Object.entries(f.display).find(([k]) => k === short || k.startsWith(`${short}-`));
    if (match) return match[1];
  }
  return Object.values(f.display)[0];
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
