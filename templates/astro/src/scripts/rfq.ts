// Progressive enhancement for the RFQ form: submits to the Worker at /api/rfq,
// shows inline errors, and falls back to a normal POST when JS is unavailable.
const form = document.querySelector<HTMLFormElement>('form[data-form-handler="rfq"]');
const status = document.querySelector<HTMLElement>('[data-rfq-status]');
if (form && status) {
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
        status.textContent = form.dataset.successText || '已提交，我们会尽快联系您。';
        form.reset();
      } else {
        status.dataset.state = 'error';
        status.textContent = form.dataset.errorText || '提交失败，请稍后重试或直接发送邮件。';
      }
    } catch {
      status.dataset.state = 'error';
      status.textContent = form.dataset.errorText || '提交失败，请稍后重试或直接发送邮件。';
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
