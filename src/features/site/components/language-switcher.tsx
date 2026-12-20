import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { cn } from '@/features/core/lib/utils';
import {
  getLang,
  getLocalePath,
  getPathWithoutLocale,
  languages,
  locales,
  localizedPaths,
  useTranslations,
} from '@/features/core/i18n';

interface LanguageSwitcherProps {
  /** `Astro.currentLocale` passed down from the page. */
  locale: string;
  pathname: string;
  variant?: 'dropdown' | 'inline';
}

export function LanguageSwitcher({
  locale,
  pathname,
  variant = 'dropdown',
}: LanguageSwitcherProps) {
  const current = getLang(locale);
  const t = useTranslations(locale);
  const path = getPathWithoutLocale(pathname);
  const target = localizedPaths.has(path) ? path : '';
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  const items = locales.map((code) => ({
    code,
    label: languages[code],
    href: getLocalePath(code, target),
    active: code === current,
  }));

  if (variant === 'inline') {
    return (
      <div className="lang-switcher lang-switcher--inline">
        <span className="lang-switcher__label">
          <Globe className="icon lang-switcher__label-icon" aria-hidden="true" />
          {t.ui.language}
        </span>
        <div className="lang-switcher__options" role="group" aria-label={t.ui.language}>
          {items.map((item) => (
            <a
              key={item.code}
              href={item.href}
              hrefLang={item.code}
              lang={item.code}
              aria-current={item.active ? 'true' : undefined}
              className={cn(
                'lang-switcher__option',
                item.active && 'lang-switcher__option--active',
              )}
            >
              {item.code}
            </a>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="lang-switcher">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t.ui.language}
        data-testid="language-switcher"
        className="lang-switcher__toggle"
      >
        <Globe className="icon" aria-hidden="true" />
        {current}
        <ChevronDown
          className={cn('icon--sm lang-switcher__chevron', open && 'lang-switcher__chevron--open')}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div role="menu" className="lang-switcher__menu">
          {items.map((item) => (
            <a
              key={item.code}
              href={item.href}
              hrefLang={item.code}
              lang={item.code}
              role="menuitem"
              aria-current={item.active ? 'true' : undefined}
              onClick={() => setOpen(false)}
              className="lang-switcher__item"
            >
              <span className="lang-switcher__code">{item.code}</span>
              <span>{item.label}</span>
              {item.active ? (
                <Check className="icon lang-switcher__check" aria-hidden="true" />
              ) : null}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
