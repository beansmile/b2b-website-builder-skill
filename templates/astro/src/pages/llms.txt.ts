// Generates /llms.txt at build time from published facts (company.json), the real route set
// (static pages + every getStaticPaths() path on dynamic routes), and the optional
// src/data/pages.json manifest (per-page summaries, per-locale URLs, noindex opt-out).
import type { APIRoute } from 'astro';
import { buildLlmsTxt, discoverRoutes, localeList, originOf, primaryLocale } from '../lib/llms';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  const origin = originOf(site);
  const locales = localeList();
  const routes = await discoverRoutes();

  const body = buildLlmsTxt({ locale: primaryLocale(), origin, routes, allLocales: locales });

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
