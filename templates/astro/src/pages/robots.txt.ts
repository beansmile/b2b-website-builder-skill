// Generates /robots.txt from the site origin + optional policy overrides.
// Never ships the template placeholder domain. Policy file: src/data/robots.json (optional).
import type { APIRoute } from 'astro';
import { buildRobotsTxt, robotsOrigin, type RobotsPolicy } from '../lib/robots';

export const prerender = true;

const policyModules = import.meta.glob('../data/robots.json', { eager: true, import: 'default' }) as Record<string, RobotsPolicy>;
const policy = Object.values(policyModules)[0];

export const GET: APIRoute = ({ site }) => {
  const body = buildRobotsTxt({ origin: robotsOrigin(site), policy });
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
