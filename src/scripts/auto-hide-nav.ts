const DIRECTION_THRESHOLD = 4;
const TOP_OFFSET = 8;

export function initAutoHideNav() {
  const navbar = document.querySelector<HTMLElement>('[data-auto-hide-nav]');

  if (!navbar || navbar.dataset.autoHideReady === 'true') return;

  navbar.dataset.autoHideReady = 'true';

  let lastY = window.scrollY;
  let hidden = false;
  let ticking = false;

  const setHidden = (value: boolean) => {
    if (hidden === value) return;

    hidden = value;
    navbar.classList.toggle('is-hidden', value);
  };

  const isMenuOpen = () =>
    document
      .querySelector<HTMLButtonElement>('[data-nav-toggle]')
      ?.getAttribute('aria-expanded') === 'true';

  const update = () => {
    const y = window.scrollY;
    const delta = y - lastY;

    lastY = y;

    if (isMenuOpen()) {
      setHidden(false);
      return;
    }

    if (y <= TOP_OFFSET || delta > DIRECTION_THRESHOLD) {
      setHidden(false);
    } else if (delta < -DIRECTION_THRESHOLD) {
      setHidden(true);
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;

      ticking = true;
      window.requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    },
    { passive: true },
  );
}
