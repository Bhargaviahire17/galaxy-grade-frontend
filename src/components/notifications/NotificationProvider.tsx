'use client';

import React, { useEffect, useCallback, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  useNotificationsStore, 
  Notification, 
  NotificationType,
  NotificationPriority 
} from '@/stores/notifications.store';
import { useAuthStore } from '@/stores/auth.store';
import { SmartToast, ToastNotification, showToast, dismissAllToasts } from './SmartToast';
import { useSocketNotifications } from '@/hooks/use-socket-notifications';
import { cn } from '@/lib/utils';
import { 
  Bell, 
  WifiOff, 
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

// Connection status indicator
interface ConnectionStatusProps {
  isConnected: boolean;
  isReconnecting: boolean;
  reconnectAttempt: number;
  maxAttempts: number;
}

function ConnectionStatus({ 
  isConnected, 
  isReconnecting, 
  reconnectAttempt, 
  maxAttempts 
}: ConnectionStatusProps) {
  if (isConnected) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        'fixed top-4 left-1/2 -translate-x-1/2 z-50',
        'flex items-center gap-2 px-4 py-2 rounded-full',
        'bg-slate-900/95 backdrop-blur-xl border border-slate-700/50',
        'shadow-lg'
      )}
    >
      {isReconnecting ? (
        <>
          <RefreshCw className="w-4 h-4 text-amber-400 animate-spin" />
          <span className="text-sm text-slate-300">
            Reconnecting... ({reconnectAttempt}/{maxAttempts})
          </span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4 text-red-400" />
          <span className="text-sm text-slate-300">
            Connection lost. Using fallback polling.
          </span>
        </>
      )}
    </motion.div>
  );
}

// Convert store notification to toast notification
const toToastNotification = (notification: Notification): ToastNotification => {
  // Generate action URL based on type and metadata
  let actionUrl: string | undefined;
  let actionLabel: string | undefined;

  switch (notification.type) {
    case NotificationType.TASK_ASSIGNED:
    case NotificationType.TASK_APPROVED:
    case NotificationType.TASK_REJECTED:
    case NotificationType.TASK_COMPLETED:
    case NotificationType.TASK_OVERDUE:
      actionUrl = notification.referenceId 
        ? `/tasks?id=${notification.referenceId}` 
        : '/tasks';
      actionLabel = 'View Task';
      break;

    case NotificationType.USER_CREATED:
    case NotificationType.USER_ROLE_CHANGED:
    case NotificationType.USER_ONBOARDED:
      actionUrl = notification.metadata?.newUserId 
        ? `/users?id=${notification.metadata.newUserId}` 
        : '/users';
      actionLabel = 'View User';
      break;

    case NotificationType.STAR_AWARDED:
    case NotificationType.LEVEL_UP:
    case NotificationType.BONUS_AWARDED:
      actionUrl = '/profile';
      actionLabel = 'View Profile';
      break;

    case NotificationType.SECURITY_SUSPICIOUS_ACTIVITY:
    case NotificationType.SECURITY_PASSWORD_CHANGED:
    case NotificationType.SECURITY_LOGIN_ATTEMPT:
      actionUrl = '/settings/security';
      actionLabel = 'Security Settings';
      break;

    case NotificationType.SYSTEM_ALERT:
    case NotificationType.SYSTEM_ERROR:
      actionUrl = '/notifications';
      actionLabel = 'View Details';
      break;
  }

  return {
    id: notification.id,
    type: notification.type,
    priority: notification.priority,
    title: notification.title || getDefaultTitle(notification.type),
    message: notification.message,
    actionUrl,
    actionLabel,
    createdAt: notification.createdAt,
    metadata: notification.metadata,
  };
};

const getDefaultTitle = (type: NotificationType): string => {
  const titles: Record<NotificationType, string> = {
    [NotificationType.TASK_ASSIGNED]: 'New Task Assigned',
    [NotificationType.TASK_APPROVED]: 'Task Approved',
    [NotificationType.TASK_REJECTED]: 'Task Rejected',
    [NotificationType.TASK_COMPLETED]: 'Task Submitted',
    [NotificationType.TASK_OVERDUE]: 'Task Overdue',
    [NotificationType.STAR_AWARDED]: 'Star Awarded',
    [NotificationType.STAR_LIMIT_REACHED]: 'Star Limit Reached',
    [NotificationType.USER_CREATED]: 'New User Created',
    [NotificationType.USER_ROLE_CHANGED]: 'Role Changed',
    [NotificationType.USER_ONBOARDED]: 'Welcome!',
    [NotificationType.USER_DEACTIVATED]: 'User Deactivated',
    [NotificationType.SYSTEM_ALERT]: 'System Alert',
    [NotificationType.SYSTEM_ERROR]: 'System Error',
    [NotificationType.SYSTEM_MAINTENANCE]: 'Maintenance Scheduled',
    [NotificationType.SECURITY_LOGIN_ATTEMPT]: 'Login Attempt Detected',
    [NotificationType.SECURITY_PASSWORD_RESET]: 'Password Reset',
    [NotificationType.SECURITY_PASSWORD_CHANGED]: 'Password Changed',
    [NotificationType.SECURITY_SUSPICIOUS_ACTIVITY]: 'Security Alert',
    [NotificationType.ORG_UNIT_CREATED]: 'Organization Updated',
    [NotificationType.LEVEL_UP]: 'Level Up!',
    [NotificationType.BONUS_AWARDED]: 'Bonus Awarded',
    [NotificationType.PENALTY_APPLIED]: 'Penalty Applied',
    [NotificationType.SYSTEM]: 'System Notification',
    [NotificationType.SYSTEM_ANNOUNCEMENT]: 'Announcement',
  };
  return titles[type] || 'New Notification';
};

// Grouped notification toast for anti-spam
interface GroupedToastProps {
  count: number;
  type: NotificationType;
  onDismiss: () => void;
}

function GroupedToast({ count, type, onDismiss }: GroupedToastProps) {
  const router = usePathname();
  
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 6000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      className={cn(
        'fixed top-4 right-4 z-[100] w-[380px] max-w-[calc(100vw-2rem)]',
        'bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-indigo-500/30',
        'shadow-lg shadow-indigo-500/10',
        'cursor-pointer overflow-hidden'
      )}
      onClick={() => {
        window.location.href = '/notifications';
        onDismiss();
      }}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center bg-indigo-500/20">
            <Bell className="w-5 h-5 text-indigo-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm text-slate-200">
              {count} New Notifications
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              You received {count} new {getDefaultTitle(type).toLowerCase()} notifications
            </p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDismiss();
            }}
            className="shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/10"
          >
            <span className="sr-only">Dismiss</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const notifications = useNotificationsStore((s) => s.notifications);
  const addNotification = useNotificationsStore((s) => s.addNotification);
  const fetchNotifications = useNotificationsStore((s) => s.fetchNotifications);
  const startPolling = useNotificationsStore((s) => s.startPolling);
  const stopPolling = useNotificationsStore((s) => s.stopPolling);
  
  const [activeToasts, setActiveToasts] = React.useState<ToastNotification[]>([]);
  const [connectionStatus, setConnectionStatus] = React.useState({
    isConnected: true,
    isReconnecting: false,
    reconnectAttempt: 0,
  });
  
  const notificationBuffer = useRef<Notification[]>([]);
  const groupTimer = useRef<NodeJS.Timeout | null>(null);
  const lastFetchTime = useRef<number>(Date.now());
  const pathname = usePathname();

  // Handle WebSocket notifications with grouping
  const handleNewNotification = useCallback((notification: Notification) => {
    // Don't show toast for LOW priority
    if (notification.priority === NotificationPriority.LOW) {
      addNotification(notification);
      return;
    }

    // Buffer notifications for grouping (anti-spam)
    notificationBuffer.current.push(notification);
    
    // Clear existing timer
    if (groupTimer.current) {
      clearTimeout(groupTimer.current);
    }
    
    // Set new timer for grouping window (2 seconds)
    groupTimer.current = setTimeout(() => {
      const buffer = notificationBuffer.current;
      notificationBuffer.current = [];
      
      if (buffer.length === 0) return;
      
      // Group by type
      const byType = buffer.reduce((acc, n) => {
        acc[n.type] = (acc[n.type] || 0) + 1;
        return acc;
      }, {} as Record<NotificationType, number>);
      
      // If multiple of same type, show grouped toast
      const groupedTypes = Object.entries(byType).filter(([_, count]) => count > 2);
      
      if (groupedTypes.length > 0) {
        // Show grouped toast for the most frequent type
        const [mostFrequentType, count] = groupedTypes.sort((a, b) => b[1] - a[1])[0];
        
        // Add all to store
        buffer.forEach(addNotification);
        
        // Show single grouped toast
        const groupedToast: ToastNotification = {
          id: `grouped-${Date.now()}`,
          type: mostFrequentType as NotificationType,
          priority: NotificationPriority.NORMAL,
          title: `${count} New Notifications`,
          message: `You received ${buffer.length} new notifications`,
          actionUrl: '/notifications',
          actionLabel: 'View All',
          createdAt: new Date().toISOString(),
        };
        
        setActiveToasts(prev => [...prev.slice(0, 2), groupedToast]);
      } else {
        // Show individual toasts for each notification
        buffer.forEach(n => {
          addNotification(n);
          const toastNotification = toToastNotification(n);
          setActiveToasts(prev => [...prev.slice(0, 2), toastNotification]);
        });
      }
    }, 2000);
  }, [addNotification]);

  // Dismiss toast
  const dismissToast = useCallback((id: string) => {
    setActiveToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Setup WebSocket with enhanced connection handling
  const { isConnected, socket } = useSocketNotifications({
    onNotification: handleNewNotification,
    onConnect: () => {
      setConnectionStatus({ isConnected: true, isReconnecting: false, reconnectAttempt: 0 });
      // Fetch missed notifications on reconnect
      const timeSinceLastFetch = Date.now() - lastFetchTime.current;
      if (timeSinceLastFetch > 60000) {
        fetchNotifications(1, 20);
        lastFetchTime.current = Date.now();
      }
    },
    onDisconnect: () => {
      setConnectionStatus(prev => ({ ...prev, isConnected: false }));
    },
    onReconnecting: (attempt) => {
      setConnectionStatus({
        isConnected: false,
        isReconnecting: true,
        reconnectAttempt: attempt,
      });
    },
  });

  // Initial fetch and polling setup
  useEffect(() => {
    if (!user) return;
    
    // Initial fetch
    fetchNotifications(1, 20);
    lastFetchTime.current = Date.now();
    
    // Start fallback polling (60 seconds)
    startPolling(60000);
    
    return () => {
      stopPolling();
    };
  }, [user, fetchNotifications, startPolling, stopPolling]);

  // Clear toasts when navigating
  useEffect(() => {
    dismissAllToasts();
    setActiveToasts([]);
  }, [pathname]);

  // Page visibility API - refresh when tab becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const timeSinceLastFetch = Date.now() - lastFetchTime.current;
        if (timeSinceLastFetch > 30000) { // 30 seconds
          fetchNotifications(1, 10);
          lastFetchTime.current = Date.now();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [fetchNotifications]);

  return (
    <>
      {children}
      
      {/* Connection status indicator */}
      <ConnectionStatus
        isConnected={connectionStatus.isConnected}
        isReconnecting={connectionStatus.isReconnecting}
        reconnectAttempt={connectionStatus.reconnectAttempt}
        maxAttempts={5}
      />
      
      {/* Toast notifications */}
      <AnimatePresence mode="popLayout">
        {activeToasts.map((toast, index) => (
          <div
            key={toast.id}
            style={{ 
              position: 'fixed',
              top: `${16 + index * 100}px`,
              right: '16px',
              zIndex: 100 + index,
            }}
          >
            <SmartToast
              notification={toast}
              onDismiss={dismissToast}
              position="top-right"
            />
          </div>
        ))}
      </AnimatePresence>
    </>
  );
}
