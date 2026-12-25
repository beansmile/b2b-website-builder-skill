// Buyer-path events for GA4 / GTM. With no analytics configured this only fills an unused array.
declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}

export function track(event: string, params: Record<string, string> = {}): void {
  // gtag.js ignores plain {event} objects, GTM needs them: use whichever is on the page.
  if (typeof window.gtag === 'function' && document.querySelector('[data-analytics="ga4"]')) window.gtag('event', event, params);
  else (window.dataLayer ??= []).push({ event, ...params });
}

document.addEventListener('click', (e) => {
  const link = (e.target as Element | null)?.closest?.('a[href]');
  if (!link) return;
  const href = link.getAttribute('href') ?? '';
  const source_page = location.pathname;
  if (href.startsWith('https://wa.me/')) track('whatsapp_click', { source_page });
  else if (href.startsWith('mailto:')) track('email_click', { source_page });
  if (link.matches('[data-catalog-download]') || /\.pdf($|\?)/i.test(href)) track('catalog_download', { source_page, file: href });
  if (link.matches('[data-rfq-cta]')) track('rfq_cta_click', { source_page });
});
