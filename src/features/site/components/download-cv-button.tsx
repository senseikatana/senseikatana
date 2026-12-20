import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import {
  downloadResume,
  formatResumeDate,
  isSeededResume,
  recordResumeDownload,
  useResume,
  type ResumeSource,
} from '@/features/data/lib/resume';
import { cn } from '@/features/core/lib/utils';

type Variant = 'hero' | 'outline' | 'quiet' | 'admin';

interface DownloadCvButtonProps {
  source: ResumeSource;
  variant?: Variant;
  className?: string;
}

const VARIANTS: Record<Variant, string> = {
  hero: 'inline-flex items-center gap-3 rounded-full bg-petrol-soft px-5 py-3 text-[0.92rem] font-semibold text-ink shadow-[0_14px_34px_-22px_var(--color-black)] transition-[background-color,box-shadow,transform] hover:-translate-y-0.5 hover:bg-petrol-soft/90 hover:shadow-[0_18px_40px_-22px_var(--color-black)] active:translate-y-0',
  outline:
    'inline-flex items-center gap-2.5 rounded-full border border-border px-4 py-2 text-[0.84rem] font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary/4 hover:text-primary',
  quiet:
    'inline-flex items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary hover:underline hover:underline-offset-4',
  admin:
    'inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary',
};

export function DownloadCvButton({
  source,
  variant = 'outline',
  className,
}: DownloadCvButtonProps) {
  const { resume } = useResume();
  const [busy, setBusy] = useState(false);
  const isHero = variant === 'hero';

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);

    try {
      await downloadResume(resume);
      void recordResumeDownload(source);
    } catch {
      // No public file: the CV is shared privately through /cv.
    } finally {
      window.setTimeout(() => setBusy(false), 600);
    }
  };

  const updated = isSeededResume(resume) ? '' : formatResumeDate(resume.updatedAt);

  const button = (
    <button
      type="button"
      onClick={() => void handleClick()}
      disabled={busy || !resume.url}
      aria-label="Download CV (PDF)"
      data-testid={`${source}-download-cv`}
      className={cn(
        VARIANTS[variant],
        'disabled:cursor-progress disabled:opacity-70 disabled:hover:translate-y-0',
        className,
      )}
    >
      {isHero ? (
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center rounded-full bg-ink/10"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
        </span>
      ) : busy ? (
        <Loader2
          className={cn('animate-spin', variant === 'quiet' ? 'size-3.5' : 'size-4')}
          aria-hidden="true"
        />
      ) : (
        <Download className={cn(variant === 'quiet' ? 'size-3.5' : 'size-4')} aria-hidden="true" />
      )}

      <span>{busy ? 'Preparing…' : 'Download CV'}</span>

      {isHero ? (
        <span className="rounded-full border border-ink/25 px-1.5 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.12em] text-ink/80">
          PDF
        </span>
      ) : null}
    </button>
  );

  if (!isHero) return button;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      {button}
      <p className="max-w-[16rem] font-mono text-[0.63rem] leading-relaxed tracking-[0.04em] text-stone">
        {resume.name}
        <span aria-hidden="true"> · </span>
        {updated ? `updated ${updated}` : 'PDF'}
      </p>
    </div>
  );
}
