import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/features/core/components/link';
import { ArrowUpRight, FolderOpen, FileText, Inbox, LogOut, User, Wrench } from 'lucide-react';
import { auth } from '@/features/auth/integrations/autobase/client';
import { useAdminProjects } from '@/features/works/lib/projects';
import { useContactMessages } from '@/features/data/lib/messages';
import { AdminTopBar } from '@/features/auth/components/admin-top-bar';
import { ProjectsManager } from '@/features/auth/components/projects-manager';
import { MessagesInbox } from '@/features/auth/components/messages-inbox';
import { SkillsManager } from '@/features/auth/components/skills-manager';
import { ResumeManager } from '@/features/auth/components/resume-manager';
import { AdminButton, Notice } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

type Tab = 'projects' | 'skills' | 'messages' | 'resume';

interface AdminDashboardProps {
  ownerEmail: string;
}

export function AdminDashboard({ ownerEmail }: AdminDashboardProps) {
  const [tab, setTab] = useState<Tab>('projects');
  const [notice, setNotice] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const noticeTimer = useRef<number | undefined>(undefined);

  const projectsQuery = useAdminProjects();
  const messagesQuery = useContactMessages(true);
  const unread = messagesQuery.data?.filter((message) => !message.isRead).length ?? 0;

  const showNotice = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    setNotice({ text, tone });
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 5000);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(noticeTimer.current);
  }, []);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await auth.signOut();
    } finally {
      window.location.replace('/');
    }
  };

  return (
    <div className="min-h-dvh">
      <AdminTopBar>
        <Link
          to="/"
          data-testid="admin-view-site"
          className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <ArrowUpRight className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">View site</span>
          <span className="sr-only sm:hidden">View site</span>
        </Link>
        <Link
          to="/auth/account"
          data-testid="admin-account-link"
          className="inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <User className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Account</span>
          <span className="sr-only sm:hidden">Account</span>
        </Link>
        <AdminButton
          variant="secondary"
          onClick={() => void signOut()}
          loading={signingOut}
          aria-label="Sign out"
          data-testid="admin-sign-out"
        >
          <LogOut className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Sign out</span>
        </AdminButton>
      </AdminTopBar>

      <main id="admin-content" className="page-shell py-10 sm:py-12">
        <p className="kicker">
          <span className="kicker-mark">//</span>
          studio
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tightest text-foreground sm:text-4xl">
          Admin
        </h1>
        <p className="mt-2 max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">
          Publish work and the case studies behind it, tune the stack, keep your CV current, and
          read what arrived.
        </p>
        <p className="mt-1.5 break-all font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted-foreground">
          signed in as {ownerEmail}
        </p>

        {notice ? (
          <Notice tone={notice.tone} className="mt-6">
            {notice.text}
          </Notice>
        ) : null}

        <div
          role="group"
          aria-label="Admin sections"
          className="mt-8 inline-flex flex-wrap gap-1 rounded-full border border-border bg-surface p-1"
        >
          <button
            type="button"
            onClick={() => setTab('projects')}
            aria-pressed={tab === 'projects'}
            data-testid="admin-tab-projects"
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[0.64rem] uppercase tracking-[0.14em] transition-colors',
              tab === 'projects'
                ? 'bg-surface-2 text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <FolderOpen className="size-3.5" aria-hidden="true" />
            Projects
            <span className="rounded-full bg-background px-1.5 py-0.5 text-[0.58rem] text-muted-foreground">
              {projectsQuery.data?.length ?? '—'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('skills')}
            aria-pressed={tab === 'skills'}
            data-testid="admin-tab-skills"
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[0.64rem] uppercase tracking-[0.14em] transition-colors',
              tab === 'skills'
                ? 'bg-surface-2 text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Wrench className="size-3.5" aria-hidden="true" />
            Skills
          </button>
          <button
            type="button"
            onClick={() => setTab('messages')}
            aria-pressed={tab === 'messages'}
            data-testid="admin-tab-messages"
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[0.64rem] uppercase tracking-[0.14em] transition-colors',
              tab === 'messages'
                ? 'bg-surface-2 text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Inbox className="size-3.5" aria-hidden="true" />
            Messages
            {unread > 0 ? (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-[0.58rem] font-semibold text-primary-foreground">
                {unread}
                <span className="sr-only"> unread</span>
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => setTab('resume')}
            aria-pressed={tab === 'resume'}
            data-testid="admin-tab-resume"
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[0.64rem] uppercase tracking-[0.14em] transition-colors',
              tab === 'resume'
                ? 'bg-surface-2 text-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <FileText className="size-3.5" aria-hidden="true" />
            Resume
          </button>
        </div>

        <div className="mt-8">
          {tab === 'projects' ? (
            <ProjectsManager onNotice={showNotice} />
          ) : tab === 'skills' ? (
            <SkillsManager onNotice={showNotice} />
          ) : tab === 'resume' ? (
            <ResumeManager />
          ) : (
            <MessagesInbox query={messagesQuery} onNotice={showNotice} />
          )}
        </div>

        <p className="mt-14 border-t border-border/70 pt-5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground/70">
          private admin · this page is not linked from the portfolio
        </p>
      </main>
    </div>
  );
}
