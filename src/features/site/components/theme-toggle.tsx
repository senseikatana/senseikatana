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
        className="flex w-full items-center justify-between gap-4 border-b border-border/60 py-4 text-left"
      >
        <span className="flex min-w-0 items-center gap-2.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
          <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'relative h-6 w-11 shrink-0 rounded-full border transition-colors',
            theme === 'dark' ? 'border-primary/50 bg-primary/15' : 'border-border bg-surface-2',
          )}
        >
          <span
            className={cn(
              'absolute left-1 top-1/2 size-4 -translate-y-1/2 rounded-full bg-primary transition-transform duration-200',
              theme === 'dark' ? 'translate-x-4.5' : 'translate-x-0',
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
      className="group grid size-9 shrink-0 place-items-center rounded-full border border-border bg-surface text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
    >
      <Icon
        className="size-4 transition-transform duration-300 group-hover:rotate-12"
        aria-hidden="true"
      />
    </button>
  );
}
