import { useQuery } from '@tanstack/react-query';
import {
  fetchResumeFile as fetchResumeFileApi,
  fetchResumeStats,
  isBackendConfigured,
  recordResumeDownload as recordResumeDownloadApi,
  uploadResumePdf,
} from '@/features/data/integrations/neon/client';

export type ResumeSource = 'hero' | 'contact' | 'footer' | 'admin';

export interface ResumeFile {
  url: string;
  name: string;
  updatedAt: string | null;
}

export interface ResumeStats {
  count: number;
  latestAt: string | null;
}

/** Fallback while no CV has been uploaded through the backend. The CV is not published on the site. */
export const SEEDED_RESUME: ResumeFile = {
  url: '',
  name: 'Sergio-Jurado-CV.pdf',
  updatedAt: null,
};

export const RESUME_KEY = ['resume'] as const;

/** True while the site still serves the sample that ships with it. */
export function isSeededResume(resume: ResumeFile): boolean {
  return !resume.url;
}
export const MAX_RESUME_BYTES = 10 * 1024 * 1024;

export const MONTH_YEAR: Intl.DateTimeFormatOptions = { month: 'short', year: 'numeric' };

export function formatResumeDate(
  value: string | null,
  options: Intl.DateTimeFormatOptions = MONTH_YEAR,
): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', options).format(date);
}

async function fetchResumeFile(): Promise<ResumeFile> {
  if (!isBackendConfigured) return SEEDED_RESUME;

  const data = await fetchResumeFileApi();
  if (!data.url) return SEEDED_RESUME;

  return { url: data.url, name: data.name, updatedAt: data.updatedAt };
}

/**
 * The CV every Download button should serve. A backend hiccup falls back to the
 * file seeded with the site rather than leaving the buttons dead.
 */
export function useResume() {
  const query = useQuery({
    queryKey: RESUME_KEY,
    queryFn: fetchResumeFile,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  return { resume: query.data ?? SEEDED_RESUME, isPending: query.isPending };
}

/** The same query, but an admin wants to hear about failures. */
export function useResumeFile() {
  return useQuery({ queryKey: RESUME_KEY, queryFn: fetchResumeFile, staleTime: 15_000 });
}

export function useResumeStats(enabled: boolean) {
  return useQuery({
    queryKey: [...RESUME_KEY, 'stats'],
    enabled: enabled && isBackendConfigured,
    queryFn: (): Promise<ResumeStats> => fetchResumeStats(),
    refetchOnWindowFocus: true,
  });
}

function triggerLink(href: string, name: string, openInTab: boolean) {
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  link.rel = 'noopener';
  if (openInTab) link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Saves the current PDF to the visitor's device. The file is read as a blob
 * first, so the PDF downloads in place (no blank tab, no navigation) and the
 * same code works when the file sits on the site or in storage.
 */
export async function downloadResume(resume: ResumeFile): Promise<void> {
  if (!resume.url) throw new Error('The CV is shared privately.');
  const name = /\.pdf$/i.test(resume.name) ? resume.name : `${resume.name || 'CV'}.pdf`;

  try {
    const response = await fetch(resume.url, { credentials: 'omit' });
    if (!response.ok) throw new Error(`The CV could not be loaded (${response.status}).`);

    const type = response.headers.get('content-type') ?? '';
    if (!/pdf|octet-stream/i.test(type)) throw new Error('The CV response was not a PDF.');

    const blob = new Blob([await response.blob()], { type: 'application/pdf' });
    const objectUrl = URL.createObjectURL(blob);
    triggerLink(objectUrl, name, false);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
  } catch {
    // Blobs are blocked or the file is unreachable: hand the PDF to the browser.
    triggerLink(resume.url, name, true);
  }
}

/** Quiet analytics: a failure here must never stand between a visitor and the CV. */
export function recordResumeDownload(source: ResumeSource): Promise<void> {
  if (!isBackendConfigured) return Promise.resolve();

  return recordResumeDownloadApi(source).then(
    () => undefined,
    () => undefined,
  );
}

export function validateResumeFile(file: File): string | null {
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return 'Choose a PDF file.';
  if (file.size > MAX_RESUME_BYTES) return 'That PDF is larger than 10 MB.';
  return null;
}

/** A renamed image or document is not a CV: check the bytes, not just the extension. */
async function isRealPdf(file: File): Promise<boolean> {
  return (await file.slice(0, 5).text()).startsWith('%PDF-');
}

/** Uploads the replacement to the private bucket and points the single resume row at it. */
export async function uploadResume(file: File): Promise<ResumeFile> {
  const problem = validateResumeFile(file);
  if (problem) throw new Error(problem);
  if (!(await isRealPdf(file)))
    throw new Error('That file is not a PDF. Choose a real PDF export.');

  return uploadResumePdf(file);
}
