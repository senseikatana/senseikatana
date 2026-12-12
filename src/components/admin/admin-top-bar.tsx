import type { ReactNode } from 'react';
import { Link } from '@/components/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { useTheme } from '@/hooks/use-theme';

/** The private shell's header. It never links to another admin screen. */
export function AdminTopBar({ children }: { children?: ReactNode }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="page-shell flex h-16 items-center justify-between gap-3">
        <Link to="/" aria-label="Mara Okafor, home" className="flex shrink-0 items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xs border border-primary/35 bg-primary/10 font-display text-[0.7rem] font-extrabold tracking-tight text-primary">
            MO
          </span>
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
