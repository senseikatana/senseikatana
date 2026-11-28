export function initDropdowns() {
  document.querySelectorAll<HTMLElement>('[data-dropdown]').forEach((root) => {
    if (root.dataset.dropdownReady === 'true') return;

    root.dataset.dropdownReady = 'true';

    const trigger = root.querySelector<HTMLButtonElement>('[data-dropdown-trigger]');
    const menu = root.querySelector<HTMLElement>('[data-dropdown-menu]');

    if (!trigger || !menu) return;

    const items = () =>
      Array.from(
        menu.querySelectorAll<HTMLElement>('[role^="menuitem"], a[href], button:not([disabled])'),
      );

    const close = (focusTrigger = false) => {
      if (menu.hidden) return;

      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');

      if (focusTrigger) trigger.focus();
    };

    const open = () => {
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      items()[0]?.focus();
    };

    trigger.addEventListener('click', () => {
      if (menu.hidden) open();
      else close(true);
    });

    document.addEventListener('click', (event) => {
      if (!root.contains(event.target as Node)) close();
    });

    root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
        return;
      }

      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

      event.preventDefault();

      const list = items();

      if (list.length === 0) return;

      const index = list.indexOf(document.activeElement as HTMLElement);
      const next =
        event.key === 'ArrowDown'
          ? (index + 1) % list.length
          : (index - 1 + list.length) % list.length;

      list[next]?.focus();
    });
  });
}
