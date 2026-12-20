import { useEffect, useRef, useState } from 'react';
import { Link } from '@/features/core/components/link';
import { ChevronDown, Menu, X } from 'lucide-react';
import { SkMark } from '@/features/site/components/sk-mark';
import { SocialLinks } from '@/features/site/components/social-links';
import { ThemeToggle } from '@/features/site/components/theme-toggle';
import { LanguageSwitcher } from '@/features/site/components/language-switcher';
import { useTheme } from '@/features/site/hooks/use-theme';
import { useHiddenBelowHero } from '@/features/site/hooks/use-hidden-below-hero';
import { getPathWithoutLocale, resolveHref, useTranslations } from '@/features/core/i18n';

type TopNavSlug = 'works' | 'services' | 'about' | 'contact';

interface NavChild {
  label: string;
  href: string;
  slug: string;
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
  /** `Astro.currentLocale`, passed down so nav labels and links localize. */
  locale?: string;
}

export function SiteHeader({ pathname: rawPathname = '/', locale = 'en' }: SiteHeaderProps) {
  const t = useTranslations(locale);
  const profile = t.profile;

  const cleanPath =
    rawPathname
      .replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '') || '/';
  const pathname = '/' + getPathWithoutLocale(cleanPath);

  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const active =
    pathname === '/works' || pathname.startsWith('/works/') || pathname.startsWith('/work/')
      ? 'works'
      : pathname === '/services' || pathname.startsWith('/services/')
        ? 'services'
        : pathname === '/about'
          ? 'about'
          : pathname === '/contact'
            ? 'contact'
            : '';
  const onAffiliate = pathname === '/affiliate' || pathname.startsWith('/affiliate/');
  const { theme, toggleTheme } = useTheme();
  const isHomepage = pathname === '/';
  const barHidden = useHiddenBelowHero(isHomepage);
  const closeMenu = () => setMenuOpen(false);

  const topNav: Array<{ slug: TopNavSlug; path: string }> = [
    { slug: 'works', path: 'works' },
    { slug: 'services', path: 'services' },
    { slug: 'about', path: 'about' },
    { slug: 'contact', path: 'contact' },
  ];

  const navItems: NavItem[] = [
    ...topNav.map((link) => ({
      label: t.nav[link.slug],
      href: resolveHref(locale, link.path),
      testId: `nav-link-${link.slug}`,
      mobileTestId: `mobile-nav-link-${link.slug}`,
      current: active === link.slug ? ('page' as const) : undefined,
    })),
    {
      label: t.nav.affiliate,
      href: resolveHref(locale, 'affiliate'),
      testId: 'nav-link-affiliate',
      mobileTestId: 'mobile-nav-link-affiliate',
      current: onAffiliate ? ('page' as const) : undefined,
      children: [
        {
          label: t.nav.affiliateOverview,
          href: resolveHref(locale, 'affiliate'),
          slug: 'overview',
        },
        {
          label: t.nav.affiliateProducts,
          href: resolveHref(locale, 'affiliate/products'),
          slug: 'recommended-products',
        },
        {
          label: t.nav.affiliateWhy,
          href: resolveHref(locale, 'affiliate/why'),
          slug: 'how-i-choose',
        },
        { label: t.nav.affiliateFaq, href: resolveHref(locale, 'affiliate/faq'), slug: 'faq' },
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
    <header data-site-bar-hidden={barHidden ? '' : undefined} className="site-bar">
      <div className="page-shell site-bar__inner">
        <a
          href={resolveHref(locale, '')}
          data-testid="nav-logo"
          aria-label={`${profile.name} — ${profile.brand}, home`}
          className="site-bar__logo"
        >
          <SkMark className="sk-mark--md" />
          <span className="site-bar__wordmark">{profile.brand.toLowerCase()}</span>
        </a>

        <nav aria-label={t.ui.navPrimary} className="site-bar__nav">
          <ul className="code-nav">
            {navItems.map((item) => (
              <li key={item.label} className={item.children ? 'dropdown' : undefined}>
                <Link
                  to={item.href}
                  data-testid={item.testId}
                  aria-current={item.current}
                  aria-haspopup={item.children ? 'menu' : undefined}
                  className="site-bar__nav-link"
                >
                  <span>{item.label}</span>
                  {item.children ? (
                    <ChevronDown className="icon--xs site-bar__chevron" aria-hidden="true" />
                  ) : null}
                </Link>
                {item.children ? (
                  <div className="site-bar__dropdown">
                    <ul role="menu" className="site-bar__menu">
                      {item.children.map((child) => (
                        <li key={child.href} role="none">
                          <Link
                            to={child.href}
                            role="menuitem"
                            data-testid={`nav-affiliate-${child.slug}`}
                            className="site-bar__menu-item"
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

        <div className="site-bar__actions">
          <ThemeToggle theme={theme} onToggle={toggleTheme} locale={locale} />
          <div className="site-bar__lang">
            <LanguageSwitcher locale={locale} pathname={rawPathname} />
          </div>
          <div className="site-bar__social">
            <SocialLinks />
          </div>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t.ui.closeMenu : t.ui.openMenu}
            data-testid="nav-menu-toggle"
            className="site-bar__menu-toggle"
          >
            {menuOpen ? (
              <X className="icon" aria-hidden="true" />
            ) : (
              <Menu className="icon" aria-hidden="true" />
            )}
          </button>
        </div>

        <span className="sr-only" role="status" aria-live="polite">
          {theme === 'dark' ? t.ui.themeDark : t.ui.themeLight}
        </span>
      </div>

      {menuOpen ? (
        <div id="mobile-menu" className="site-bar__mobile">
          <div className="page-shell site-bar__mobile-inner">
            <nav aria-label={t.ui.navMobile}>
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
            <LanguageSwitcher locale={locale} pathname={rawPathname} variant="inline" />
            <ThemeToggle
              variant="row"
              theme={theme}
              onToggle={toggleTheme}
              testId="theme-toggle-menu"
              locale={locale}
            />
            <div className="site-bar__elsewhere">
              <p className="site-bar__elsewhere-label">{t.ui.elsewhere}</p>
              <SocialLinks />
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
