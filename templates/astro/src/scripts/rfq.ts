// Enhances the RFQ form: prefills from the query string, checks attachment size, submits to the
// Worker without leaving the page and reports the lead to analytics.
import { track } from './tracking';

declare global {
  interface Window {
    turnstile?: { reset: (widget?: Element | string) => void };
  }
}

const form = document.querySelector<HTMLFormElement>('form[data-form-handler="rfq"]');
const status = form?.querySelector<HTMLElement>('[data-rfq-status]');

if (form && status) {
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | null;
  const say = (state: 'pending' | 'success' | 'error', text = '') => {
    status.dataset.state = state;
    status.textContent = text;
  };

  const query = new URLSearchParams(location.search);
  const product = query.get('product');
  const productField = field('product');
  if (product && productField) productField.value = product.slice(0, 200);
  const type = query.get('type');
  const typeField = field('inquiry_type');
  if (type && typeField instanceof HTMLSelectElement && [...typeField.options].some((o) => o.value === type)) typeField.value = type;
  // Attribute the lead to the page that sent the buyer here, not to /contact/ itself.
  const source = field('source_page');
  if (source) {
    let from = location.pathname;
    try {
      const ref = new URL(document.referrer);
      if (ref.origin === location.origin && ref.pathname !== from) from = `${ref.pathname} → ${from}`;
    } catch { /* no referrer */ }
    source.value = from;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const files = form.querySelector<HTMLInputElement>('input[type="file"]')?.files;
    const bytes = files ? [...files].reduce((n, f) => n + f.size, 0) : 0;
    if (bytes > Number(form.dataset.maxBytes || Infinity)) {
      say('error', form.dataset.tooLargeText);
      return;
    }
    say('pending');
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submit) submit.disabled = true;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; attachments?: string };
      if (!res.ok || !data.ok) throw new Error(`rfq ${res.status}`);
      track('rfq_submit', {
        inquiry_type: typeField?.value ?? '',
        product: productField?.value ?? '',
        source_page: source?.value ?? location.pathname,
      });
      form.reset();
      say('success', data.attachments === 'not_stored' ? form.dataset.filesNotStoredText : form.dataset.successText);
    } catch {
      say('error', form.dataset.errorText);
    } finally {
      // Turnstile tokens are single use, whatever the outcome.
      const widget = form.querySelector('.cf-turnstile');
      if (widget) try { window.turnstile?.reset(widget); } catch { /* not mounted yet */ }
      if (submit) submit.disabled = false;
    }
  });
}
