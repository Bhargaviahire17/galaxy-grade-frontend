'use client';

import { useEffect } from 'react';
import { mutate } from 'swr';
import { useSocketNotifications } from './use-socket-notifications';

const TASK_NOTIFICATION_TYPES = new Set([
  'TASK_ASSIGNED',
  'TASK_APPROVED',
  'TASK_REJECTED',
  'TASK_COMPLETED', // submitted
]);

/**
 * Listens for task-related WebSocket notifications and revalidates task SWR caches.
 * Drop this hook into any task view component.
 */
export function useTaskSocket() {
  const { isConnected } = useSocketNotifications({
    onNotification: (notification) => {
      if (!TASK_NOTIFICATION_TYPES.has(notification.type as string)) return;

      // Revalidate all task-related SWR keys
      mutate((key: unknown) => {
        if (typeof key !== 'string') return false;
        return (
          key.startsWith('tasks') ||
          key.startsWith('my-tasks') ||
          key.startsWith('team-tasks') ||
          key.startsWith('task-')
        );
      });
    },
  });

  return { isConnected };
}
