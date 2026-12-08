/**
 * site-bar.ts — Barra de navegación inspirada en jonmircha.com.
 *
 * La barra arranca pegada al borde inferior de la ventana y, en cuanto se hace
 * scroll, sube y se fija arriba (lo hace sobre todo el CSS: `translateY` entre
 * el estado de reposo y `[.is-docked]`). Aquí solo se decide cuándo está
 * "docked" y se controla el panel del menú en móvil.
 *
 * Umbrales con histéresis para no parpadear cerca del límite: sube al pasar de
 * DOCK_AT y vuelve abajo al llegar por debajo de UNDOCK_AT.
 */
const DOCK_AT = 64;
const UNDOCK_AT = 8;

let activeBar: HTMLElement | null = null;
let listening = false;
let keydownBound = false;
let ticking = false;

function setDocked(bar: HTMLElement, docked: boolean) {
  if (bar.classList.contains('is-docked') === docked) return;

  bar.classList.toggle('is-docked', docked);
}

function updateDock() {
  if (!activeBar) return;

  const y = window.scrollY;
  const docked = activeBar.classList.contains('is-docked');

  if (!docked && y > DOCK_AT) setDocked(activeBar, true);
  else if (docked && y < UNDOCK_AT) setDocked(activeBar, false);
}

function onScroll() {
  if (ticking) return;

  ticking = true;

  window.requestAnimationFrame(() => {
    updateDock();
    ticking = false;
  });
}

function bindMenu(bar: HTMLElement) {
  const toggle = bar.querySelector<HTMLButtonElement>('[data-site-bar-toggle]');
  const panel = bar.querySelector<HTMLElement>('[data-site-bar-panel]');

  if (!toggle || !panel) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    bar.classList.toggle('is-menu-open', open);
  };

  if (toggle.dataset.siteBarReady !== 'true') {
    toggle.dataset.siteBarReady = 'true';

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    panel.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).closest('a')) setOpen(false);
    });
  }

  if (!keydownBound) {
    keydownBound = true;

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;

      const openToggle = document.querySelector<HTMLButtonElement>(
        '[data-site-bar-toggle][aria-expanded="true"]',
      );

      if (!openToggle) return;

      openToggle.click();
      openToggle.focus();
    });
  }

  setOpen(false);
}

export function initSiteBar() {
  const bar = document.querySelector<HTMLElement>('[data-site-bar]');

  if (!bar) return;

  activeBar = bar;

  // Primer pintado: fija el estado sin animar la entrada desde abajo.
  bar.classList.add('is-no-transition');
  setDocked(bar, window.scrollY > DOCK_AT);
  window.requestAnimationFrame(() => bar.classList.remove('is-no-transition'));

  bindMenu(bar);

  if (listening) return;

  listening = true;
  window.addEventListener('scroll', onScroll, { passive: true });
}
