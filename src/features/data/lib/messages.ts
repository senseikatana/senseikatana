import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchMessages as fetchMessagesApi,
  isBackendConfigured,
  subscribeEvents,
  updateMessageRead,
} from '@/features/data/integrations/neon/client';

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

async function fetchMessages(): Promise<ContactMessage[]> {
  if (!isBackendConfigured) throw new Error('The inbox is not connected yet.');

  const { messages } = await fetchMessagesApi();

  return (messages as ContactMessageRow[]).map((row) => ({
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

    return subscribeEvents(() => {
      void queryClient.invalidateQueries({ queryKey: MESSAGES_KEY });
    });
  }, [enabled, queryClient]);

  return query;
}

export async function setMessageRead(messageId: number, read: boolean): Promise<void> {
  await updateMessageRead(messageId, read);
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
