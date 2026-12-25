/**
 * Cloudflare Worker: RFQ / contact form endpoint for a static Astro site.
 *
 * Deploy alongside the static assets (see references/07-deploy-cloudflare.md §5).
 * Static files are served by the assets binding; only /api/* reaches this Worker.
 *
 * Required secrets (set with `npx wrangler secret put <NAME>`, never commit them):
 *   TURNSTILE_SECRET_KEY   Cloudflare Turnstile secret key
 * At least one delivery channel:
 *   RESEND_API_KEY + RFQ_EMAIL_TO + RFQ_EMAIL_FROM   email with the drawings attached (recommended).
 *                          RFQ_EMAIL_FROM must be on a domain verified at resend.com;
 *                          RFQ_EMAIL_TO may be a comma-separated list. The two addresses are plain vars.
 *   NOTIFY_WEBHOOK_URL     Feishu / DingTalk / Slack incoming webhook (text only, no files)
 * Optional:
 *   MAX_ATTACHMENT_MB      defaults to 10; keep equal to rfq.maxAttachmentMb in src/data/site.json
 *   ALLOWED_ORIGIN         defaults to the request origin's site (see below)
 *   NOTIFY_WEBHOOK_FORMAT  'feishu' | 'dingtalk' | 'slack' (auto-detected from URL if omitted)
 *
 * Bindings (wrangler.jsonc):
 *   { "binding": "RFQ_RATE_LIMIT", "id": "<kv-namespace-id>" }   // optional but recommended
 *   r2_buckets: { "binding": "RFQ_FILES", "bucket_name": "<private-bucket>" }  // keeps drawings when email is not used
 */

// Minimal binding shapes, so the project type-checks without @cloudflare/workers-types.
interface RateLimitKV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}
interface FileBucket {
  put(key: string, value: ReadableStream | ArrayBuffer, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
}
interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  TURNSTILE_SECRET_KEY: string;
  NOTIFY_WEBHOOK_URL?: string;
  RESEND_API_KEY?: string;
  RFQ_EMAIL_TO?: string;
  RFQ_EMAIL_FROM?: string;
  MAX_ATTACHMENT_MB?: string;
  RFQ_FILES?: FileBucket;
  ALLOWED_ORIGIN?: string;
  NOTIFY_WEBHOOK_FORMAT?: 'feishu' | 'dingtalk' | 'slack';
  RFQ_RATE_LIMIT?: RateLimitKV;
  ASSETS?: AssetFetcher;
}

const MAX_TEXT_BYTES = 64 * 1024;
const MAX_FILES = 10;
/** Drawings, documents and images only. No HTML, SVG or executables. */
const FILE_EXT_RE = /\.(pdf|dwg|dxf|step|stp|igs|iges|stl|x_t|sldprt|jpe?g|png|webp|zip|xlsx?|csv|docx?)$/i;
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_S = 600;

/** Fields the form may send. Anything else is dropped. */
const ALLOWED_FIELDS = new Set([
  'name', 'company', 'email', 'phone', 'product', 'quantity', 'message', 'locale', 'consent',
  'country', 'inquiry_type', 'source_page',
]);

const REQUIRED_FIELDS = ['name', 'email', 'country', 'message'];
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

function buildNotification(data: Record<string, string>, meta: { submittedAt: string; locale: string; consentAt: string }, files: string[]): string {
  const lines = [
    '新询价 / New RFQ',
    `时间: ${meta.submittedAt}`,
    `姓名: ${data.name || '-'}`,
    `公司: ${data.company || '-'}`,
    `邮箱: ${data.email || '-'}`,
    `电话: ${data.phone || '-'}`,
    `国家: ${data.country || '-'}`,
    `类型: ${data.inquiry_type || '-'}`,
    `产品: ${data.product || '-'}`,
    `数量: ${data.quantity || '-'}`,
    `语言: ${meta.locale || '-'}`,
    `来源页: ${data.source_page || '-'}`,
    `附件: ${files.length ? files.join('; ') : '-'}`,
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

const safeName = (name: string) => name.replace(/[^\p{L}\p{N}._ -]/gu, '_').slice(-120);

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

async function sendEmail(env: Env, data: Record<string, string>, text: string, files: File[]): Promise<void> {
  const subject = `RFQ: ${data.product || data.inquiry_type || 'inquiry'} - ${data.company || data.name} (${data.country})`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.RFQ_EMAIL_FROM,
      to: env.RFQ_EMAIL_TO!.split(',').map((a) => a.trim()).filter(Boolean),
      reply_to: data.email,
      subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 200),
      text,
      attachments: await Promise.all(files.map(async (f) => ({ filename: safeName(f.name), content: toBase64(await f.arrayBuffer()) }))),
    }),
  });
  if (!res.ok) throw new Error(`email ${res.status}`);
}

async function sendWebhook(env: Env, text: string): Promise<void> {
  const res = await fetch(env.NOTIFY_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildWebhookPayload(env.NOTIFY_WEBHOOK_URL!, text, env.NOTIFY_WEBHOOK_FORMAT)),
  });
  if (!res.ok) throw new Error(`webhook ${res.status}`);
  // Feishu and DingTalk answer HTTP 200 with a non-zero code when they reject a message.
  const body = (await res.json().catch(() => ({}))) as { code?: number; errcode?: number };
  if (body.code || body.errcode) throw new Error(`webhook rejected ${body.code ?? body.errcode}`);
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
    const maxFileBytes = (Number(env.MAX_ATTACHMENT_MB) || 10) * 1024 * 1024;
    if (contentLength > maxFileBytes + MAX_TEXT_BYTES) return json({ ok: false, error: 'payload_too_large' }, 413, cors);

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

    const files = (form.getAll('attachments') as unknown[]).filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length > MAX_FILES || files.reduce((n, f) => n + f.size, 0) > maxFileBytes) {
      return json({ ok: false, error: 'attachments_too_large' }, 413, cors);
    }
    if (files.some((f) => !FILE_EXT_RE.test(f.name))) return json({ ok: false, error: 'attachment_type' }, 415, cors);

    const submittedAt = new Date().toISOString();
    const meta = { submittedAt, locale: data.locale || 'en', consentAt: submittedAt };
    const canEmail = Boolean(env.RESEND_API_KEY && env.RFQ_EMAIL_TO && env.RFQ_EMAIL_FROM);
    if (!canEmail && !env.NOTIFY_WEBHOOK_URL) {
      console.error('rfq: no delivery channel configured');
      return json({ ok: false, error: 'notify_failed' }, 502, cors);
    }

    // Keep a private copy first, so a failed email does not lose the drawings.
    const fileNotes: string[] = [];
    let stored = false;
    if (files.length && env.RFQ_FILES) {
      try {
        const folder = `${submittedAt.slice(0, 10)}/${crypto.randomUUID()}`;
        for (const f of files) {
          const key = `${folder}/${safeName(f.name)}`;
          await env.RFQ_FILES.put(key, f.stream(), { httpMetadata: { contentType: 'application/octet-stream' } });
          fileNotes.push(`R2: ${key}`);
        }
        stored = true;
      } catch (err) {
        console.error('attachment storage failed', err);
      }
    }
    if (files.length && !stored) fileNotes.splice(0, fileNotes.length, ...files.map((f) => safeName(f.name)));

    // Email first: the webhook text then states truthfully whether the drawings were delivered.
    let emailed = false;
    if (canEmail) {
      try {
        await sendEmail(env, data, buildNotification(data, meta, fileNotes), files);
        emailed = true;
      } catch (err) {
        console.error('email failed', err);
      }
    }
    const filesDelivered = !files.length || stored || emailed;

    let hooked = false;
    if (env.NOTIFY_WEBHOOK_URL) {
      const notes = filesDelivered ? fileNotes : [...fileNotes, '(附件未保存，请向客户索取 / files not saved, ask the buyer)'];
      try {
        await sendWebhook(env, buildNotification(data, meta, notes));
        hooked = true;
      } catch (err) {
        console.error('webhook failed', err);
      }
    }

    // One working channel is enough; the failure reason is logged, never shown to the visitor.
    if (!emailed && !hooked) return json({ ok: false, error: 'notify_failed' }, 502, cors);
    return json({ ok: true, ...(files.length ? { attachments: filesDelivered ? 'received' : 'not_stored' } : {}) }, 200, cors);
  },
};
