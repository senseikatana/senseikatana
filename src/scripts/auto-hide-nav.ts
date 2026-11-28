const DIRECTION_THRESHOLD = 4;
const TOP_OFFSET = 8;

let activeNavbar: HTMLElement | null = null;
let listening = false;
let lastY = 0;
let hidden = false;
let ticking = false;

function setHidden(value: boolean) {
  if (!activeNavbar || hidden === value) return;

  hidden = value;
  activeNavbar.classList.toggle('is-hidden', value);
}

function isMenuOpen() {
  return (
    document
      .querySelector<HTMLButtonElement>('[data-nav-toggle]')
      ?.getAttribute('aria-expanded') === 'true'
  );
}

function update() {
  if (!activeNavbar) return;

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
}

export function initAutoHideNav() {
  activeNavbar = document.querySelector<HTMLElement>('[data-auto-hide-nav]');

  if (!activeNavbar) return;

  lastY = window.scrollY;
  hidden = false;
  activeNavbar.classList.remove('is-hidden');

  if (listening) return;

  listening = true;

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
