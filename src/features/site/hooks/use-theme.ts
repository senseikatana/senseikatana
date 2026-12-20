import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyTheme,
  resolveTheme,
  setTheme,
  THEME_STORAGE_KEY,
  watchSystemTheme,
  type Theme,
} from '@/features/site/lib/theme';

/**
 * The applied theme plus a toggle. The boot script has already put the right
 * class on <html>; this keeps React in step with it and persists new choices.
 */
export function useTheme() {
  // The server has no visitor preference; the boot script already painted the
  // right one, so start from the default and read the real theme after mount.
  const [theme, setThemeState] = useState<Theme>('dark');
  const themeRef = useRef(theme);

  useEffect(() => {
    const current = resolveTheme();
    themeRef.current = current;
    setThemeState(current);
  }, []);

  const syncTheme = useCallback((next: Theme) => {
    themeRef.current = next;
    applyTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = themeRef.current === 'dark' ? 'light' : 'dark';
    themeRef.current = next;
    setTheme(next);
    setThemeState(next);
  }, []);

  // Follow the OS only while the visitor has not made a choice.
  useEffect(() => watchSystemTheme(syncTheme), [syncTheme]);

  // Keep other tabs in step when the choice changes elsewhere.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
      syncTheme(resolveTheme());
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [syncTheme]);

  return { theme, toggleTheme };
}
