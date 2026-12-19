import { useEffect, useRef, useState } from 'react';
import { Link } from '@/components/link';
import { ChevronDown, Menu, X } from 'lucide-react';
import { SkMark } from '@/components/sk-mark';
import { SocialLinks } from '@/components/social-links';
import { ThemeToggle } from '@/components/theme-toggle';
import { useTheme } from '@/hooks/use-theme';
import { profile } from '@/lib/portfolio-data';

const links = [
  { label: 'Works', href: '/works', id: 'work' },
  { label: 'Services', href: '/services', id: 'services' },
  { label: 'About', href: '/about', id: 'about' },
  { label: 'Contact', href: '/contact', id: 'contact' },
];

interface NavChild {
  label: string;
  href: string;
}

interface NavItem {
  label: string;
  href: string;
  testId: string;
  mobileTestId: string;
  current?: 'location' | 'page';
  children?: NavChild[];
}

interface SiteHeaderProps {
  /** The current route, passed from the Astro page (`Astro.url.pathname`). */
  pathname?: string;
}

export function SiteHeader({ pathname: rawPathname = '/' }: SiteHeaderProps) {
  const pathname =
    rawPathname
      .replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '') || '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const active =
    pathname === '/works' || pathname.startsWith('/works/') || pathname.startsWith('/work/')
      ? 'work'
      : pathname === '/services' || pathname.startsWith('/services/')
        ? 'services'
        : pathname === '/about'
          ? 'about'
          : pathname === '/contact'
            ? 'contact'
            : '';
  const onAffiliate = pathname === '/affiliate' || pathname.startsWith('/affiliate/');
  const { theme, toggleTheme } = useTheme();
  const closeMenu = () => setMenuOpen(false);

  const navItems: NavItem[] = [
    ...links.map((link) => ({
      label: link.label,
      href: link.href,
      testId: `nav-link-${link.label.toLowerCase()}`,
      mobileTestId: `mobile-nav-link-${link.label.toLowerCase()}`,
      current: active === link.id ? ('page' as const) : undefined,
    })),
    {
      label: 'Affiliate',
      href: '/affiliate',
      testId: 'nav-link-affiliate',
      mobileTestId: 'mobile-nav-link-affiliate',
      current: onAffiliate ? ('page' as const) : undefined,
      children: [
        { label: 'Overview', href: '/affiliate' },
        { label: 'Recommended products', href: '/affiliate/products' },
        { label: 'How I choose', href: '/affiliate/why' },
        { label: 'FAQ', href: '/affiliate/faq' },
      ],
    },
  ];

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/90 backdrop-blur-md lg:sticky lg:inset-x-auto lg:bottom-auto lg:top-0 lg:border-b lg:border-t-0 lg:bg-background/85">
      <div className="page-shell flex h-16 items-center justify-between gap-3 lg:grid lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)]">
        <a
          href="/"
          data-testid="nav-logo"
          aria-label={`${profile.name} — ${profile.brand}, home`}
          className="flex shrink-0 items-center gap-2.5 justify-self-start"
        >
          <SkMark className="h-7 w-auto shrink-0" />
          <span className="font-mono text-[0.7rem] font-medium lowercase tracking-[0.18em] text-foreground">
            {profile.brand.toLowerCase()}
          </span>
        </a>

        <nav aria-label="Primary" className="hidden justify-self-center lg:block">
          <ul className="code-nav">
            {navItems.map((item) => (
              <li key={item.label} className={item.children ? 'group relative' : undefined}>
                <Link
                  to={item.href}
                  data-testid={item.testId}
                  aria-current={item.current}
                  aria-haspopup={item.children ? 'menu' : undefined}
                  className="inline-flex items-center gap-1 py-1"
                >
                  <span>{item.label}</span>
                  {item.children ? (
                    <ChevronDown
                      className="size-3 text-muted-foreground transition-transform duration-150 group-hover:rotate-180 group-focus-within:rotate-180"
                      aria-hidden="true"
                    />
                  ) : null}
                </Link>
                {item.children ? (
                  <div className="invisible pointer-events-none absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2 opacity-0 transition duration-150 group-hover:visible group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:opacity-100">
                    <ul
                      role="menu"
                      className="min-w-56 rounded-lg border border-border bg-background p-1.5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)]"
                    >
                      {item.children.map((child) => (
                        <li key={child.href} role="none">
                          <Link
                            to={child.href}
                            role="menuitem"
                            data-testid={`nav-affiliate-${child.label.toLowerCase().replace(/[^a-z]+/g, '-')}`}
                            className="block rounded-md px-3 py-2 text-[0.68rem] font-medium uppercase tracking-[0.08em] text-foreground transition-colors hover:bg-surface-2 hover:text-primary"
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 justify-self-end md:gap-2">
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
            className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-foreground transition-colors hover:bg-surface-2 lg:hidden"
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
          className="animate-rise-in absolute inset-x-0 bottom-full max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-border/80 bg-background shadow-[0_-24px_50px_-35px_rgba(0,0,0,0.6)] lg:hidden"
        >
          <div className="page-shell py-4">
            <nav aria-label="Mobile">
              <ul className="code-nav code-nav--stack">
                {navItems.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.href}
                      onClick={closeMenu}
                      data-testid={item.mobileTestId}
                      aria-current={item.current}
                    >
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <ThemeToggle
              variant="row"
              theme={theme}
              onToggle={toggleTheme}
              testId="theme-toggle-menu"
            />
            <div className="flex items-center justify-between gap-4 pt-4">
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
