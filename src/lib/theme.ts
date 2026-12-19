export type Theme = 'light' | 'dark';

/** Keep the key, class name and colors in sync with the boot script in index.html. */

export const THEME_STORAGE_KEY = 'sk-theme';

const THEME_COLORS: Record<Theme, string> = {
  light: 'oklch(0.965 0.012 88)',
  dark: 'oklch(0.16 0.014 225)',
};

/** The choice the visitor made, if any. Invalid or unavailable storage is ignored. */
export function getStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : null;
  } catch {
    return null;
  }
}

/** The operating system preference, read fresh on every call. */
export function getSystemTheme(): Theme {
  if (typeof window.matchMedia !== 'function') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/** A saved choice wins; otherwise follow the system. */
export function resolveTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme();
}

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private browsing or a full quota: the theme still applies for this visit.
  }
}

const TRANSITION_MS = 220;
let transitionTimer: number | undefined;

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Apply and remember a deliberate choice, crossfading colours when motion is welcome. */
export function setTheme(theme: Theme): void {
  const root = document.documentElement;
  const animate = !prefersReducedMotion();

  window.clearTimeout(transitionTimer);

  if (animate) {
    root.classList.add('theme-transition');
    // Flush the new transition rule before the colours change underneath it.
    void root.offsetWidth;
  } else {
    root.classList.remove('theme-transition');
  }

  applyTheme(theme);
  storeTheme(theme);

  if (animate) {
    transitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-transition');
    }, TRANSITION_MS + 60);
  }
}

/** Follow live OS changes only while the visitor has not chosen a side. */
export function watchSystemTheme(onChange: (theme: Theme) => void): () => void {
  if (typeof window.matchMedia !== 'function') return () => undefined;

  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const handleChange = () => {
    if (getStoredTheme() === null) onChange(media.matches ? 'dark' : 'light');
  };

  media.addEventListener('change', handleChange);
  return () => media.removeEventListener('change', handleChange);
}
