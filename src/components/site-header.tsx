import { useEffect, useRef, useState } from 'react';
import { Link } from '@/components/link';
import { Menu, X } from 'lucide-react';
import { SocialLinks } from '@/components/social-links';
import { ThemeToggle } from '@/components/theme-toggle';
import { useActiveSection } from '@/hooks/use-active-section';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';

const links = [
  { label: 'Work', id: 'work' },
  { label: 'About', id: 'about' },
  { label: 'Stack', id: 'stack' },
  { label: 'Experience', id: 'experience' },
  { label: 'Contact', id: 'contact' },
];

const sectionIds = links.map((link) => link.id);

interface SiteHeaderProps {
  /** The current route, passed from the Astro page (`Astro.url.pathname`). */
  pathname?: string;
}

export function SiteHeader({ pathname: rawPathname = '/' }: SiteHeaderProps) {
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/+$/, '') : rawPathname;
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const detected = useActiveSection(sectionIds);
  const active = pathname.startsWith('/work/') ? 'work' : detected;
  const onBlog = pathname === '/blog' || pathname.startsWith('/blog/');
  const onAffiliate = pathname === '/affiliate';
  const { theme, toggleTheme } = useTheme();
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="page-shell flex h-16 items-center justify-between gap-3">
        <a href="#top" data-testid="nav-logo" className="flex shrink-0 items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xs border border-primary/35 bg-primary/10 font-display text-[0.7rem] font-extrabold tracking-tight text-primary">
            MO
          </span>
          <span className="hidden font-mono text-[0.65rem] uppercase tracking-[0.22em] text-muted-foreground lg:inline">
            mara okafor
          </span>
        </a>

        <nav aria-label="Primary" className="hidden min-w-0 md:block">
          <ul className="flex items-center gap-1">
            {links.map((link) => {
              const isActive = active === link.id;
              return (
                <li key={link.id}>
                  <Link
                    to={`/#${link.id}`}
                    data-testid={`nav-link-${link.label.toLowerCase()}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                      'block whitespace-nowrap rounded-full px-3 py-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] transition-colors',
                      isActive
                        ? 'bg-surface-2 text-foreground'
                        : 'text-muted-foreground hover:bg-surface-2/60 hover:text-foreground',
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                to="/blog"
                data-testid="nav-link-writing"
                aria-current={onBlog ? 'page' : undefined}
                className={cn(
                  'block whitespace-nowrap rounded-full px-3 py-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] transition-colors',
                  onBlog
                    ? 'bg-surface-2 text-foreground'
                    : 'text-muted-foreground hover:bg-surface-2/60 hover:text-foreground',
                )}
              >
                Writing
              </Link>
            </li>
            <li>
              <Link
                to="/affiliate"
                data-testid="nav-link-affiliate"
                aria-current={onAffiliate ? 'page' : undefined}
                className={cn(
                  'block whitespace-nowrap rounded-full px-3 py-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] transition-colors',
                  onAffiliate
                    ? 'bg-surface-2 text-foreground'
                    : 'text-muted-foreground hover:bg-surface-2/60 hover:text-foreground',
                )}
              >
                Affiliate
              </Link>
            </li>
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <div className="hidden md:block">
            <SocialLinks />
          </div>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            data-testid="nav-menu-toggle"
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-foreground transition-colors hover:bg-surface-2 md:hidden"
          >
            {menuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <span className="sr-only" role="status" aria-live="polite">
          {theme === 'dark' ? 'Dark theme applied' : 'Light theme applied'}
        </span>
      </div>

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="animate-fade-in border-t border-border/80 bg-background/95 backdrop-blur-md md:hidden"
        >
          <div className="page-shell py-2">
            <nav aria-label="Mobile">
              <ul>
                {links.map((link) => {
                  const isActive = active === link.id;
                  return (
                    <li key={link.id}>
                      <Link
                        to={`/#${link.id}`}
                        onClick={closeMenu}
                        data-testid={`mobile-nav-link-${link.label.toLowerCase()}`}
                        aria-current={isActive ? 'location' : undefined}
                        className={cn(
                          'flex items-center justify-between border-b border-border/60 py-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em]',
                          isActive ? 'text-foreground' : 'text-muted-foreground',
                        )}
                      >
                        {link.label}
                        <span aria-hidden="true" className="text-primary">
                          {isActive ? '●' : '○'}
                        </span>
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    to="/blog"
                    onClick={closeMenu}
                    data-testid="mobile-nav-link-writing"
                    aria-current={onBlog ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between border-b border-border/60 py-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em]',
                      onBlog ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    Writing
                    <span aria-hidden="true" className="text-primary">
                      {onBlog ? '●' : '○'}
                    </span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/affiliate"
                    onClick={closeMenu}
                    data-testid="mobile-nav-link-affiliate"
                    aria-current={onAffiliate ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between border-b border-border/60 py-3.5 font-mono text-[0.7rem] uppercase tracking-[0.16em]',
                      onAffiliate ? 'text-foreground' : 'text-muted-foreground',
                    )}
                  >
                    Affiliate
                    <span aria-hidden="true" className="text-primary">
                      {onAffiliate ? '●' : '○'}
                    </span>
                  </Link>
                </li>
              </ul>
            </nav>
            <ThemeToggle
              variant="row"
              theme={theme}
              onToggle={toggleTheme}
              testId="theme-toggle-menu"
            />
            <div className="flex items-center justify-between gap-4 py-4">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground">
                elsewhere
              </p>
              <SocialLinks />
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
