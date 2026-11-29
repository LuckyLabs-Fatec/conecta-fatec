'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AppNotification, NotificationsPage } from '@/domain/notifications/types';
import http from '@/presentation/lib/http';

const API_NOTIFICATIONS = '/notifications';
const UNREAD_POLL_INTERVAL_MS = 30_000;
const LIST_LIMIT = 15;

export const notificationKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
  unreadCount: () => [...notificationKeys.all, 'unread-count'] as const,
};

interface UseNotificationsOptions {
  /** Only poll when there is a logged-in user. */
  enabled: boolean;
  /** Fetch the list only while the panel is open; the badge count is always polled. */
  listEnabled: boolean;
}

export const useNotifications = ({ enabled, listEnabled }: UseNotificationsOptions) => {
  const queryClient = useQueryClient();

  const unreadQuery = useQuery({
    queryKey: notificationKeys.unreadCount(),
    enabled,
    refetchInterval: UNREAD_POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: false,
    queryFn: async () => {
      const response = await http.get<{ count: number }>(`${API_NOTIFICATIONS}/unread-count`);
      return response.data.count;
    },
  });

  const listQuery = useQuery({
    queryKey: notificationKeys.list(),
    enabled: enabled && listEnabled,
    staleTime: 0,
    retry: false,
    queryFn: async () => {
      const response = await http.get<NotificationsPage>(API_NOTIFICATIONS, {
        params: { page: 1, limit: LIST_LIMIT },
      });
      return response.data.items;
    },
  });

  const markRead = (ids: 'all' | string) => {
    const readAt = new Date().toISOString();

    queryClient.setQueryData<AppNotification[]>(notificationKeys.list(), (items) =>
      items?.map((item) => (ids === 'all' || item.id === ids) && !item.readAt ? { ...item, readAt } : item),
    );
  };

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await http.patch(`${API_NOTIFICATIONS}/${id}/read`);
    },
    onMutate: (id) => {
      const wasUnread = listQuery.data?.some((item) => item.id === id && !item.readAt) ?? false;
      markRead(id);
      if (wasUnread) {
        queryClient.setQueryData<number>(notificationKeys.unreadCount(), (count) => Math.max(0, (count ?? 1) - 1));
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await http.patch(`${API_NOTIFICATIONS}/read-all`);
    },
    onMutate: () => {
      markRead('all');
      queryClient.setQueryData<number>(notificationKeys.unreadCount(), 0);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });

  return {
    notifications: listQuery.data ?? [],
    unreadCount: unreadQuery.data ?? 0,
    loading: listQuery.isLoading,
    error: listQuery.error instanceof Error ? listQuery.error.message : null,
    refetch: () => listQuery.refetch(),
    markAsRead: markAsReadMutation.mutate,
    markAllAsRead: () => markAllAsReadMutation.mutate(),
    markingAll: markAllAsReadMutation.isPending,
  };
};
