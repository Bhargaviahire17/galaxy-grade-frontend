'use client';

import { useCallback, useEffect } from 'react';
import { useNotificationsStore } from '@/stores/notifications.store';
import type { Notification } from '@/lib/types';

// Single source of truth: Use Zustand store instead of duplicate SWR fetching
// This prevents 429 errors from double polling

export function useNotifications(unreadOnly = false) {
  const {
    notifications: allNotifications,
    isLoading,
    error,
    hasFetched,
    fetchNotifications,
    markAsRead: storeMarkAsRead,
    markAllAsRead: storeMarkAllAsRead,
    deleteNotification: storeDeleteNotification,
  } = useNotificationsStore();

  // Initial fetch only once
  useEffect(() => {
    if (!hasFetched) {
      fetchNotifications();
    }
  }, [hasFetched, fetchNotifications]);

  // Filter notifications if needed
  const notifications = unreadOnly
    ? allNotifications.filter(n => !n.isRead)
    : allNotifications;

  const unreadCount = allNotifications.filter(n => !n.isRead).length;

  const markAsRead = useCallback(async (id: string) => {
    await storeMarkAsRead(id);
    return { success: true };
  }, [storeMarkAsRead]);

  const markAllAsRead = useCallback(async () => {
    await storeMarkAllAsRead();
    return { success: true };
  }, [storeMarkAllAsRead]);

  const deleteNotification = useCallback(async (id: string) => {
    await storeDeleteNotification(id);
    return { success: true };
  }, [storeDeleteNotification]);

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: fetchNotifications,
  };
}

export function useUnreadCount() {
  const { unreadCount, fetchUnreadCount } = useNotificationsStore();

  return {
    count: unreadCount,
    isLoading: false,
    error: null,
    refresh: fetchUnreadCount,
  };
}

export default useNotifications;
