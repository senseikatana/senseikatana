let keydownListening = false;

export function initMobileNav() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
  const nav = document.querySelector<HTMLElement>('[data-mobile-nav]');

  if (!toggle || !nav || toggle.dataset.navReady === 'true') return;

  toggle.dataset.navReady = 'true';

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.hidden = !open;
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  if (keydownListening) return;

  keydownListening = true;

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    const currentToggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
    const currentNav = document.querySelector<HTMLElement>('[data-mobile-nav]');

    if (!currentToggle || !currentNav || currentNav.hidden) return;

    currentToggle.setAttribute('aria-expanded', 'false');
    currentNav.hidden = true;
    currentToggle.focus();
  });
}
