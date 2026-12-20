import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useQueryClient } from '@tanstack/react-query';
import {
  ChevronDown,
  ChevronUp,
  ImageOff,
  Pencil,
  Plus,
  RefreshCw,
  Star,
  Trash2,
} from 'lucide-react';
import {
  PROJECTS_KEY,
  deleteProject,
  persistProjectOrder,
  useAdminProjects,
  type Project,
} from '@/features/works/lib/projects';
import { ProjectFormDialog } from '@/features/auth/components/project-form-dialog';
import { AdminButton, AdminIconButton, Notice, Spinner } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

interface ProjectsManagerProps {
  onNotice: (text: string, tone?: 'success' | 'error') => void;
}

const ADMIN_QUERY_KEY = [...PROJECTS_KEY, 'admin'];

export function ProjectsManager({ onNotice }: ProjectsManagerProps) {
  const queryClient = useQueryClient();
  const projectsQuery = useAdminProjects();
  const projects = projectsQuery.data ?? [];
  const [formProject, setFormProject] = useState<Project | 'new' | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [reordering, setReordering] = useState(false);

  const defaultSortOrder = Math.max(0, ...projects.map((project) => project.sortOrder)) + 1;

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (reordering || target < 0 || target >= projects.length) return;

    const reordered = [...projects];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    const previous = projects;

    setReordering(true);
    queryClient.setQueryData(
      ADMIN_QUERY_KEY,
      reordered.map((project, order) => ({ ...project, sortOrder: order + 1 })),
    );

    try {
      await persistProjectOrder(reordered);
      await queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
      onNotice('Order updated.');
    } catch (error) {
      queryClient.setQueryData(ADMIN_QUERY_KEY, previous);
      await queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
      onNotice(error instanceof Error ? error.message : 'The order could not be saved.', 'error');
    } finally {
      setReordering(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setDeleteError('');

    try {
      await deleteProject(deleteTarget.id);
      await queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
      onNotice(`“${deleteTarget.title}” deleted.`);
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'The project could not be deleted.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section aria-labelledby="admin-projects-title" data-testid="admin-projects">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">
            <span className="kicker-mark">//</span>
            gallery
          </p>
          <h2
            id="admin-projects-title"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground"
          >
            Projects
          </h2>
          <p className="mt-1.5 max-w-xl text-[0.88rem] leading-relaxed text-muted-foreground">
            {projects.length} in the gallery. Featured work leads the public page; the rest follow
            this order.
          </p>
        </div>
        <AdminButton onClick={() => setFormProject('new')} data-testid="admin-new-project">
          <Plus className="size-4" aria-hidden="true" />
          New project
        </AdminButton>
      </div>

      {projectsQuery.isPending ? (
        <div className="mt-8 space-y-3" aria-busy="true">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-md border border-border bg-surface"
            />
          ))}
          <span className="sr-only">Loading projects.</span>
        </div>
      ) : projectsQuery.isError ? (
        <div className="mt-8 rounded-lg border border-destructive/30 bg-destructive/4 p-6 text-center">
          <p className="font-display text-lg font-bold text-foreground">
            The projects couldn&apos;t load.
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {projectsQuery.error instanceof Error
              ? projectsQuery.error.message
              : 'Please try again.'}
          </p>
          <AdminButton
            variant="secondary"
            onClick={() => void projectsQuery.refetch()}
            className="mt-4"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </AdminButton>
        </div>
      ) : projects.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
          <p className="font-display text-xl font-bold tracking-tight text-foreground">
            Nothing here yet.
          </p>
          <p className="mx-auto mt-2 max-w-sm text-[0.88rem] leading-relaxed text-muted-foreground">
            Add the first project and it appears in the public gallery straight away.
          </p>
          <AdminButton onClick={() => setFormProject('new')} className="mt-5">
            <Plus className="size-4" aria-hidden="true" />
            Add a project
          </AdminButton>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {projects.map((project, index) => (
            <li
              key={project.id}
              data-testid={`project-row-${project.id}`}
              className={cn(
                'flex flex-col gap-4 rounded-md border border-border bg-surface p-4 transition-opacity sm:flex-row sm:items-center',
                reordering && 'opacity-80',
              )}
            >
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xs border border-border bg-surface-2 sm:h-16 sm:w-24">
                {project.image ? (
                  <img src={project.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-muted-foreground">
                    <ImageOff className="size-4" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                    {project.title}
                  </h3>
                  {project.featured ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/[0.07] px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-accent">
                      <Star className="size-2.5" aria-hidden="true" />
                      featured
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted-foreground">
                  /{project.slug} · order {project.sortOrder}
                </p>
                <p className="mt-1 line-clamp-2 text-[0.85rem] leading-relaxed text-muted-foreground">
                  {project.summary}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <AdminIconButton
                  label={`Move ${project.title} up`}
                  onClick={() => void move(index, -1)}
                  disabled={index === 0 || reordering}
                  data-testid={`project-move-up-${project.id}`}
                >
                  <ChevronUp className="size-4" aria-hidden="true" />
                </AdminIconButton>
                <AdminIconButton
                  label={`Move ${project.title} down`}
                  onClick={() => void move(index, 1)}
                  disabled={index === projects.length - 1 || reordering}
                  data-testid={`project-move-down-${project.id}`}
                >
                  <ChevronDown className="size-4" aria-hidden="true" />
                </AdminIconButton>
                <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
                <AdminIconButton
                  label={`Edit ${project.title}`}
                  onClick={() => setFormProject(project)}
                  data-testid={`project-edit-${project.id}`}
                >
                  <Pencil className="size-4" aria-hidden="true" />
                </AdminIconButton>
                <AdminIconButton
                  label={`Delete ${project.title}`}
                  onClick={() => {
                    setDeleteError('');
                    setDeleteTarget(project);
                  }}
                  className="hover:border-destructive/40 hover:text-destructive"
                  data-testid={`project-delete-${project.id}`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </AdminIconButton>
              </div>
            </li>
          ))}
        </ul>
      )}

      {reordering ? (
        <p
          role="status"
          className="mt-3 flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted-foreground"
        >
          <Spinner className="size-3.5" /> Saving order…
        </p>
      ) : null}

      {formProject ? (
        <ProjectFormDialog
          key={formProject === 'new' ? 'new' : formProject.id}
          project={formProject === 'new' ? null : formProject}
          defaultSortOrder={defaultSortOrder}
          onClose={() => setFormProject(null)}
          onSaved={(title) => {
            setFormProject(null);
            onNotice(`“${title}” saved.`);
          }}
        />
      ) : null}

      <Dialog.Root
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-background/85 backdrop-blur-xs data-[state=open]:animate-fade-in" />
          {deleteTarget ? (
            <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-1.5rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-surface p-6 shadow-2xl data-[state=open]:animate-dialog-in">
              <p className="kicker">
                <span className="kicker-mark">//</span>
                delete project
              </p>
              <Dialog.Title className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground">
                Delete “{deleteTarget.title}”?
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-[0.88rem] leading-relaxed text-muted-foreground">
                It leaves the public gallery immediately, and its case study and screenshots go with
                it. This can&apos;t be undone.
              </Dialog.Description>

              {deleteError ? (
                <Notice tone="error" className="mt-4">
                  {deleteError}
                </Notice>
              ) : null}

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <AdminButton
                  variant="secondary"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  data-testid="project-delete-cancel"
                >
                  Cancel
                </AdminButton>
                <AdminButton
                  variant="danger"
                  onClick={() => void confirmDelete()}
                  loading={deleting}
                  data-testid="project-delete-confirm"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Delete project
                </AdminButton>
              </div>
            </Dialog.Content>
          ) : null}
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
