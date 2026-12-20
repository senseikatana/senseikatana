import { useState, type ChangeEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { FileText, RefreshCw, Upload } from 'lucide-react';
import {
  RESUME_KEY,
  SEEDED_RESUME,
  formatResumeDate,
  isSeededResume,
  uploadResume,
  useResumeFile,
  useResumeStats,
  validateResumeFile,
} from '@/features/data/lib/resume';
import { DownloadCvButton } from '@/features/site/components/download-cv-button';
import { AdminButton, Notice, Spinner } from '@/features/auth/components/ui';

const DATE_TIME = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
} as const;

export function ResumeManager() {
  const queryClient = useQueryClient();
  const fileQuery = useResumeFile();
  const statsQuery = useResumeStats(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null,
  );

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || busy) return;

    const problem = validateResumeFile(file);
    if (problem) {
      setFeedback({ tone: 'error', text: problem });
      return;
    }

    setBusy(true);
    setFeedback(null);

    try {
      const saved = await uploadResume(file);
      await queryClient.invalidateQueries({ queryKey: RESUME_KEY });
      setFeedback({
        tone: 'success',
        text: `“${saved.name}” uploaded to admin storage. Re-encrypt and redeploy /cv when you publish a new version.`,
      });
    } catch (error) {
      setFeedback({
        tone: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'The CV could not be replaced. Please try again.',
      });
    } finally {
      setBusy(false);
    }
  };

  const current = fileQuery.data ?? SEEDED_RESUME;
  const seeded = isSeededResume(current);

  return (
    <section aria-labelledby="admin-resume-title" data-testid="admin-resume">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">
            <span className="kicker-mark">//</span>
            cv
          </p>
          <h2
            id="admin-resume-title"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground"
          >
            Resume
          </h2>
          <p className="mt-1.5 max-w-xl text-[0.88rem] leading-relaxed text-muted-foreground">
            CV storage for the admin. The CV is not linked from the public pages; it opens directly
            at /cv as an unlisted page excluded from search engines.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
            Current file
          </p>

          {fileQuery.isPending ? (
            <div className="mt-4 space-y-2" aria-busy="true">
              <div className="h-5 w-2/3 animate-pulse rounded-xs bg-surface-2" />
              <div className="h-3.5 w-1/3 animate-pulse rounded-xs bg-surface-2" />
              <span className="sr-only">Loading the current CV.</span>
            </div>
          ) : fileQuery.isError ? (
            <div className="mt-4">
              <Notice tone="error">
                {fileQuery.error instanceof Error
                  ? fileQuery.error.message
                  : 'The current CV could not be read.'}
              </Notice>
              <AdminButton
                variant="secondary"
                onClick={() => void fileQuery.refetch()}
                className="mt-3"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </AdminButton>
            </div>
          ) : (
            <div className="mt-4 flex items-start gap-3">
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-xs border border-primary/30 bg-primary/8 text-primary"
              >
                <FileText className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="break-all text-[0.95rem] font-semibold leading-snug text-foreground">
                  {current.name}
                </p>
                <p className="mt-1 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-muted-foreground">
                  PDF
                  <span aria-hidden="true"> · </span>
                  {!seeded && current.updatedAt
                    ? `uploaded ${formatResumeDate(current.updatedAt, DATE_TIME)}`
                    : 'not published — available at /cv'}
                </p>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-border/70 pt-5">
            <label
              htmlFor="admin-resume-upload"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
            >
              {busy ? (
                <Spinner className="size-4" />
              ) : (
                <Upload className="size-4" aria-hidden="true" />
              )}
              {busy ? 'Uploading…' : 'Replace CV'}
              <input
                id="admin-resume-upload"
                name="resume"
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => void handleFile(event)}
                disabled={busy}
                data-testid="admin-resume-upload"
                className="sr-only"
              />
            </label>

            {current.url ? <DownloadCvButton source="admin" variant="admin" /> : null}
          </div>

          <p className="mt-3 text-[0.74rem] leading-relaxed text-muted-foreground">
            PDF only, up to 10 MB. The file is replaced as soon as it uploads — no publishing step,
            no cache to clear.
          </p>

          {feedback ? (
            <Notice tone={feedback.tone} className="mt-4">
              {feedback.text}
            </Notice>
          ) : null}

          {seeded && !fileQuery.isPending && !fileQuery.isError ? (
            <p className="mt-3 font-mono text-[0.6rem] leading-relaxed uppercase tracking-[0.12em] text-muted-foreground/80">
              The CV is stored encrypted: re-encrypt /cv/cv.enc and redeploy with the CV_KEY secret
              when the PDF changes.
            </p>
          ) : null}
        </div>

        <div className="rounded-lg border border-border bg-surface p-5 sm:p-6">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
            Downloads
          </p>

          {statsQuery.isPending ? (
            <div className="mt-4 space-y-2" aria-busy="true">
              <div className="h-9 w-20 animate-pulse rounded-xs bg-surface-2" />
              <div className="h-3.5 w-2/3 animate-pulse rounded-xs bg-surface-2" />
              <span className="sr-only">Loading the download count.</span>
            </div>
          ) : statsQuery.isError ? (
            <div className="mt-4">
              <Notice tone="error">
                {statsQuery.error instanceof Error
                  ? statsQuery.error.message
                  : 'The download count could not be read.'}
              </Notice>
              <AdminButton
                variant="secondary"
                onClick={() => void statsQuery.refetch()}
                className="mt-3"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </AdminButton>
            </div>
          ) : (
            <>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="font-display text-5xl font-extrabold leading-none tracking-tightest text-foreground">
                  {(statsQuery.data?.count ?? 0).toLocaleString('en-GB')}
                </span>
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">
                  {(statsQuery.data?.count ?? 0) === 1 ? 'download' : 'downloads'}
                </span>
              </p>
              <p className="mt-2 text-[0.85rem] leading-relaxed text-muted-foreground">
                {statsQuery.data?.latestAt
                  ? `Latest download ${formatResumeDate(statsQuery.data.latestAt, DATE_TIME)}.`
                  : 'Nobody has grabbed the CV yet.'}
              </p>
              <p className="mt-5 border-t border-border/70 pt-4 font-mono text-[0.6rem] leading-relaxed uppercase tracking-[0.12em] text-muted-foreground/80">
                Quiet by design — counted with each click, never shown on the site.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
