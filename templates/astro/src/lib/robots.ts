// Builds /robots.txt at build time so the deployed file never contains a placeholder domain.
//
// Policy is explicit and editable in src/data/robots.json (copy robots.template.json):
//   - search engines: always allowed (they are the discovery layer)
//   - AI search / citation crawlers: allowed by default (GEO goal)
//   - AI training crawlers: DISALLOWED by default — this is a client decision, not a default.
//     Set "allowAiTraining": true only after the client explicitly agrees.
import { meta } from './facts';

export interface RobotsRule {
  userAgent: string;
  allow?: string[];
  disallow?: string[];
}

export interface RobotsPolicy {
  /** Allow crawlers that collect content for model training. Default false. */
  allowAiTraining?: boolean;
  /**
   * Google-Extended controls Gemini training AND grounding (Gemini quoting this site). The two cannot
   * be separated, so it needs its own client decision. It does not affect Google Search ranking.
   * Default: follows allowAiTraining, i.e. blocked until the client agrees.
   */
  allowGeminiGrounding?: boolean;
  /** Allow AI search/citation crawlers (OAI-SearchBot, PerplexityBot, Claude-SearchBot, Bytespider…). Default true. */
  allowAiSearch?: boolean;
  /** Paths disallowed for every allowed group. Default ['/api/']. */
  disallow?: string[];
  /** Additional groups appended verbatim (client/CRM/legacy rules). */
  extraRules?: RobotsRule[];
}

const SEARCH_BOTS = ['Googlebot', 'Bingbot', 'Baiduspider', 'DuckDuckBot', 'YandexBot'];
const AI_SEARCH_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Perplexity-User',
  'Claude-SearchBot',
  'Claude-User',
  'Bytespider',
];
const AI_TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'anthropic-ai',
  'CCBot',
  'Meta-ExternalAgent',
  'Applebot-Extended',
  'cohere-ai',
];

const DEFAULTS: Required<Pick<RobotsPolicy, 'allowAiTraining' | 'allowAiSearch' | 'disallow'>> = {
  allowAiTraining: false,
  allowAiSearch: true,
  disallow: ['/api/'],
};

function group(userAgents: string[], allowed: boolean, disallow: string[]): string[] {
  const lines: string[] = [];
  for (const ua of userAgents) lines.push(`User-agent: ${ua}`);
  if (allowed) {
    lines.push('Allow: /');
    for (const p of disallow) lines.push(`Disallow: ${p}`);
  } else {
    lines.push('Disallow: /');
  }
  lines.push('');
  return lines;
}

export function buildRobotsTxt(opts: { origin?: string; policy?: RobotsPolicy } = {}): string {
  const policy = opts.policy ?? {};
  const disallow = policy.disallow ?? DEFAULTS.disallow;
  const allowAiSearch = policy.allowAiSearch ?? DEFAULTS.allowAiSearch;
  const allowAiTraining = policy.allowAiTraining ?? DEFAULTS.allowAiTraining;

  const allowGemini = policy.allowGeminiGrounding ?? allowAiTraining;

  const lines: string[] = [];
  lines.push(...group(['*'], true, disallow));
  lines.push(...group(SEARCH_BOTS, true, disallow));
  lines.push(...group(AI_SEARCH_BOTS, allowAiSearch, disallow));
  lines.push(...group(AI_TRAINING_BOTS, allowAiTraining, disallow));
  lines.push(...group(['Google-Extended'], allowGemini, disallow));

  for (const rule of policy.extraRules ?? []) {
    if (!rule?.userAgent) continue;
    lines.push(`User-agent: ${rule.userAgent}`);
    for (const p of rule.allow ?? []) lines.push(`Allow: ${p}`);
    for (const p of rule.disallow ?? []) lines.push(`Disallow: ${p}`);
    lines.push('');
  }

  if (opts.origin) {
    lines.push(`Sitemap: ${opts.origin}/sitemap-index.xml`);
    lines.push(`# AI citation index: ${opts.origin}/llms.txt`);
  }
  return `${lines.join('\n').trim()}\n`;
}

/** Origin for robots.txt: explicit site config first, then facts.meta.primaryDomain. */
export function robotsOrigin(site?: URL): string | undefined {
  if (site) return site.toString().replace(/\/$/, '');
  const domain = typeof meta?.primaryDomain === 'string' ? meta.primaryDomain.trim() : '';
  if (!domain) return undefined;
  // Never advertise a placeholder origin in a deployed robots.txt.
  if (/example\.(com|org|net)$|\.example$/i.test(domain.replace(/^https?:\/\//, '').replace(/\/$/, ''))) {
    return undefined;
  }
  return `https://${domain.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
}
