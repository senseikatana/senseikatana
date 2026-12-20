import type { ReactNode } from 'react';
import { Link } from '@/features/core/components/link';
import { SkMark } from '@/features/site/components/sk-mark';
import { ThemeToggle } from '@/features/site/components/theme-toggle';
import { useTheme } from '@/features/site/hooks/use-theme';
import { profile } from '@/features/site/lib/portfolio-data';

/** The private shell's header. It never links to another admin screen. */
export function AdminTopBar({ children }: { children?: ReactNode }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="page-shell flex h-16 items-center justify-between gap-3">
        <Link
          to="/"
          aria-label={`${profile.name}, home`}
          className="flex shrink-0 items-center gap-3"
        >
          <SkMark className="h-7 w-auto shrink-0" />
          <span className="hidden font-mono text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground sm:inline">
            admin
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle theme={theme} onToggle={toggleTheme} testId="admin-theme-toggle" />
          {children}
        </div>
      </div>
    </header>
  );
}
