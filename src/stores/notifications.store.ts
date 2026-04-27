import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from './auth.store';

export enum NotificationType {
  // Task Events
  TASK_ASSIGNED = 'TASK_ASSIGNED',
  TASK_APPROVED = 'TASK_APPROVED',
  TASK_REJECTED = 'TASK_REJECTED',
  TASK_COMPLETED = 'TASK_COMPLETED',
  TASK_OVERDUE = 'TASK_OVERDUE',

  // Star Events
  STAR_AWARDED = 'STAR_AWARDED',
  STAR_LIMIT_REACHED = 'STAR_LIMIT_REACHED',

  // User Activity
  USER_CREATED = 'USER_CREATED',
  USER_ROLE_CHANGED = 'USER_ROLE_CHANGED',
  USER_ONBOARDED = 'USER_ONBOARDED',
  USER_DEACTIVATED = 'USER_DEACTIVATED',

  // System & Security
  SYSTEM_ALERT = 'SYSTEM_ALERT',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  SYSTEM_MAINTENANCE = 'SYSTEM_MAINTENANCE',

  // Security Events
  SECURITY_LOGIN_ATTEMPT = 'SECURITY_LOGIN_ATTEMPT',
  SECURITY_PASSWORD_RESET = 'SECURITY_PASSWORD_RESET',
  SECURITY_PASSWORD_CHANGED = 'SECURITY_PASSWORD_CHANGED',
  SECURITY_SUSPICIOUS_ACTIVITY = 'SECURITY_SUSPICIOUS_ACTIVITY',

  // Organization
  ORG_UNIT_CREATED = 'ORG_UNIT_CREATED',

  // Gamification
  LEVEL_UP = 'LEVEL_UP',
  BONUS_AWARDED = 'BONUS_AWARDED',
  PENALTY_APPLIED = 'PENALTY_APPLIED',

  // Legacy/System
  SYSTEM = 'SYSTEM',
  SYSTEM_ANNOUNCEMENT = 'SYSTEM_ANNOUNCEMENT'
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

export interface Notification {
  id: string;
  userId: string;
  tenantId: string;
  type: NotificationType;
  title?: string;
  message: string;
  priority: NotificationPriority;
  isRead: boolean;
  metadata?: Record<string, any>;
  referenceId?: string;
  referenceType?: string;
  createdAt: string;
  readAt?: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  byType: Record<string, number>;
  byPriority: Record<string, number>;
  recentNotifications: Notification[];
}

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  hasFetched: boolean;
  isLoading: boolean;
  error: string | null;
  stats: NotificationStats | null;
  
  // Pagination state
  page: number;
  totalPages: number;
  total: number;
  hasMore: boolean;
  isLoadingMore: boolean;
  
  // Actions
  fetchNotifications: (page?: number, limit?: number) => Promise<void>;
  loadMoreNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  fetchStats: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  addNotification: (notification: Notification) => void;
  reset: () => void;
  startPolling: (intervalMs?: number) => void;
  stopPolling: () => void;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Fetch locking flags (outside store to prevent race conditions)
let isFetchingNotifications = false;
let isFetchingUnread = false;

// Single background polling interval (outside store)
let pollingInterval: NodeJS.Timeout | null = null;

// Helper to get auth token from Zustand store (matching axios.ts pattern)
const getAuthHeaders = (): Record<string, string> => {
  if (typeof window === 'undefined') {
    return { 'Content-Type': 'application/json' };
  }
  
  // Get token from Zustand store first
  const zustandToken = useAuthStore.getState().token;
  if (zustandToken) {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${zustandToken}`
    };
  }
  
  // Fallback: try to get from localStorage directly (Zustand persist format)
  try {
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      const token = parsed?.state?.token;
      if (token) {
        return {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        };
      }
    }
  } catch {
    // Ignore parse errors
  }
  
  return { 'Content-Type': 'application/json' };
};

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,
      hasFetched: false,
      isLoading: false,
      error: null,
      stats: null,
      
      // Pagination state
      page: 1,
      totalPages: 1,
      total: 0,
      hasMore: true,
      isLoadingMore: false,

      fetchNotifications: async (page = 1, limit = 20) => {
        // Prevent duplicate/concurrent fetches
        if (get().isLoading || isFetchingNotifications) {
          return;
        }
        
        isFetchingNotifications = true;
        set({ isLoading: true, error: null });
        
        try {
          const headers = getAuthHeaders();
          const user = useAuthStore.getState().user;
          const isSuperAdmin = user?.role === 'SUPER_ADMIN';

          const url = isSuperAdmin
            ? `${API_BASE}/super-admin/notifications?page=${page}&limit=${limit}`
            : `${API_BASE}/notifications/my-notifications?page=${page}&limit=${limit}&sortBy=createdAt&sortOrder=desc`;

          const response = await fetch(url, { headers });

          if (response.status === 403) {
            set({ notifications: [], hasFetched: true, isLoading: false, error: null });
            return;
          }

          if (!response.ok) {
            throw new Error(`Failed to fetch notifications: ${response.status}`);
          }

          const data = await response.json();
          const list: Notification[] = data.notifications || [];
          const total = data.total || list.length;
          const totalPages = data.totalPages || 1;
          
          // If first page, replace; otherwise append
          const currentNotifications = page === 1 ? [] : get().notifications;
          const allNotifications = [...currentNotifications, ...list];
          
          // Remove duplicates based on id
          const uniqueNotifications = Array.from(
            new Map(allNotifications.map(n => [n.id, n])).values()
          );
          
          set({ 
            notifications: uniqueNotifications,
            unreadCount: uniqueNotifications.filter(n => !n.isRead).length,
            hasFetched: true,
            isLoading: false,
            page,
            totalPages,
            total,
            hasMore: page < totalPages && list.length === limit
          });
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'Unknown error',
            isLoading: false 
          });
        } finally {
          isFetchingNotifications = false;
        }
      },

      loadMoreNotifications: async () => {
        const { page, hasMore, isLoadingMore, totalPages } = get();
        
        if (!hasMore || isLoadingMore || page >= totalPages) {
          return;
        }
        
        set({ isLoadingMore: true });
        
        try {
          const nextPage = page + 1;
          await get().fetchNotifications(nextPage, 20);
        } finally {
          set({ isLoadingMore: false });
        }
      },

      fetchUnreadCount: async () => {
        if (isFetchingUnread) return;

        // SUPER_ADMIN has no tenant context - skip tenant-scoped APIs
        const user = useAuthStore.getState().user;
        if (user?.role === 'SUPER_ADMIN') {
          set({ unreadCount: 0 });
          return;
        }

        isFetchingUnread = true;

        try {
          const headers = getAuthHeaders();
          if (!headers.Authorization) {
            set({ unreadCount: 0 });
            return;
          }
          
          const response = await fetch(`${API_BASE}/notifications/my-unread-count`, { headers });

          if (response.status === 403) {
            set({ unreadCount: 0 });
            return;
          }

          if (!response.ok) throw new Error(`Failed to fetch unread count: ${response.status}`);

          const data = await response.json();
          set({ unreadCount: typeof data === 'number' ? data : data?.count ?? 0 });
        } catch {
          set({ unreadCount: 0 });
        } finally {
          isFetchingUnread = false;
        }
      },

      fetchStats: async () => {
        // SUPER_ADMIN has no tenant-scoped stats endpoint
        const user = useAuthStore.getState().user;
        if (user?.role === 'SUPER_ADMIN') return;

        try {
          const headers = getAuthHeaders();
          const response = await fetch(`${API_BASE}/notifications/my-stats`, { headers });
          if (!response.ok || response.status === 403) return;
          const stats = await response.json();
          set({ stats });
        } catch {
          // non-critical, ignore
        }
      },

      markAsRead: async (notificationId: string) => {
        try {
          const response = await fetch(`${API_BASE}/notifications/my-notifications/mark-read`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ notificationId })
          });

          if (!response.ok) {
            throw new Error('Failed to mark notification as read');
          }

          // Optimistically update UI
          set(state => ({
            notifications: state.notifications.map(n => 
              n.id === notificationId ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
            ),
            unreadCount: Math.max(0, state.unreadCount - 1)
          }));
        } catch (error) {
          console.error('Failed to mark notification as read:', error);
        }
      },

      markAllAsRead: async () => {
        try {
          const response = await fetch(`${API_BASE}/notifications/my-notifications/mark-read`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ markAllAsRead: true })
          });

          if (!response.ok) {
            throw new Error('Failed to mark all notifications as read');
          }

          // Optimistically update UI
          set(state => ({
            notifications: state.notifications.map(n => ({ ...n, isRead: true })),
            unreadCount: 0
          }));
        } catch (error) {
          console.error('Failed to mark all notifications as read:', error);
        }
      },

      deleteNotification: async (notificationId: string) => {
        try {
          const response = await fetch(`${API_BASE}/notifications/${notificationId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
          });

          if (!response.ok) {
            throw new Error('Failed to delete notification');
          }

          // Remove from state
          set(state => ({
            notifications: state.notifications.filter(n => n.id !== notificationId),
            unreadCount: state.notifications.find(n => n.id === notificationId)?.isRead 
              ? state.unreadCount 
              : Math.max(0, state.unreadCount - 1)
          }));
        } catch (error) {
          console.error('Failed to delete notification:', error);
        }
      },

      addNotification: (notification: Notification) => {
        set(state => {
          if (state.notifications.some(n => n.id === notification.id)) return state;
          return {
            notifications: [notification, ...state.notifications].slice(0, 50),
            unreadCount: state.unreadCount + 1,
          };
        });
      },

      reset: () => {
        set({
          notifications: [],
          unreadCount: 0,
          hasFetched: false,
          isLoading: false,
          error: null,
          stats: null,
          page: 1,
          totalPages: 1,
          total: 0,
          hasMore: true,
          isLoadingMore: false
        });
      },

      startPolling: (intervalMs = 60000) => {
        if (pollingInterval) clearInterval(pollingInterval);
        pollingInterval = setInterval(() => {
          const state = get();
          if (!state.isLoading && !isFetchingUnread) {
            state.fetchUnreadCount();
          }
        }, intervalMs);
      },

      stopPolling: () => {
        if (pollingInterval) {
          clearInterval(pollingInterval);
          pollingInterval = null;
        }
      }
    }),
    {
      name: 'notifications-storage',
      partialize: (state) => ({ 
        hasFetched: state.hasFetched,
        unreadCount: state.unreadCount 
      })
    }
  )
);
