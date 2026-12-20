import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from 'lucide-react';
import { imageProblem } from '@/features/works/lib/projects';
import { AdminIconButton, adminInputClass } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

export const MAX_SHOTS = 8;
export const MAX_CAPTION = 140;

export interface ShotDraft {
  key: string;
  id?: number;
  imageUrl: string;
  caption: string;
  file?: File;
  preview: string;
}

interface ShotsEditorProps {
  shots: ShotDraft[];
  onChange: (shots: ShotDraft[]) => void;
  disabled?: boolean;
}

export function shotsFromProject(
  shots: { id: number; imageUrl: string; caption: string }[],
): ShotDraft[] {
  return shots.map((shot) => ({
    key: `shot-${shot.id}`,
    id: shot.id,
    imageUrl: shot.imageUrl,
    caption: shot.caption,
    preview: shot.imageUrl,
  }));
}

export function ShotsEditor({ shots, onChange, disabled = false }: ShotsEditorProps) {
  const [error, setError] = useState('');
  const shotsRef = useRef(shots);
  shotsRef.current = shots;

  // Blob previews belong to this dialog; let them go when it closes.
  useEffect(
    () => () => {
      for (const shot of shotsRef.current) {
        if (shot.preview.startsWith('blob:')) URL.revokeObjectURL(shot.preview);
      }
    },
    [],
  );

  const add = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    const room = MAX_SHOTS - shots.length;
    if (room <= 0) {
      setError('Eight screenshots is the limit. Remove one to add another.');
      return;
    }

    const accepted: ShotDraft[] = [];
    let problem = '';
    for (const file of files.slice(0, room)) {
      const issue = imageProblem(file);
      if (issue) {
        problem = issue;
        continue;
      }
      accepted.push({
        key: `shot-${Date.now()}-${accepted.length}-${Math.random().toString(36).slice(2, 7)}`,
        imageUrl: '',
        caption: '',
        file,
        preview: URL.createObjectURL(file),
      });
    }

    if (files.length > room) problem = `Only ${room} more fit — eight screenshots in total.`;
    setError(problem);
    if (accepted.length > 0) onChange([...shots, ...accepted]);
  };

  const setCaption = (key: string, caption: string) => {
    onChange(shots.map((shot) => (shot.key === key ? { ...shot, caption } : shot)));
  };

  const remove = (shot: ShotDraft) => {
    if (shot.preview.startsWith('blob:')) URL.revokeObjectURL(shot.preview);
    onChange(shots.filter((item) => item.key !== shot.key));
    setError('');
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= shots.length) return;

    const next = [...shots];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <fieldset className="space-y-3" data-testid="project-shots">
      <legend className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground">
        Case study screenshots
      </legend>
      <p className="text-[0.72rem] leading-relaxed text-muted-foreground">
        Shown in this order on the case study page. The caption doubles as the image description for
        screen readers.
      </p>

      {shots.length > 0 ? (
        <ul className="space-y-2.5">
          {shots.map((shot, index) => (
            <li
              key={shot.key}
              data-testid={`project-shot-${index}`}
              className="flex flex-col gap-3 rounded-xs border border-border bg-background p-2.5 sm:flex-row sm:items-start"
            >
              <div className="relative aspect-16/10 w-full shrink-0 overflow-hidden rounded-xs border border-border bg-surface-2 sm:w-28">
                {shot.preview ? (
                  <img src={shot.preview} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-muted-foreground">
                    <ImagePlus className="size-4" aria-hidden="true" />
                    <span className="sr-only">Screenshot without an image</span>
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="absolute left-1.5 top-1.5 rounded-full bg-background/85 px-1.5 py-0.5 font-mono text-[0.55rem] tracking-[0.08em] text-muted-foreground backdrop-blur-xs"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <label htmlFor={`shot-caption-${shot.key}`} className="sr-only">
                  Caption for screenshot {index + 1}
                </label>
                <input
                  id={`shot-caption-${shot.key}`}
                  type="text"
                  value={shot.caption}
                  maxLength={MAX_CAPTION}
                  disabled={disabled}
                  onChange={(event) => setCaption(shot.key, event.target.value)}
                  placeholder="Caption, e.g. “The weekly position screen”"
                  data-testid={`project-shot-caption-${index}`}
                  className={cn(adminInputClass(false), 'py-2 text-[0.84rem]')}
                />
                <p className="mt-1.5 truncate font-mono text-[0.56rem] uppercase tracking-widest text-muted-foreground/70">
                  {shot.file ? shot.file.name : 'already uploaded'}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1 sm:pt-0.5">
                <AdminIconButton
                  label={`Move screenshot ${index + 1} up`}
                  onClick={() => move(index, -1)}
                  disabled={disabled || index === 0}
                  data-testid={`project-shot-up-${index}`}
                >
                  <ArrowUp className="size-3.5" aria-hidden="true" />
                </AdminIconButton>
                <AdminIconButton
                  label={`Move screenshot ${index + 1} down`}
                  onClick={() => move(index, 1)}
                  disabled={disabled || index === shots.length - 1}
                  data-testid={`project-shot-down-${index}`}
                >
                  <ArrowDown className="size-3.5" aria-hidden="true" />
                </AdminIconButton>
                <AdminIconButton
                  label={`Remove screenshot ${index + 1}`}
                  onClick={() => remove(shot)}
                  disabled={disabled}
                  data-testid={`project-shot-remove-${index}`}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </AdminIconButton>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xs border border-dashed border-border bg-background/60 px-3.5 py-3 text-[0.78rem] leading-relaxed text-muted-foreground">
          No screenshots yet. The case study still works without them, but two or three make it read
          properly.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label
          className={cn(
            'inline-flex cursor-pointer items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring',
            disabled && 'cursor-not-allowed opacity-60',
          )}
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          Add screenshots
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            onChange={add}
            disabled={disabled || shots.length >= MAX_SHOTS}
            aria-label="Add case study screenshots"
            data-testid="project-shots-input"
            className="sr-only"
          />
        </label>
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
          {shots.length} / {MAX_SHOTS}
        </span>
      </div>

      <p className="text-[0.7rem] leading-relaxed text-muted-foreground">
        JPG, PNG, WebP, AVIF or GIF · up to 5 MB each.
      </p>

      {error ? (
        <p role="alert" className="font-mono text-[0.62rem] leading-relaxed text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
