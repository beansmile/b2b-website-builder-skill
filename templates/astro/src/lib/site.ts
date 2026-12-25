// Site behaviour config: src/data/site.json (copy site.template.json). Every key is optional.
// Company facts (email, phone, WhatsApp) never live here; they come from company.json.
export interface SiteConfig {
  analytics: { ga4Id: string; gtmId: string };
  contactDock: { enabled: boolean; showRfq: boolean; rfqHref: string };
  /** gated: true sends buyers to the RFQ form instead of linking the PDF directly. */
  catalog: { gated: boolean; href: string };
  rfq: { action: string; maxAttachmentMb: number; turnstileSiteKey: string };
}

type PartialConfig = { [K in keyof SiteConfig]?: Partial<SiteConfig[K]> };

const modules = import.meta.glob('../data/site.json', { eager: true, import: 'default' }) as Record<string, PartialConfig>;
const raw: PartialConfig = Object.values(modules)[0] ?? {};

export const site: SiteConfig = {
  analytics: { ga4Id: '', gtmId: '', ...raw.analytics },
  contactDock: { enabled: true, showRfq: true, rfqHref: '/contact/', ...raw.contactDock },
  catalog: { gated: false, href: '', ...raw.catalog },
  rfq: { action: '/api/rfq', maxAttachmentMb: 10, turnstileSiteKey: '', ...raw.rfq },
};

export const hasAnalytics = Boolean(site.analytics.ga4Id || site.analytics.gtmId);

const RTL = new Set(['ar', 'he', 'fa', 'ur']);
export const dirOf = (lang: string): 'rtl' | 'ltr' => (RTL.has(lang.toLowerCase().split('-')[0]) ? 'rtl' : 'ltr');

/** Privacy page for a locale: English lives at the root, other locales are prefixed. */
export const privacyPath = (lang: string): string => {
  const short = lang.toLowerCase().split('-')[0];
  return short === 'en' ? '/legal/privacy/' : `/${short}/legal/privacy/`;
};
