import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Check, ChevronDown, ChevronUp, Pencil, RefreshCw, Trash2, X } from 'lucide-react';
import {
  MAX_SKILL_NAME,
  SKILLS_KEY,
  createSkill,
  deleteSkill,
  groupSkills,
  persistSkillOrder,
  renameSkill,
  useAdminSkills,
  validateSkillName,
  type Skill,
  type SkillGroup,
} from '@/features/data/lib/skills';
import { AdminButton, AdminIconButton, adminInputClass } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

type Notify = (text: string, tone?: 'success' | 'error') => void;

interface SkillsManagerProps {
  onNotice: Notify;
}

export function SkillsManager({ onNotice }: SkillsManagerProps) {
  const skillsQuery = useAdminSkills();
  const groups = groupSkills(skillsQuery.data ?? []);

  return (
    <section aria-labelledby="admin-skills-title" data-testid="admin-skills">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">
            <span className="kicker-mark">//</span>
            toolkit
          </p>
          <h2
            id="admin-skills-title"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground"
          >
            Skills
          </h2>
          <p className="mt-1.5 max-w-xl text-[0.88rem] leading-relaxed text-muted-foreground">
            What visitors see in the Stack section, grouped into four fixed categories. Changes
            appear on the public page as soon as you save.
          </p>
        </div>
      </div>

      {skillsQuery.isPending ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-2" aria-busy="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-lg border border-border bg-surface"
            />
          ))}
          <span className="sr-only">Loading skills.</span>
        </div>
      ) : skillsQuery.isError ? (
        <div className="mt-8 rounded-lg border border-destructive/30 bg-destructive/4 p-6 text-center">
          <p className="font-display text-lg font-bold text-foreground">
            The skills couldn&apos;t load.
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {skillsQuery.error instanceof Error ? skillsQuery.error.message : 'Please try again.'}
          </p>
          <AdminButton
            variant="secondary"
            onClick={() => void skillsQuery.refetch()}
            className="mt-4"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </AdminButton>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {groups.map((group) => (
            <SkillGroupCard key={group.key} group={group} onNotice={onNotice} />
          ))}
        </div>
      )}
    </section>
  );
}

interface SkillGroupCardProps {
  group: SkillGroup;
  onNotice: Notify;
}

function SkillGroupCard({ group, onNotice }: SkillGroupCardProps) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState('');
  const [addError, setAddError] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState('');
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [focusId, setFocusId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = () => queryClient.invalidateQueries({ queryKey: SKILLS_KEY });
  const testId = `admin-skill-group-${group.key}`;

  const fail = (error: unknown, fallback: string) => {
    const message = error instanceof Error ? error.message : fallback;
    return message;
  };

  const add = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const problem = validateSkillName(draft, group.items);
    if (problem) {
      setAddError(problem);
      return;
    }

    setBusy(true);
    setAddError('');

    try {
      const nextOrder = Math.max(0, ...group.items.map((item) => item.sortOrder)) + 1;
      await createSkill(group.key, draft, nextOrder);
      await refresh();
      onNotice(`“${draft.trim()}” added to ${group.label}.`);
      setDraft('');
    } catch (error) {
      setAddError(fail(error, 'That skill could not be added.'));
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (skill: Skill) => {
    setConfirmId(null);
    setEditingId(skill.id);
    setEditValue(skill.name);
    setEditError('');
  };

  const stopEdit = () => {
    setFocusId(editingId);
    setEditingId(null);
    setEditError('');
  };

  const saveEdit = async (event: FormEvent<HTMLFormElement>, skill: Skill) => {
    event.preventDefault();
    if (busy) return;

    const problem = validateSkillName(editValue, group.items, skill.id);
    if (problem) {
      setEditError(problem);
      return;
    }
    if (editValue.trim() === skill.name.trim()) {
      stopEdit();
      return;
    }

    setBusy(true);
    try {
      await renameSkill(skill.id, editValue);
      await refresh();
      onNotice(`Renamed to “${editValue.trim()}”.`);
      stopEdit();
    } catch (error) {
      setEditError(fail(error, 'That name could not be saved.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (skill: Skill) => {
    if (busy) return;

    setBusy(true);
    try {
      await deleteSkill(skill.id);
      await refresh();
      onNotice(`“${skill.name}” removed from ${group.label}.`);
      setConfirmId(null);
    } catch (error) {
      onNotice(fail(error, 'That skill could not be deleted.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (busy || target < 0 || target >= group.items.length) return;

    const reordered = [...group.items];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];

    setBusy(true);
    try {
      await persistSkillOrder(reordered);
      await refresh();
      onNotice(`Order updated in ${group.label}.`);
    } catch (error) {
      await refresh();
      onNotice(fail(error, 'The order could not be saved.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  const onEditKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      stopEdit();
    }
  };

  return (
    <div
      data-testid={testId}
      className="flex flex-col rounded-lg border border-border bg-surface p-5"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-border/70 pb-3">
        <div>
          <h3
            id={`${testId}-title`}
            className="font-mono text-[0.64rem] uppercase tracking-[0.18em] text-foreground"
          >
            <span aria-hidden="true" className="mr-1.5 text-primary">
              #
            </span>
            {group.label}
          </h3>
          <p className="mt-1 text-[0.76rem] leading-relaxed text-muted-foreground">{group.note}</p>
        </div>
        <span
          aria-hidden="true"
          className="shrink-0 font-mono text-[0.58rem] tracking-widest text-muted-foreground/70"
        >
          {String(group.items.length).padStart(2, '0')}
        </span>
      </div>

      {group.items.length === 0 ? (
        <p className="border-b border-border/60 py-4 text-[0.8rem] leading-relaxed text-muted-foreground">
          Nothing here yet. Add the first one below.
        </p>
      ) : (
        <ul className="divide-y divide-border/60">
          {group.items.map((skill, index) => (
            <li
              key={skill.id}
              data-testid={`admin-skill-${skill.id}`}
              className="flex items-center gap-1.5 py-1"
            >
              <span
                aria-hidden="true"
                className="w-4 shrink-0 font-mono text-[0.55rem] text-muted-foreground/50"
              >
                {String(index + 1).padStart(2, '0')}
              </span>

              {editingId === skill.id ? (
                <form
                  onSubmit={(event) => void saveEdit(event, skill)}
                  className="flex min-w-0 flex-1 items-start gap-1.5"
                >
                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(event) => {
                        setEditValue(event.target.value);
                        if (editError) setEditError('');
                      }}
                      onKeyDown={onEditKeyDown}
                      maxLength={MAX_SKILL_NAME}
                      autoFocus
                      disabled={busy}
                      aria-label={`Rename ${skill.name}`}
                      aria-invalid={Boolean(editError)}
                      aria-describedby={editError ? `${testId}-edit-error` : undefined}
                      data-testid={`admin-skill-edit-${skill.id}`}
                      className={cn(adminInputClass(Boolean(editError)), 'py-1.5 text-[0.82rem]')}
                    />
                    {editError ? (
                      <p
                        id={`${testId}-edit-error`}
                        role="alert"
                        className="mt-1 font-mono text-[0.58rem] leading-relaxed text-destructive"
                      >
                        {editError}
                      </p>
                    ) : null}
                  </div>
                  <AdminIconButton
                    type="submit"
                    label={`Save name for ${skill.name}`}
                    disabled={busy}
                    className="size-7"
                    data-testid={`admin-skill-save-${skill.id}`}
                  >
                    <Check className="size-3.5" aria-hidden="true" />
                  </AdminIconButton>
                  <AdminIconButton
                    label="Cancel rename"
                    onClick={stopEdit}
                    disabled={busy}
                    className="size-7"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </AdminIconButton>
                </form>
              ) : confirmId === skill.id ? (
                <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 truncate text-[0.8rem] text-foreground">
                    Delete “{skill.name}”?
                  </p>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <AdminButton
                      variant="danger"
                      onClick={() => void remove(skill)}
                      disabled={busy}
                      className="px-3 py-1 text-[0.72rem]"
                      data-testid={`admin-skill-delete-confirm-${skill.id}`}
                    >
                      Delete
                    </AdminButton>
                    <AdminButton
                      variant="ghost"
                      onClick={() => setConfirmId(null)}
                      disabled={busy}
                      className="px-2.5 py-1 text-[0.72rem]"
                    >
                      Cancel
                    </AdminButton>
                  </div>
                </div>
              ) : (
                <>
                  <span className="min-w-0 flex-1 truncate font-mono text-[0.8rem] text-foreground">
                    {skill.name}
                  </span>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <AdminIconButton
                      label={`Move ${skill.name} up`}
                      onClick={() => void move(index, -1)}
                      disabled={busy || index === 0}
                      className="size-7"
                      data-testid={`admin-skill-up-${skill.id}`}
                    >
                      <ChevronUp className="size-3.5" aria-hidden="true" />
                    </AdminIconButton>
                    <AdminIconButton
                      label={`Move ${skill.name} down`}
                      onClick={() => void move(index, 1)}
                      disabled={busy || index === group.items.length - 1}
                      className="size-7"
                      data-testid={`admin-skill-down-${skill.id}`}
                    >
                      <ChevronDown className="size-3.5" aria-hidden="true" />
                    </AdminIconButton>
                    <AdminIconButton
                      label={`Rename ${skill.name}`}
                      onClick={() => startEdit(skill)}
                      disabled={busy}
                      className="size-7"
                      autoFocus={focusId === skill.id}
                      data-testid={`admin-skill-rename-${skill.id}`}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </AdminIconButton>
                    <AdminIconButton
                      label={`Delete ${skill.name}`}
                      onClick={() => {
                        setEditingId(null);
                        setConfirmId(skill.id);
                      }}
                      disabled={busy}
                      className="size-7"
                      data-testid={`admin-skill-delete-${skill.id}`}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </AdminIconButton>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={(event) => void add(event)}
        noValidate
        className="mt-3 flex items-start gap-2 border-t border-border/70 pt-3"
      >
        <div className="min-w-0 flex-1">
          <input
            type="text"
            name={`skill-${group.key}`}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              if (addError) setAddError('');
            }}
            maxLength={MAX_SKILL_NAME}
            disabled={busy}
            placeholder="add a skill…"
            aria-label={`Add a skill to ${group.label}`}
            aria-invalid={Boolean(addError)}
            aria-describedby={addError ? `${testId}-add-error` : undefined}
            data-testid={`admin-skill-add-input-${group.key}`}
            className={cn(adminInputClass(Boolean(addError)), 'py-2 text-[0.85rem]')}
          />
          {addError ? (
            <p
              id={`${testId}-add-error`}
              role="alert"
              className="mt-1.5 font-mono text-[0.58rem] leading-relaxed text-destructive"
            >
              {addError}
            </p>
          ) : null}
        </div>
        <AdminButton
          type="submit"
          variant="secondary"
          disabled={busy}
          data-testid={`admin-skill-add-${group.key}`}
        >
          Add
        </AdminButton>
      </form>
    </div>
  );
}
