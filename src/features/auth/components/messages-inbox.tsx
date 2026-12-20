import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Inbox, Mail, MailOpen, RefreshCw } from 'lucide-react';
import {
  formatMessageDate,
  MESSAGES_KEY,
  setMessageRead,
  useContactMessages,
  type ContactMessage,
} from '@/features/data/lib/messages';
import { AdminButton, AdminIconButton, Notice, Spinner } from '@/features/auth/components/ui';
import { cn } from '@/features/core/lib/utils';

interface MessagesInboxProps {
  query: ReturnType<typeof useContactMessages>;
  onNotice: (text: string, tone?: 'success' | 'error') => void;
}

type Filter = 'all' | 'unread';

export function MessagesInbox({ query, onNotice }: MessagesInboxProps) {
  const queryClient = useQueryClient();
  const messages = query.data ?? [];
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const unread = messages.filter((message) => !message.isRead).length;
  const visible = filter === 'unread' ? messages.filter((message) => !message.isRead) : messages;
  const selected = messages.find((message) => message.id === selectedId) ?? null;

  const mark = async (messageId: number, read: boolean, silent = false) => {
    setUpdatingId(messageId);
    try {
      await setMessageRead(messageId, read);
      await queryClient.invalidateQueries({ queryKey: MESSAGES_KEY });
      if (!silent) onNotice(read ? 'Marked as read.' : 'Marked as unread.');
    } catch (error) {
      onNotice(
        error instanceof Error ? error.message : 'The message could not be updated.',
        'error',
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const select = (message: ContactMessage) => {
    setSelectedId(message.id);
    if (!message.isRead) void mark(message.id, true, true);
  };

  return (
    <section aria-labelledby="admin-messages-title" data-testid="admin-messages">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">
            <span className="kicker-mark">//</span>
            inbox
          </p>
          <h2
            id="admin-messages-title"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground"
          >
            Messages
          </h2>
          <p className="mt-1.5 text-[0.88rem] leading-relaxed text-muted-foreground">
            {messages.length} total · {unread} unread
          </p>
        </div>
        <AdminIconButton
          label="Refresh inbox"
          onClick={() => void query.refetch()}
          disabled={query.isFetching}
          data-testid="admin-messages-refresh"
        >
          <RefreshCw
            className={cn('size-4', query.isFetching && 'animate-spin')}
            aria-hidden="true"
          />
        </AdminIconButton>
      </div>

      <div
        className="mt-6 flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter messages"
      >
        <button
          type="button"
          onClick={() => setFilter('all')}
          aria-pressed={filter === 'all'}
          data-testid="admin-messages-filter-all"
          className={cn(
            'rounded-full border px-3.5 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] transition-colors',
            filter === 'all'
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'border-border text-muted-foreground hover:text-foreground',
          )}
        >
          All {messages.length}
        </button>
        <button
          type="button"
          onClick={() => setFilter('unread')}
          aria-pressed={filter === 'unread'}
          data-testid="admin-messages-filter-unread"
          className={cn(
            'rounded-full border px-3.5 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] transition-colors',
            filter === 'unread'
              ? 'border-primary/40 bg-primary/10 text-primary'
              : 'border-border text-muted-foreground hover:text-foreground',
          )}
        >
          Unread {unread}
        </button>
      </div>

      {query.isPending ? (
        <div
          className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
          aria-busy="true"
        >
          <div className="space-y-2 rounded-lg border border-border bg-surface p-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="h-20 animate-pulse rounded-xs bg-surface-2" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-lg border border-border bg-surface" />
          <span className="sr-only">Loading messages.</span>
        </div>
      ) : query.isError ? (
        <div className="mt-6 rounded-lg border border-destructive/30 bg-destructive/4 p-6 text-center">
          <p className="font-display text-lg font-bold text-foreground">
            The inbox couldn&apos;t load.
          </p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {query.error instanceof Error ? query.error.message : 'Please try again.'}
          </p>
          <AdminButton variant="secondary" onClick={() => void query.refetch()} className="mt-4">
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </AdminButton>
        </div>
      ) : messages.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-border bg-surface/60 px-6 py-12 text-center">
          <span className="mx-auto grid size-10 place-items-center rounded-full border border-border bg-surface-2 text-muted-foreground">
            <Inbox className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-xl font-bold tracking-tight text-foreground">
            The inbox is clear.
          </p>
          <p className="mx-auto mt-2 max-w-sm text-[0.88rem] leading-relaxed text-muted-foreground">
            Contact form messages land here. They also arrive by email.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-surface">
            {visible.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-muted-foreground">No unread messages.</p>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-primary hover:underline"
                >
                  Show all messages
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-border/70 lg:max-h-[65dvh] lg:overflow-y-auto">
                {visible.map((message) => (
                  <li key={message.id}>
                    <button
                      type="button"
                      onClick={() => select(message)}
                      aria-current={selectedId === message.id ? 'true' : undefined}
                      data-testid={`message-row-${message.id}`}
                      className={cn(
                        'flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-2/60',
                        selectedId === message.id && 'bg-surface-2',
                        !message.isRead && selectedId !== message.id && 'bg-primary/4',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-1.5 size-1.5 shrink-0 rounded-full',
                          message.isRead ? 'bg-transparent' : 'bg-primary',
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <span
                            className={cn(
                              'truncate font-display text-sm font-bold tracking-tight',
                              message.isRead ? 'text-foreground/85' : 'text-foreground',
                            )}
                          >
                            {message.name}
                          </span>
                          <span className="font-mono text-[0.58rem] uppercase tracking-widest text-muted-foreground">
                            {formatMessageDate(message.createdAt)}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[0.72rem] text-muted-foreground">
                          {message.email}
                        </span>
                        <span className="mt-1 line-clamp-2 block text-[0.8rem] leading-relaxed text-muted-foreground">
                          {message.message}
                        </span>
                      </span>
                      {!message.isRead ? <span className="sr-only">Unread</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div
            className="min-w-0 rounded-lg border border-border bg-surface"
            data-testid="message-detail"
          >
            {selected ? (
              <>
                <div className="border-b border-border/70 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-bold tracking-tight text-foreground">
                        {selected.name}
                      </h3>
                      <a
                        href={`mailto:${encodeURIComponent(selected.email)}`}
                        className="mt-0.5 inline-flex items-center gap-1.5 break-all text-[0.78rem] text-muted-foreground hover:text-primary"
                      >
                        <Mail className="size-3.5" aria-hidden="true" />
                        {selected.email}
                      </a>
                    </div>
                    <span className="shrink-0 font-mono text-[0.58rem] uppercase tracking-widest text-muted-foreground">
                      {formatMessageDate(selected.createdAt)}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent('Re: your message to Sergio Jurado')}`}
                      data-testid="message-reply"
                      className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      <Mail className="size-3.5" aria-hidden="true" />
                      Reply by email
                    </a>
                    <AdminButton
                      variant="secondary"
                      onClick={() => void mark(selected.id, !selected.isRead)}
                      loading={updatingId === selected.id}
                      data-testid="message-toggle-read"
                    >
                      {selected.isRead ? (
                        <Mail className="size-4" aria-hidden="true" />
                      ) : (
                        <MailOpen className="size-4" aria-hidden="true" />
                      )}
                      {selected.isRead ? 'Mark unread' : 'Mark read'}
                    </AdminButton>
                    {updatingId === selected.id ? (
                      <Spinner className="size-4 text-muted-foreground" />
                    ) : null}
                  </div>
                </div>
                <p className="whitespace-pre-wrap p-5 text-[0.9rem] leading-relaxed text-foreground/85">
                  {selected.message}
                </p>
              </>
            ) : (
              <div className="grid min-h-56 place-items-center p-8 text-center">
                <div>
                  <span className="mx-auto grid size-10 place-items-center rounded-full border border-border bg-surface-2 text-muted-foreground">
                    <MailOpen className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm text-muted-foreground">Select a message to read it.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {filter === 'unread' && unread === 0 && messages.length > 0 ? (
        <Notice className="mt-4" tone="success">
          Everything is read.
        </Notice>
      ) : null}
    </section>
  );
}
