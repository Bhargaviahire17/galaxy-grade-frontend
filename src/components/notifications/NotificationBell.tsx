'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Bell, 
  Check, 
  Loader2, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Star, 
  Trophy, 
  AlertCircle, 
  Briefcase,
  UserPlus, 
  UserCog, 
  AlertTriangle, 
  ShieldAlert, 
  Lock, 
  Key, 
  Eye, 
  Clock
} from 'lucide-react';
import {
  useNotificationsStore,
  NotificationType,
  NotificationPriority,
  Notification
} from '@/stores/notifications.store';
import { useAuthStore } from '@/stores/auth.store';
import { useSocketNotifications } from '@/hooks/use-socket-notifications';
import { formatDistanceToNow } from '@/lib/utils';

// Icon mapping for notification types
const notificationIcons: Record<NotificationType, React.ReactNode> = {
  // Task Events
  [NotificationType.TASK_ASSIGNED]: <Briefcase className="w-4 h-4 text-blue-400" />,
  [NotificationType.TASK_APPROVED]: <CheckCircle2 className="w-4 h-4 text-green-400" />,
  [NotificationType.TASK_REJECTED]: <XCircle className="w-4 h-4 text-red-400" />,
  [NotificationType.TASK_COMPLETED]: <CheckCircle2 className="w-4 h-4 text-cyan-400" />,
  [NotificationType.TASK_OVERDUE]: <Clock className="w-4 h-4 text-orange-400" />,
  
  // Star Events
  [NotificationType.STAR_AWARDED]: <Star className="w-4 h-4 text-yellow-400" />,
  [NotificationType.STAR_LIMIT_REACHED]: <Star className="w-4 h-4 text-amber-400" />,
  
  // User Activity
  [NotificationType.USER_CREATED]: <UserPlus className="w-4 h-4 text-emerald-400" />,
  [NotificationType.USER_ROLE_CHANGED]: <UserCog className="w-4 h-4 text-violet-400" />,
  [NotificationType.USER_ONBOARDED]: <Sparkles className="w-4 h-4 text-pink-400" />,
  [NotificationType.USER_DEACTIVATED]: <UserCog className="w-4 h-4 text-rose-400" />,
  
  // System & Security
  [NotificationType.SYSTEM_ALERT]: <AlertTriangle className="w-4 h-4 text-amber-400" />,
  [NotificationType.SYSTEM_ERROR]: <AlertCircle className="w-4 h-4 text-red-400" />,
  [NotificationType.SYSTEM_MAINTENANCE]: <Clock className="w-4 h-4 text-blue-400" />,
  
  // Security Events
  [NotificationType.SECURITY_LOGIN_ATTEMPT]: <Eye className="w-4 h-4 text-indigo-400" />,
  [NotificationType.SECURITY_PASSWORD_RESET]: <Key className="w-4 h-4 text-teal-400" />,
  [NotificationType.SECURITY_PASSWORD_CHANGED]: <Lock className="w-4 h-4 text-sky-400" />,
  [NotificationType.SECURITY_SUSPICIOUS_ACTIVITY]: <ShieldAlert className="w-4 h-4 text-red-400" />,
  
  // Organization
  [NotificationType.ORG_UNIT_CREATED]: <Briefcase className="w-4 h-4 text-indigo-400" />,
  
  // Gamification
  [NotificationType.LEVEL_UP]: <Trophy className="w-4 h-4 text-purple-400" />,
  [NotificationType.BONUS_AWARDED]: <Sparkles className="w-4 h-4 text-amber-400" />,
  [NotificationType.PENALTY_APPLIED]: <AlertCircle className="w-4 h-4 text-orange-400" />,
  
  // Legacy/System
  [NotificationType.SYSTEM]: <Bell className="w-4 h-4 text-slate-400" />,
  [NotificationType.SYSTEM_ANNOUNCEMENT]: <AlertCircle className="w-4 h-4 text-gray-400" />
};

// Priority-based glow colors
const priorityGlows: Record<NotificationPriority, string> = {
  [NotificationPriority.LOW]: '',
  [NotificationPriority.NORMAL]: 'ring-1 ring-blue-500/30',
  [NotificationPriority.HIGH]: 'ring-2 ring-amber-500/50 shadow-lg shadow-amber-500/20',
  [NotificationPriority.URGENT]: 'ring-2 ring-red-500/60 shadow-lg shadow-red-500/30 animate-pulse'
};

// Type labels
const typeLabels: Record<NotificationType, string> = {
  // Task Events
  [NotificationType.TASK_ASSIGNED]: 'Task Assigned',
  [NotificationType.TASK_APPROVED]: 'Task Approved',
  [NotificationType.TASK_REJECTED]: 'Task Rejected',
  [NotificationType.TASK_COMPLETED]: 'Task Submitted',
  [NotificationType.TASK_OVERDUE]: 'Task Overdue',
  
  // Star Events
  [NotificationType.STAR_AWARDED]: 'Star Awarded',
  [NotificationType.STAR_LIMIT_REACHED]: 'Star Limit Reached',
  
  // User Activity
  [NotificationType.USER_CREATED]: 'User Created',
  [NotificationType.USER_ROLE_CHANGED]: 'Role Changed',
  [NotificationType.USER_ONBOARDED]: 'Welcome',
  [NotificationType.USER_DEACTIVATED]: 'User Deactivated',
  
  // System & Security
  [NotificationType.SYSTEM_ALERT]: 'System Alert',
  [NotificationType.SYSTEM_ERROR]: 'System Error',
  [NotificationType.SYSTEM_MAINTENANCE]: 'Maintenance',
  
  // Security Events
  [NotificationType.SECURITY_LOGIN_ATTEMPT]: 'Login Attempt',
  [NotificationType.SECURITY_PASSWORD_RESET]: 'Password Reset',
  [NotificationType.SECURITY_PASSWORD_CHANGED]: 'Password Changed',
  [NotificationType.SECURITY_SUSPICIOUS_ACTIVITY]: 'Suspicious Activity',
  
  // Organization
  [NotificationType.ORG_UNIT_CREATED]: 'Organization',
  
  // Gamification
  [NotificationType.LEVEL_UP]: 'Level Up!',
  [NotificationType.BONUS_AWARDED]: 'Bonus',
  [NotificationType.PENALTY_APPLIED]: 'Penalty',
  
  // Legacy/System
  [NotificationType.SYSTEM]: 'System',
  [NotificationType.SYSTEM_ANNOUNCEMENT]: 'System'
};

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  // Real-time WebSocket connection
  useSocketNotifications();

  const {
    notifications,
    unreadCount,
    hasFetched,
    isLoading,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead
  } = useNotificationsStore();

  const { startPolling, stopPolling } = useNotificationsStore.getState();

  // Initial fetch + polling (SUPER_ADMIN uses /super-admin/notifications endpoint)
  useEffect(() => {
    if (!hasFetched) {
      fetchNotifications();
    }
    startPolling(60000);
    return () => stopPolling();
  }, [hasFetched, fetchNotifications, startPolling, stopPolling]);

  // Refresh when dropdown opens
  useEffect(() => {
    if (isOpen) fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = useCallback(async (notification: Notification) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
    
    // Handle navigation based on notification type and reference
    let targetUrl = '/notifications';
    
    switch (notification.type) {
      case NotificationType.TASK_ASSIGNED:
      case NotificationType.TASK_APPROVED:
      case NotificationType.TASK_REJECTED:
      case NotificationType.TASK_COMPLETED:
      case NotificationType.TASK_OVERDUE:
        if (notification.referenceId) {
          targetUrl = `/tasks?id=${notification.referenceId}`;
        } else {
          targetUrl = '/tasks';
        }
        break;
        
      case NotificationType.STAR_AWARDED:
      case NotificationType.STAR_LIMIT_REACHED:
      case NotificationType.LEVEL_UP:
        targetUrl = '/profile';
        break;
        
      case NotificationType.USER_CREATED:
      case NotificationType.USER_ROLE_CHANGED:
      case NotificationType.USER_ONBOARDED:
      case NotificationType.USER_DEACTIVATED:
        targetUrl = notification.metadata?.newUserId 
          ? `/users?id=${notification.metadata.newUserId}`
          : '/users';
        break;
        
      case NotificationType.SECURITY_PASSWORD_CHANGED:
      case NotificationType.SECURITY_SUSPICIOUS_ACTIVITY:
        targetUrl = '/settings/security';
        break;
        
      default:
        // Stay on notifications page if no specific target
        targetUrl = '/notifications';
    }
    
    setIsOpen(false);
    router.push(targetUrl);
  }, [markAsRead, router]);

  const handleMarkAllRead = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    await markAllAsRead();
  }, [markAllAsRead]);

  const recentNotifications = notifications.slice(0, 5);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl hover:bg-white/5 transition-all duration-200 group"
        aria-label="Notifications"
      >
        <Bell className={`w-5 h-5 transition-colors duration-200 ${
          unreadCount > 0 ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
        }`} />
        
        {/* Unread Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1.5 rounded-full bg-gradient-to-r from-red-500 to-amber-500 text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-red-500/30 animate-in zoom-in duration-200">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}

        {/* Glow effect for unread */}
        {unreadCount > 0 && (
          <span className="absolute inset-0 rounded-xl bg-amber-500/10 blur-sm" />
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl shadow-black/50 overflow-hidden z-50 animate-in slide-in-from-top-2 fade-in duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-slate-400" />
              <span className="font-semibold text-slate-200">Notifications</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs font-medium">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-slate-200 transition-colors"
                  title="Mark all as read"
                >
                  <Check className="w-4 h-4" />
                </button>
              )}
              <a
                href="/notifications"
                className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                View all
              </a>
            </div>
          </div>

          {/* Notification List */}
          <div className="max-h-[400px] overflow-y-auto">
            {isLoading && recentNotifications.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 text-slate-500 animate-spin" />
              </div>
            ) : recentNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-4">
                <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-3">
                  <Bell className="w-8 h-8 text-slate-600" />
                </div>
                <p className="text-slate-400 text-sm">No notifications yet</p>
                <p className="text-slate-600 text-xs mt-1">We&apos;ll notify you when something happens</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {recentNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`
                      relative px-4 py-3 cursor-pointer transition-all duration-200
                      ${!notification.isRead ? 'bg-white/5 hover:bg-white/10' : 'hover:bg-white/5'}
                      ${priorityGlows[notification.priority]}
                    `}
                  >
                    {/* Unread indicator */}
                    {!notification.isRead && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-gradient-to-b from-blue-500 to-cyan-500" />
                    )}
                    
                    <div className="flex gap-3">
                      {/* Icon */}
                      <div className={`
                        w-10 h-10 rounded-xl flex items-center justify-center shrink-0
                        ${!notification.isRead 
                          ? 'bg-slate-800' 
                          : 'bg-slate-800/50'
                        }
                      `}>
                        {notificationIcons[notification.type] || <Bell className="w-4 h-4 text-slate-400" />}
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm font-medium truncate ${
                            !notification.isRead ? 'text-slate-200' : 'text-slate-400'
                          }`}>
                            {notification.title || typeLabels[notification.type]}
                          </p>
                          <span className="text-[10px] text-slate-600 shrink-0">
                            {formatDistanceToNow(notification.createdAt)}
                          </span>
                        </div>
                        <p className={`text-xs mt-0.5 line-clamp-2 ${
                          !notification.isRead ? 'text-slate-300' : 'text-slate-500'
                        }`}>
                          {notification.message}
                        </p>
                        
                        {/* Type badge */}
                        <div className="flex items-center gap-2 mt-2">
                          <span className={`
                            px-1.5 py-0.5 rounded text-[10px] font-medium
                            ${!notification.isRead 
                              ? 'bg-slate-700/50 text-slate-400' 
                              : 'bg-slate-800/50 text-slate-600'
                            }
                          `}>
                            {typeLabels[notification.type]}
                          </span>
                          
                          {notification.priority === NotificationPriority.HIGH && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400">
                              High
                            </span>
                          )}
                          {notification.priority === NotificationPriority.URGENT && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-red-500/10 text-red-400">
                              Urgent
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t border-white/10 bg-white/5">
            <a
              href="/notifications"
              className="flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <span>View all notifications</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
