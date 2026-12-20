// Progressive enhancement for the RFQ form: submits to the Worker at /api/rfq,
// shows inline errors, and falls back to a normal POST when JS is unavailable.
declare global {
  interface Window {
    turnstile?: { reset: (widget?: Element | string) => void };
  }
}

const form = document.querySelector<HTMLFormElement>('form[data-form-handler="rfq"]');
const status = document.querySelector<HTMLElement>('[data-rfq-status]');
if (form && status) {
  const resetTurnstile = () => {
    const widget = form.querySelector('.cf-turnstile');
    if (widget && window.turnstile) {
      try { window.turnstile.reset(widget); } catch { /* ignore if not mounted yet */ }
    }
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = '';
    status.dataset.state = 'pending';
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submit) submit.disabled = true;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        status.dataset.state = 'success';
        status.textContent = form.dataset.successText || 'Thank you. Your inquiry has been received.';
        form.reset();
        resetTurnstile();
      } else {
        status.dataset.state = 'error';
        status.textContent = form.dataset.errorText || 'Submission failed. Please try again or email us directly.';
        resetTurnstile();
      }
    } catch {
      status.dataset.state = 'error';
      status.textContent = form.dataset.errorText || 'Submission failed. Please try again or email us directly.';
      resetTurnstile();
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
