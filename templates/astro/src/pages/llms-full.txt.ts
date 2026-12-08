// Generates /llms-full.txt — the complete verified fact sheet in plain Markdown.
// Parameter-dense B2B sites need this: AI engines can quote specs, cert numbers and
// validity dates verbatim instead of guessing from a short index.
import type { APIRoute } from 'astro';
import { buildLlmsFullTxt, discoverRoutes, localeList, originOf } from '../lib/llms';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const origin = originOf(site);
  const routes = await discoverRoutes();
  const body = buildLlmsFullTxt({ origin, routes, locales: localeList() });

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
