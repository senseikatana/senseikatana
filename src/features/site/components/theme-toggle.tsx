import { Moon, Sun } from 'lucide-react';
import { cn } from '@/features/core/lib/utils';
import { interpolate, useTranslations } from '@/features/core/i18n';
import type { Theme } from '@/features/site/lib/theme';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
  variant?: 'icon' | 'row';
  testId?: string;
  locale?: string;
}

/**
 * The sun/moon control. The icon shows what you will get; the row variant
 * adds a labelled switch for the mobile menu.
 */
export function ThemeToggle({
  theme,
  onToggle,
  variant = 'icon',
  testId = 'theme-toggle',
  locale = 'en',
}: ThemeToggleProps) {
  const t = useTranslations(locale);
  const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
  const nextThemeLabel = nextTheme === 'light' ? t.ui.light : t.ui.dark;
  const label = interpolate(t.ui.themeSwitch, { theme: nextThemeLabel });
  const Icon = nextTheme === 'light' ? Sun : Moon;

  if (variant === 'row') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        data-testid={testId}
        className="theme-toggle theme-toggle--row"
      >
        <span className="theme-toggle__label">
          <Icon className="icon theme-toggle__label-icon" aria-hidden="true" />
          <span className="theme-toggle__label-text">{label}</span>
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'theme-toggle__switch',
            theme === 'dark' ? 'theme-toggle__switch--on' : 'theme-toggle__switch--off',
          )}
        >
          <span
            className={cn(
              'theme-toggle__knob',
              theme === 'dark' ? 'theme-toggle__knob--on' : 'theme-toggle__knob--off',
            )}
          />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      data-testid={testId}
      className="theme-toggle"
    >
      <Icon className="icon theme-toggle__icon" aria-hidden="true" />
    </button>
  );
}
