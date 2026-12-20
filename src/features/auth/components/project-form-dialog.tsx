import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useQueryClient } from '@tanstack/react-query';
import { ImagePlus, X } from 'lucide-react';
import {
  PROJECTS_KEY,
  saveProject,
  slugify,
  slugIsTaken,
  uploadProjectCover,
  uploadProjectShot,
  type Project,
  type ProjectShotInput,
} from '@/features/works/lib/projects';
import {
  ShotsEditor,
  shotsFromProject,
  type ShotDraft,
} from '@/features/auth/components/shots-editor';
import { AdminButton, Field, Notice, adminInputClass } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

interface ProjectFormDialogProps {
  project: Project | null;
  defaultSortOrder: number;
  onClose: () => void;
  onSaved: (title: string) => void;
}

const URL_PATTERN = /^https?:\/\/[^\s]+$/i;
const FIELD_ORDER = [
  'title',
  'slug',
  'summary',
  'description',
  'client',
  'challenge',
  'approach',
  'outcome',
  'tags',
  'image',
  'imageAlt',
  'liveUrl',
  'sourceUrl',
  'year',
  'role',
  'sortOrder',
] as const;

type FieldKey = (typeof FIELD_ORDER)[number];

const FIELD_IDS: Record<FieldKey, string> = {
  title: 'project-title',
  slug: 'project-slug',
  summary: 'project-summary',
  description: 'project-description',
  client: 'project-client',
  challenge: 'project-challenge',
  approach: 'project-approach',
  outcome: 'project-outcome',
  tags: 'project-tags',
  image: 'project-cover',
  imageAlt: 'project-image-alt',
  liveUrl: 'project-live-url',
  sourceUrl: 'project-source-url',
  year: 'project-year',
  role: 'project-role',
  sortOrder: 'project-sort-order',
};

function parseTagInput(value: string): string[] {
  const seen = new Set<string>();
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function ProjectFormDialog({
  project,
  defaultSortOrder,
  onClose,
  onSaved,
}: ProjectFormDialogProps) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState({
    title: project?.title ?? '',
    slug: project?.slug ?? '',
    summary: project?.summary ?? '',
    description: project?.description ?? '',
    client: project?.client ?? '',
    challenge: project?.challenge ?? '',
    approach: project?.approach ?? '',
    outcome: project?.outcome ?? '',
    tags: project?.tags.join(', ') ?? '',
    imageAlt: project?.imageAlt ?? '',
    liveUrl: project?.liveUrl ?? '',
    sourceUrl: project?.sourceUrl ?? '',
    year: project?.year ?? '',
    role: project?.role ?? '',
    sortOrder: String(project?.sortOrder ?? defaultSortOrder),
    featured: project?.featured ?? false,
  });
  const [shots, setShots] = useState<ShotDraft[]>(() => shotsFromProject(project?.shots ?? []));
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverName, setCoverName] = useState('');
  const [preview, setPreview] = useState(project?.image ?? '');
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);

  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const setField = <Key extends keyof typeof values>(key: Key, value: (typeof values)[Key]) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    if (errors[key as FieldKey]) {
      setErrors((previous) => ({ ...previous, [key]: undefined }));
    }
  };

  const parsedTags = parseTagInput(values.tags);

  const handleCover = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'].includes(file.type)) {
      setErrors((previous) => ({
        ...previous,
        image: 'Choose a JPG, PNG, WebP, AVIF or GIF image.',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, image: 'That image is larger than 5 MB.' }));
      return;
    }

    setCoverFile(file);
    setCoverName(file.name);
    setPreview(URL.createObjectURL(file));
    setErrors((previous) => ({ ...previous, image: undefined }));
  };

  const validate = (): Partial<Record<FieldKey, string>> => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (values.title.trim().length < 2) next.title = 'Add a title.';
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) {
      next.slug = 'Use lowercase letters, numbers and single hyphens.';
    } else if (values.slug.trim().length > 80) {
      next.slug = 'Keep the slug under 80 characters.';
    }
    if (values.summary.trim().length < 10) next.summary = 'A sentence or two, please.';
    if (values.description.trim().length < 10)
      next.description = 'Add the full case study (10+ characters).';
    if (values.client.length > 120)
      next.client = 'Keep the client or context under 120 characters.';
    if (values.challenge.length > 4000)
      next.challenge = 'Keep the challenge under 4,000 characters.';
    if (values.approach.length > 4000) next.approach = 'Keep the approach under 4,000 characters.';
    if (values.outcome.length > 4000) next.outcome = 'Keep the outcome under 4,000 characters.';
    if (parsedTags.length > 8) next.tags = 'Eight tags at most.';
    else if (parsedTags.some((tag) => tag.length > 24))
      next.tags = 'Keep each tag under 24 characters.';
    if (!coverFile && !preview) next.image = 'Add a cover image.';
    if (values.imageAlt.length > 160) next.imageAlt = 'Keep the description under 160 characters.';
    if (values.liveUrl && !URL_PATTERN.test(values.liveUrl))
      next.liveUrl = 'Use a full https:// address.';
    if (values.sourceUrl && !URL_PATTERN.test(values.sourceUrl))
      next.sourceUrl = 'Use a full https:// address.';
    if (values.year.length > 20) next.year = 'Keep the year short.';
    if (values.role.length > 80) next.role = 'Keep the role under 80 characters.';
    const order = Number(values.sortOrder);
    if (!Number.isInteger(order) || order < 0 || order > 9999)
      next.sortOrder = 'Use a whole number from 0 to 9999.';
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    setSubmitError('');

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    lock.current = true;
    setSaving(true);

    try {
      const slug = values.slug.trim();
      if (await slugIsTaken(slug, project?.id)) {
        setErrors((previous) => ({ ...previous, slug: 'That slug is already in use.' }));
        document.getElementById('project-slug')?.focus();
        return;
      }

      const imageUrl = coverFile
        ? await uploadProjectCover(coverFile, slug)
        : (project?.image ?? '');

      const shotInputs: ProjectShotInput[] = [];
      for (const shot of shots) {
        const shotUrl = shot.file ? await uploadProjectShot(shot.file, slug) : shot.imageUrl;
        if (!shotUrl) continue;
        shotInputs.push({ id: shot.id, imageUrl: shotUrl, caption: shot.caption.trim() });
      }

      await saveProject(
        {
          title: values.title.trim(),
          slug,
          summary: values.summary.trim(),
          description: values.description.trim(),
          client: values.client.trim(),
          challenge: values.challenge.trim(),
          approach: values.approach.trim(),
          outcome: values.outcome.trim(),
          tags: parsedTags,
          imageUrl,
          imageAlt: values.imageAlt.trim() || `${values.title.trim()} project cover`,
          liveUrl: values.liveUrl.trim(),
          sourceUrl: values.sourceUrl.trim(),
          year: values.year.trim(),
          role: values.role.trim(),
          shots: shotInputs,
          sortOrder: Number(values.sortOrder),
          featured: values.featured,
        },
        project?.id,
      );

      await queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
      onSaved(values.title.trim());
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'The project could not be saved. Please try again.';
      if (/unique/i.test(message) && /slug/i.test(message)) {
        setErrors((previous) => ({ ...previous, slug: 'That slug is already in use.' }));
        document.getElementById('project-slug')?.focus();
      } else {
        setSubmitError(message);
      }
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  const close = () => {
    if (!saving) onClose();
  };

  return (
    <Dialog.Root open onOpenChange={(open) => (open ? undefined : close())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/85 backdrop-blur-xs data-[state=open]:animate-fade-in" />
        <Dialog.Content
          data-testid="project-form"
          className="fixed left-1/2 top-1/2 z-50 flex max-h-[92dvh] w-[calc(100vw-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-2xl data-[state=open]:animate-dialog-in"
        >
          <div className="flex items-start justify-between gap-4 border-b border-border/70 p-5 sm:p-6">
            <div>
              <p className="kicker">
                <span className="kicker-mark">//</span>
                {project ? 'edit project' : 'new project'}
              </p>
              <Dialog.Title className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground">
                {project ? 'Edit the case study.' : 'Add something you made.'}
              </Dialog.Title>
              <Dialog.Description className="mt-1.5 text-[0.85rem] leading-relaxed text-muted-foreground">
                Changes appear in the public gallery as soon as you save.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={saving}
                aria-label="Close project form"
                data-testid="project-form-close"
                className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground disabled:opacity-40"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <form
            onSubmit={(event) => void handleSubmit(event)}
            noValidate
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              <Field id="project-title" label="Title" error={errors.title}>
                <input
                  id="project-title"
                  name="title"
                  type="text"
                  maxLength={120}
                  value={values.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    setValues((previous) => ({
                      ...previous,
                      title,
                      ...(slugTouched ? {} : { slug: slugify(title) }),
                    }));
                    if (errors.title || errors.slug) {
                      setErrors((previous) => ({ ...previous, title: undefined, slug: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? 'project-title-error' : undefined}
                  data-testid="project-form-title"
                  className={adminInputClass(Boolean(errors.title))}
                />
              </Field>

              <Field
                id="project-slug"
                label="Slug"
                error={errors.slug}
                hint="The short name used in test ids and anywhere you share the work."
              >
                <input
                  id="project-slug"
                  name="slug"
                  type="text"
                  maxLength={80}
                  value={values.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setField('slug', event.target.value.toLowerCase());
                  }}
                  aria-invalid={Boolean(errors.slug)}
                  aria-describedby={errors.slug ? 'project-slug-error' : undefined}
                  data-testid="project-form-slug"
                  className={adminInputClass(Boolean(errors.slug))}
                />
              </Field>

              <Field
                id="project-summary"
                label="Card summary"
                error={errors.summary}
                hint="One or two lines shown on the gallery card and at the top of the case study."
              >
                <textarea
                  id="project-summary"
                  name="summary"
                  rows={3}
                  maxLength={400}
                  value={values.summary}
                  onChange={(event) => setField('summary', event.target.value)}
                  aria-invalid={Boolean(errors.summary)}
                  aria-describedby={errors.summary ? 'project-summary-error' : undefined}
                  data-testid="project-form-summary"
                  className={cn(adminInputClass(Boolean(errors.summary)), 'resize-y')}
                />
              </Field>

              <Field
                id="project-description"
                label="Full description"
                error={errors.description}
                hint="Leave a blank line between paragraphs."
              >
                <textarea
                  id="project-description"
                  name="description"
                  rows={8}
                  maxLength={8000}
                  value={values.description}
                  onChange={(event) => setField('description', event.target.value)}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? 'project-description-error' : undefined}
                  data-testid="project-form-description"
                  className={cn(adminInputClass(Boolean(errors.description)), 'resize-y')}
                />
              </Field>

              <div className="space-y-5 rounded-xs border border-border/70 bg-background/50 p-4 sm:p-5">
                <div>
                  <p className="kicker">
                    <span className="kicker-mark">//</span>
                    the case study
                  </p>
                  <p className="mt-2 text-[0.75rem] leading-relaxed text-muted-foreground">
                    These fill the case study page. Blank sections are simply left out of it.
                  </p>
                </div>

                <Field
                  id="project-client"
                  label="Client or context"
                  error={errors.client}
                  hint="Who the work was for: a company, a team, a research partner."
                >
                  <input
                    id="project-client"
                    name="client"
                    type="text"
                    maxLength={120}
                    value={values.client}
                    onChange={(event) => setField('client', event.target.value)}
                    placeholder="Empresa Plana · transport and logistics"
                    aria-invalid={Boolean(errors.client)}
                    aria-describedby={errors.client ? 'project-client-error' : undefined}
                    data-testid="project-form-client"
                    className={adminInputClass(Boolean(errors.client))}
                  />
                </Field>

                <Field
                  id="project-challenge"
                  label="The challenge"
                  error={errors.challenge}
                  hint="What was wrong, and why it mattered. Blank lines make paragraphs."
                >
                  <textarea
                    id="project-challenge"
                    name="challenge"
                    rows={4}
                    maxLength={4000}
                    value={values.challenge}
                    onChange={(event) => setField('challenge', event.target.value)}
                    aria-invalid={Boolean(errors.challenge)}
                    aria-describedby={errors.challenge ? 'project-challenge-error' : undefined}
                    data-testid="project-form-challenge"
                    className={cn(adminInputClass(Boolean(errors.challenge)), 'resize-y')}
                  />
                </Field>

                <Field
                  id="project-approach"
                  label="The approach"
                  error={errors.approach}
                  hint="What you did about it, in the order it happened."
                >
                  <textarea
                    id="project-approach"
                    name="approach"
                    rows={4}
                    maxLength={4000}
                    value={values.approach}
                    onChange={(event) => setField('approach', event.target.value)}
                    aria-invalid={Boolean(errors.approach)}
                    aria-describedby={errors.approach ? 'project-approach-error' : undefined}
                    data-testid="project-form-approach"
                    className={cn(adminInputClass(Boolean(errors.approach)), 'resize-y')}
                  />
                </Field>

                <Field
                  id="project-outcome"
                  label="The outcome"
                  error={errors.outcome}
                  hint="What changed, with a number where you have one."
                >
                  <textarea
                    id="project-outcome"
                    name="outcome"
                    rows={4}
                    maxLength={4000}
                    value={values.outcome}
                    onChange={(event) => setField('outcome', event.target.value)}
                    aria-invalid={Boolean(errors.outcome)}
                    aria-describedby={errors.outcome ? 'project-outcome-error' : undefined}
                    data-testid="project-form-outcome"
                    className={cn(adminInputClass(Boolean(errors.outcome)), 'resize-y')}
                  />
                </Field>

                <ShotsEditor shots={shots} onChange={setShots} disabled={saving} />
              </div>

              <Field
                id="project-tags"
                label="Tags"
                error={errors.tags}
                hint="Separate tags with commas. Up to eight."
              >
                <input
                  id="project-tags"
                  name="tags"
                  type="text"
                  value={values.tags}
                  onChange={(event) => setField('tags', event.target.value)}
                  placeholder="astro, typescript, prisma, postgresql"
                  aria-invalid={Boolean(errors.tags)}
                  aria-describedby={errors.tags ? 'project-tags-error' : undefined}
                  data-testid="project-form-tags"
                  className={adminInputClass(Boolean(errors.tags))}
                />
                {parsedTags.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5 pt-1">
                    {parsedTags.map((tag) => (
                      <li key={tag} className="chip chip-code">
                        {tag}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Field>

              <Field
                id="project-cover"
                label="Cover image"
                error={errors.image}
                hint="JPG, PNG, WebP, AVIF or GIF · up to 5 MB."
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="relative aspect-video w-full overflow-hidden rounded-xs border border-border bg-surface-2 sm:w-56">
                    {preview ? (
                      <img
                        src={preview}
                        alt="Cover preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-muted-foreground">
                        <ImagePlus className="size-6" aria-hidden="true" />
                        <span className="sr-only">No cover image selected</span>
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col items-start gap-2">
                    <label
                      htmlFor="project-cover"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring"
                    >
                      <ImagePlus className="size-4" aria-hidden="true" />
                      {preview ? 'Replace image' : 'Choose image'}
                      <input
                        id="project-cover"
                        name="cover"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                        onChange={handleCover}
                        aria-invalid={Boolean(errors.image)}
                        aria-describedby={
                          errors.image ? 'project-cover-error' : 'project-cover-hint'
                        }
                        data-testid="project-form-cover"
                        className="sr-only"
                      />
                    </label>
                    <p className="max-w-full truncate font-mono text-[0.66rem] text-muted-foreground">
                      {coverName || (project?.image ? 'Current cover image' : 'No image selected')}
                    </p>
                    <p
                      id="project-cover-hint"
                      className="text-[0.72rem] leading-relaxed text-muted-foreground"
                    >
                      The image is uploaded to the site&apos;s storage when you save.
                    </p>
                  </div>
                </div>
              </Field>

              <Field
                id="project-image-alt"
                label="Cover image description"
                error={errors.imageAlt}
                hint="Describe the image for screen readers. Left blank, the title is used."
              >
                <input
                  id="project-image-alt"
                  name="imageAlt"
                  type="text"
                  maxLength={160}
                  value={values.imageAlt}
                  onChange={(event) => setField('imageAlt', event.target.value)}
                  aria-invalid={Boolean(errors.imageAlt)}
                  aria-describedby={errors.imageAlt ? 'project-image-alt-error' : undefined}
                  data-testid="project-form-image-alt"
                  className={adminInputClass(Boolean(errors.imageAlt))}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="project-year" label="Year" error={errors.year}>
                  <input
                    id="project-year"
                    name="year"
                    type="text"
                    maxLength={20}
                    value={values.year}
                    onChange={(event) => setField('year', event.target.value)}
                    placeholder="2026"
                    aria-invalid={Boolean(errors.year)}
                    aria-describedby={errors.year ? 'project-year-error' : undefined}
                    data-testid="project-form-year"
                    className={adminInputClass(Boolean(errors.year))}
                  />
                </Field>

                <Field id="project-role" label="Role" error={errors.role}>
                  <input
                    id="project-role"
                    name="role"
                    type="text"
                    maxLength={80}
                    value={values.role}
                    onChange={(event) => setField('role', event.target.value)}
                    placeholder="Product design · Front end"
                    aria-invalid={Boolean(errors.role)}
                    aria-describedby={errors.role ? 'project-role-error' : undefined}
                    data-testid="project-form-role"
                    className={adminInputClass(Boolean(errors.role))}
                  />
                </Field>

                <Field id="project-live-url" label="Live URL" error={errors.liveUrl}>
                  <input
                    id="project-live-url"
                    name="liveUrl"
                    type="url"
                    value={values.liveUrl}
                    onChange={(event) => setField('liveUrl', event.target.value)}
                    placeholder="https://"
                    aria-invalid={Boolean(errors.liveUrl)}
                    aria-describedby={errors.liveUrl ? 'project-live-url-error' : undefined}
                    data-testid="project-form-live"
                    className={adminInputClass(Boolean(errors.liveUrl))}
                  />
                </Field>

                <Field id="project-source-url" label="Source URL" error={errors.sourceUrl}>
                  <input
                    id="project-source-url"
                    name="sourceUrl"
                    type="url"
                    value={values.sourceUrl}
                    onChange={(event) => setField('sourceUrl', event.target.value)}
                    placeholder="https://github.com/"
                    aria-invalid={Boolean(errors.sourceUrl)}
                    aria-describedby={errors.sourceUrl ? 'project-source-url-error' : undefined}
                    data-testid="project-form-source"
                    className={adminInputClass(Boolean(errors.sourceUrl))}
                  />
                </Field>
              </div>

              <Field
                id="project-sort-order"
                label="Sort order"
                error={errors.sortOrder}
                hint="Lower numbers come first. The arrows in the project list also reorder the gallery."
              >
                <input
                  id="project-sort-order"
                  name="sortOrder"
                  type="number"
                  min={0}
                  max={9999}
                  step={1}
                  value={values.sortOrder}
                  onChange={(event) => setField('sortOrder', event.target.value)}
                  aria-invalid={Boolean(errors.sortOrder)}
                  aria-describedby={errors.sortOrder ? 'project-sort-order-error' : undefined}
                  data-testid="project-form-sort"
                  className={adminInputClass(Boolean(errors.sortOrder))}
                />
              </Field>

              <label className="flex items-start gap-3 rounded-xs border border-border bg-background p-3.5">
                <input
                  type="checkbox"
                  name="featured"
                  checked={values.featured}
                  onChange={(event) => setField('featured', event.target.checked)}
                  data-testid="project-form-featured"
                  className="mt-0.5 size-4 shrink-0 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium text-foreground">
                    Feature this project
                  </span>
                  <span className="mt-0.5 block text-[0.75rem] leading-relaxed text-muted-foreground">
                    Featured work leads the public gallery, ahead of the sort order.
                  </span>
                </span>
              </label>

              {project ? (
                <p className="border-t border-border/70 pt-4 font-mono text-[0.62rem] leading-relaxed text-muted-foreground">
                  Created {formatDate(project.createdAt)} · Updated {formatDate(project.updatedAt)}
                </p>
              ) : null}
            </div>

            <div className="border-t border-border/70 p-4 sm:px-6">
              {submitError ? (
                <Notice tone="error" className="mb-3">
                  {submitError}
                </Notice>
              ) : null}
              <div className="flex flex-wrap items-center justify-end gap-3">
                <AdminButton
                  variant="secondary"
                  onClick={close}
                  disabled={saving}
                  data-testid="project-form-cancel"
                >
                  Cancel
                </AdminButton>
                <AdminButton type="submit" loading={saving} data-testid="project-form-submit">
                  {project ? 'Save changes' : 'Create project'}
                </AdminButton>
              </div>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
