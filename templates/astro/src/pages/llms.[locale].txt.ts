// Generates /llms.<locale>.txt for every locale in company.json meta.locales,
// so a bilingual site never loses a language in its AI-readable index.
import type { APIRoute, GetStaticPaths } from 'astro';
import { buildLlmsTxt, discoverRoutes, localeList, originOf } from '../lib/llms';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = () =>
  localeList().map((locale) => ({ params: { locale } }));

export const GET: APIRoute = async ({ params, site }) => {
  const origin = originOf(site);
  const locales = localeList();
  const locale = params.locale ?? locales[0];
  const routes = await discoverRoutes();

  const body = buildLlmsTxt({ locale, origin, routes, allLocales: locales });

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
