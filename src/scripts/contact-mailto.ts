export function initContactMailto() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form][data-contact-email]');

  if (!form || form.dataset.contactReady === 'true') return;

  const email = form.dataset.contactEmail;

  if (!email) return;

  form.dataset.contactReady = 'true';

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const from = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    const subject = encodeURIComponent(document.title);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${from})`);

    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  });
}
