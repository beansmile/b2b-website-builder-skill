/**
 * Cloudflare Worker: RFQ / contact form endpoint for a static Astro site.
 *
 * Deploy alongside the static assets (see references/07-deploy-cloudflare.md §5).
 * Static files are served by the assets binding; only /api/* reaches this Worker.
 *
 * Required secrets (set with `npx wrangler secret put <NAME>`, never commit them):
 *   TURNSTILE_SECRET_KEY   Cloudflare Turnstile secret key
 *   NOTIFY_WEBHOOK_URL     Feishu / DingTalk / Slack incoming webhook
 * Optional:
 *   ALLOWED_ORIGIN         defaults to the request origin's site (see below)
 *   NOTIFY_WEBHOOK_FORMAT  'feishu' | 'dingtalk' | 'slack' (auto-detected from URL if omitted)
 *
 * Bindings (wrangler.jsonc):
 *   { "binding": "RFQ_RATE_LIMIT", "id": "<kv-namespace-id>" }   // optional but recommended
 */

export interface Env {
  TURNSTILE_SECRET_KEY: string;
  NOTIFY_WEBHOOK_URL: string;
  ALLOWED_ORIGIN?: string;
  NOTIFY_WEBHOOK_FORMAT?: 'feishu' | 'dingtalk' | 'slack';
  RFQ_RATE_LIMIT?: KVNamespace;
  ASSETS?: Fetcher;
}

const MAX_BODY_BYTES = 16 * 1024;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_S = 600;

/** Fields the form may send. Anything else is dropped. */
const ALLOWED_FIELDS = new Set([
  'name', 'company', 'email', 'phone', 'product', 'quantity', 'message', 'locale', 'consent',
]);

const REQUIRED_FIELDS = ['name', 'email', 'message'];
const CONSENT_VALUES = new Set(['on', 'true', '1', 'yes']);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders },
  });
}

/**
 * Same-origin by default. The form is served from the same Worker, so an Origin header that
 * matches the request URL's origin is accepted; ALLOWED_ORIGIN overrides for split setups.
 */
function corsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') || '';
  const reqOrigin = new URL(request.url).origin;
  const allowed = env.ALLOWED_ORIGIN || reqOrigin;
  const headers: Record<string, string> = { Vary: 'Origin' };
  if (origin && origin === allowed) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Max-Age'] = '86400';
  }
  return headers;
}

async function verifyTurnstile(token: string, remoteip: string | null, env: Env): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) return false;
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET_KEY);
  form.append('response', token);
  if (remoteip) form.append('remoteip', remoteip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

async function rateLimited(request: Request, env: Env): Promise<boolean> {
  if (!env.RFQ_RATE_LIMIT) return false;
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = `rfq:${ip}`;
  const current = Number(await env.RFQ_RATE_LIMIT.get(key)) || 0;
  if (current >= RATE_LIMIT_MAX) return true;
  await env.RFQ_RATE_LIMIT.put(key, String(current + 1), { expirationTtl: RATE_LIMIT_WINDOW_S });
  return false;
}

function clean(value: FormDataEntryValue | null, max = 2000): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\u0000/g, '').trim().slice(0, max);
}

function buildNotification(data: Record<string, string>, meta: { submittedAt: string; locale: string; consentAt: string }): string {
  const lines = [
    '新询价 / New RFQ',
    `时间: ${meta.submittedAt}`,
    `姓名: ${data.name || '-'}`,
    `公司: ${data.company || '-'}`,
    `邮箱: ${data.email || '-'}`,
    `电话: ${data.phone || '-'}`,
    `产品: ${data.product || '-'}`,
    `数量: ${data.quantity || '-'}`,
    `语言: ${meta.locale || '-'}`,
    `隐私同意: 是 (${meta.consentAt})`,
    '',
    '需求:',
    data.message || '-',
  ];
  return lines.join('\n');
}

/** Format webhook JSON for Feishu/Lark, DingTalk, or Slack (auto-detected by URL host unless overridden). */
function buildWebhookPayload(webhookUrl: string, text: string, format?: Env['NOTIFY_WEBHOOK_FORMAT']): Record<string, unknown> {
  const kind = format ?? (/dingtalk\.com/i.test(webhookUrl) ? 'dingtalk' : /hooks\.slack\.com/i.test(webhookUrl) ? 'slack' : 'feishu');
  if (kind === 'dingtalk') return { msgtype: 'text', text: { content: text } };
  if (kind === 'slack') return { text };
  return { msg_type: 'text', content: { text } };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const cors = corsHeaders(request, env);

    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405, cors);

    const contentLength = Number(request.headers.get('Content-Length') || 0);
    if (contentLength > MAX_BODY_BYTES) return json({ ok: false, error: 'payload_too_large' }, 413, cors);

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return json({ ok: false, error: 'invalid_form' }, 400, cors);
    }

    // Honeypot: real users never fill a hidden field. Pretend success so bots do not retry.
    if (clean(form.get('website'))) return json({ ok: true }, 200, cors);

    const token = clean(form.get('cf-turnstile-response'), 4096);
    if (!token) return json({ ok: false, error: 'turnstile_missing' }, 400, cors);
    const human = await verifyTurnstile(token, request.headers.get('CF-Connecting-IP'), env);
    if (!human) return json({ ok: false, error: 'turnstile_failed' }, 403, cors);

    if (await rateLimited(request, env)) return json({ ok: false, error: 'rate_limited' }, 429, cors);

    const data: Record<string, string> = {};
    for (const [key, value] of form.entries()) {
      if (!ALLOWED_FIELDS.has(key)) continue;
      data[key] = clean(value);
    }

    for (const field of REQUIRED_FIELDS) {
      if (!data[field]) return json({ ok: false, error: `missing_${field}` }, 400, cors);
    }
    if (!EMAIL_RE.test(data.email)) return json({ ok: false, error: 'invalid_email' }, 400, cors);

    // Consent is required and must be recorded: the checkbox is a legal basis for processing,
    // not a UI decoration. Reject submissions that did not check it.
    const consentGiven = CONSENT_VALUES.has((data.consent || '').toLowerCase());
    if (!consentGiven) return json({ ok: false, error: 'missing_consent' }, 400, cors);

    const submittedAt = new Date().toISOString();
    const meta = { submittedAt, locale: data.locale || 'zh-CN', consentAt: submittedAt };
    const text = buildNotification(data, meta);

    try {
      const payload = buildWebhookPayload(env.NOTIFY_WEBHOOK_URL, text, env.NOTIFY_WEBHOOK_FORMAT);
      const res = await fetch(env.NOTIFY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
    } catch (err) {
      console.error('notify failed', err);
      // Do not leak the failure reason to the visitor; log it and return a generic error.
      return json({ ok: false, error: 'notify_failed' }, 502, cors);
    }

    return json({ ok: true }, 200, cors);
  },
};
