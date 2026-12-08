# P6 · Cloudflare Deployment (Gated)

Default hosting target: **Cloudflare Workers (Static Assets)** using `wrangler.jsonc`
(`assets.directory = "./dist"`). Free global CDN, automatic HTTPS, atomic deploys, preview URLs.

## 1. Gate 4 — Mandatory authorization before any deploy

**Never** run `wrangler deploy`, create a Cloudflare project, or touch DNS without explicit user /
client authorization. Pause after P5 passes (0 blockers), present the authorization checklist
below, and **end the turn**:

- [ ] **Account & auth**: Which Cloudflare account owns this site? Confirm the user/client has
      signed in (`npx wrangler login` or `CLOUDFLARE_API_TOKEN` with least-privilege Workers
      Scripts + Custom Domains permissions). Never ask the user to paste tokens into chat — run
      `wrangler login` locally or set an environment variable.
- [ ] **Target & blast radius**:
      - Preview deploy (`*.workers.dev`) vs. production custom domain (`https://<domain>`)
      - Worker name (e.g. `<company>-website`)
      - Whether an existing live site at that domain will be replaced
- [ ] **DNS & SSL**: Who manages the domain's DNS? (Cloudflare DNS zone vs. external registrar
      CNAME.)
- [ ] **China mainland note (if applicable)**: If the primary audience is in mainland China, flag
      latency and ICP 备案 requirements before deploying to global Cloudflare edge.
- [ ] **RFQ endpoint (if used)**: Who owns the Turnstile site key, which webhook/channel receives
      notifications, and is that channel actually monitored? Set secrets with
      `wrangler secret put` — never paste them into chat or commit them.
- [ ] **Written go-ahead**: Record approval, target, and date in `.site-brief/decisions.md`.

## 2. Project config

Copy [templates/astro/wrangler.jsonc](../templates/astro/wrangler.jsonc) into the Astro project
root and fill `name` + `compatibility_date`.

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "acme-website",
  "compatibility_date": "2026-12-07",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page",
    "html_handling": "auto-trailing-slash"
  }
}
```

Recommended `public/_headers` (Cloudflare Static Assets supports `_headers`):
```
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

## 3. Deploy flow (only after Gate 4 approval)

1. Check auth state without mutating anything:
   ```bash
   npx wrangler whoami
   ```
   If not authenticated, instruct the user to run `npx wrangler login` (do not bypass).
2. Clean build:
   ```bash
   npm run build
   ```
3. Preview first (recommended before cutting over a live domain):
   ```bash
   npx wrangler versions upload
   ```
   Share the preview URL for final visual/client sign-off if requested.
4. Production deploy:
   ```bash
   npx wrangler deploy
   ```
5. Bind custom domain (only if authorized at Gate 4) via Cloudflare Dashboard or `routes` in
   `wrangler.jsonc`.

## 4. Post-deploy smoke check

After production deploy, run a quick live check on the deployed URL:
```bash
bash <skill>/scripts/run_verification.sh --url https://<deployed-url> \
     --facts .site-brief/facts.json --no-lighthouse --skip-external
```
Confirm: HTTP 200 on `/`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/sitemap-index.xml`,
valid HTTPS cert, and working RFQ form submission.

## 5. RFQ form endpoint (only when the client has no backend)

A static-only deploy cannot receive form submissions. If P4 chose the Cloudflare Worker option
(`references/05-build-astro.md` §4), wire it up **before** deploying — otherwise the form ships
broken and `verify_site.mjs` will flag it as a blocker.

1. Copy the Worker template into the project:
   ```bash
   cp <skill>/templates/astro/worker/rfq.ts ./worker/rfq.ts
   ```
2. Uncomment the `main` / `vars` / `kv_namespaces` block in `wrangler.jsonc`. Static assets keep
   being served by the `assets` binding; only `/api/*` reaches the Worker, so §2 and §3 stay valid.
3. Create the rate-limit namespace and set secrets (never commit secrets):
   ```bash
   npx wrangler kv namespace create RFQ_RATE_LIMIT
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put NOTIFY_WEBHOOK_URL
   ```
4. Add the Turnstile **site** key to the form markup (public, safe to commit) and the
   `cf-turnstile-response` hidden field; keep the honeypot `website` field.
5. Include `src/scripts/rfq.ts` on the contact page so submission is progressive-enhanced;
   the form must still have a real `action="/api/rfq"` so it works without JS.
6. Test end to end on the preview URL: submit a real inquiry, confirm the webhook fires, and
   confirm a second submission from the same IP is rate-limited (5 per 10 minutes).

Gate 4 additions when a Worker is involved: confirm who owns the Turnstile site, who receives
the webhook notifications, and that the notification channel is monitored — a form that posts
into an unattended Feishu group is a silent lead leak.
