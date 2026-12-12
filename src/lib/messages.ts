import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { db, isBackendConfigured } from '@/integrations/autobase/client';

interface ContactMessageRow {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
  is_read: boolean | number | null;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export const MESSAGES_KEY = ['messages'] as const;

function uniqueId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

async function fetchMessages(): Promise<ContactMessage[]> {
  if (!isBackendConfigured) throw new Error('The inbox is not connected yet.');

  const { data, error } = await db
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as ContactMessageRow[]).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    createdAt: row.created_at,
    isRead: Boolean(row.is_read),
  }));
}

export function useContactMessages(enabled = true) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: MESSAGES_KEY,
    queryFn: fetchMessages,
    enabled,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (!enabled || !isBackendConfigured) return;

    const channel = db
      .channel(`messages-live-${uniqueId()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_messages' }, () => {
        void queryClient.invalidateQueries({ queryKey: MESSAGES_KEY });
      })
      .subscribe();

    return () => {
      void db.removeChannel(channel);
    };
  }, [enabled, queryClient]);

  return query;
}

export async function setMessageRead(messageId: number, read: boolean): Promise<void> {
  const { error } = await db.from('contact_messages').update({ is_read: read }).eq('id', messageId);
  if (error) throw new Error(error.message);
}

export function formatMessageDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
