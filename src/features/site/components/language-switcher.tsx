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
      <div className="flex items-center justify-between gap-4 border-b border-border/60 py-4">
        <span className="flex min-w-0 items-center gap-2.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
          <Globe className="size-4 shrink-0 text-primary" aria-hidden="true" />
          {t.ui.language}
        </span>
        <div className="flex items-center gap-1" role="group" aria-label={t.ui.language}>
          {items.map((item) => (
            <a
              key={item.code}
              href={item.href}
              hrefLang={item.code}
              lang={item.code}
              aria-current={item.active ? 'true' : undefined}
              className={cn(
                'rounded-md px-2 py-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] transition-colors',
                item.active
                  ? 'bg-surface-2 text-primary'
                  : 'text-muted-foreground hover:text-foreground',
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
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t.ui.language}
        data-testid="language-switcher"
        className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      >
        <Globe className="size-4" aria-hidden="true" />
        {current}
        <ChevronDown
          className={cn('size-3.5 transition-transform duration-150', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute end-0 top-full z-50 mt-2 min-w-44 overflow-hidden rounded-lg border border-border bg-background p-1 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)]"
        >
          {items.map((item) => (
            <a
              key={item.code}
              href={item.href}
              hrefLang={item.code}
              lang={item.code}
              role="menuitem"
              aria-current={item.active ? 'true' : undefined}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-[0.68rem] font-medium uppercase tracking-[0.08em] text-foreground transition-colors hover:bg-surface-2 hover:text-primary"
            >
              <span className="w-6 text-xs font-semibold text-muted-foreground">{item.code}</span>
              <span>{item.label}</span>
              {item.active ? (
                <Check className="ms-auto size-4 text-primary" aria-hidden="true" />
              ) : null}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
