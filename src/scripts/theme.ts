export type Theme = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme';

export function getTheme(): Theme {
  const value = localStorage.getItem(STORAGE_KEY);

  if (value === 'light' || value === 'dark' || value === 'system') return value;

  return 'system';
}

export function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  return theme;
}

export function applyTheme(theme: Theme) {
  const resolved = resolveTheme(theme);

  document.documentElement.classList.toggle('dark', resolved === 'dark');
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = resolved;
}

function syncThemeButtons() {
  const theme = getTheme();

  document.querySelectorAll<HTMLButtonElement>('[data-theme-value]').forEach((button) => {
    const active = button.dataset.themeValue === theme;

    button.dataset.active = String(active);
    button.setAttribute('aria-checked', String(active));
    button.querySelector<HTMLElement>('[data-theme-check]')?.classList.toggle('hidden', !active);
  });
}

export function initThemeSwitcher() {
  applyTheme(getTheme());
  syncThemeButtons();

  document.querySelectorAll<HTMLButtonElement>('[data-theme-value]').forEach((button) => {
    if (button.dataset.themeReady === 'true') return;

    button.dataset.themeReady = 'true';

    button.addEventListener('click', () => {
      const value = button.dataset.themeValue;

      if (value !== 'light' && value !== 'dark' && value !== 'system') return;

      localStorage.setItem(STORAGE_KEY, value);
      applyTheme(value);
      syncThemeButtons();

      const root = button.closest<HTMLElement>('[data-dropdown]');
      const menu = root?.querySelector<HTMLElement>('[data-dropdown-menu]');
      const trigger = root?.querySelector<HTMLButtonElement>('[data-dropdown-trigger]');

      if (menu) menu.hidden = true;
      trigger?.setAttribute('aria-expanded', 'false');
      trigger?.focus();
    });
  });

  if (document.documentElement.dataset.themeListener !== 'true') {
    document.documentElement.dataset.themeListener = 'true';

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (getTheme() === 'system') applyTheme('system');
    });
  }
}
