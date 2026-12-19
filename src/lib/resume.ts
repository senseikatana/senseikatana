import { useQuery } from '@tanstack/react-query';
import { db, isBackendConfigured } from '@/integrations/autobase/client';

export type ResumeSource = 'hero' | 'contact' | 'footer' | 'admin';

export interface ResumeFile {
  url: string;
  name: string;
  updatedAt: string | null;
}

interface ResumeFileRow {
  file_url: string;
  file_name: string;
  updated_at: string;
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

  const { data, error } = await db
    .from('resume_file')
    .select('file_url, file_name, updated_at')
    .eq('id', 1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return SEEDED_RESUME;

  const row = data as ResumeFileRow;
  return { url: row.file_url, name: row.file_name, updatedAt: row.updated_at };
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
    queryFn: async (): Promise<ResumeStats> => {
      const [countResult, latestResult] = await Promise.all([
        db.from('resume_downloads').select('id', { count: 'exact', head: true }),
        db
          .from('resume_downloads')
          .select('downloaded_at')
          .order('downloaded_at', { ascending: false })
          .limit(1),
      ]);

      if (countResult.error) throw new Error(countResult.error.message);
      if (latestResult.error) throw new Error(latestResult.error.message);

      const rows = (latestResult.data ?? []) as { downloaded_at: string }[];
      return { count: countResult.count ?? 0, latestAt: rows[0]?.downloaded_at ?? null };
    },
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

  return Promise.resolve(db.from('resume_downloads').insert({ source })).then(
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

/** Uploads the replacement and points the single resume row at it. */
export async function uploadResume(file: File): Promise<ResumeFile> {
  const problem = validateResumeFile(file);
  if (problem) throw new Error(problem);
  if (!(await isRealPdf(file)))
    throw new Error('That file is not a PDF. Choose a real PDF export.');

  const suffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  const path = `cv/${Date.now()}-${suffix}.pdf`;

  const { error: uploadError } = await db.storage
    .from('resume-files')
    .upload(path, file, { contentType: 'application/pdf', upsert: false });

  if (uploadError) throw new Error(`The PDF could not be uploaded. ${uploadError.message}`);

  const { data } = db.storage.from('resume-files').getPublicUrl(path);
  const name = file.name.replace(/[^\w.\- ]+/g, '-').slice(0, 120) || 'Sergio-Jurado-CV-EN.pdf';
  const updatedAt = new Date().toISOString();

  const { error: rowError } = await db
    .from('resume_file')
    .upsert({ id: 1, file_url: data.publicUrl, file_name: name, updated_at: updatedAt });

  if (rowError)
    throw new Error(
      `The PDF uploaded, but the site could not be pointed at it. ${rowError.message}`,
    );

  return { url: data.publicUrl, name, updatedAt };
}
