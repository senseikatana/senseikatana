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
  hero: 'btn btn--hero',
  outline: 'btn btn--outline',
  quiet: 'btn btn--quiet',
  admin: 'btn btn--admin',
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
      className={cn(VARIANTS[variant], 'btn--busy', className)}
    >
      {isHero ? (
        <span aria-hidden="true" className="btn__icon">
          {busy ? <Loader2 className="icon--sm animate-spin" /> : <Download className="icon--sm" />}
        </span>
      ) : busy ? (
        <Loader2
          className={cn('animate-spin', variant === 'quiet' ? 'icon--sm' : 'icon')}
          aria-hidden="true"
        />
      ) : (
        <Download className={cn(variant === 'quiet' ? 'icon--sm' : 'icon')} aria-hidden="true" />
      )}

      <span>{busy ? 'Preparing…' : 'Download CV'}</span>

      {isHero ? <span className="btn__badge">PDF</span> : null}
    </button>
  );

  if (!isHero) return button;

  return (
    <div className="btn-row">
      {button}
      <p className="btn-row__meta">
        {resume.name}
        <span aria-hidden="true"> · </span>
        {updated ? `updated ${updated}` : 'PDF'}
      </p>
    </div>
  );
}
