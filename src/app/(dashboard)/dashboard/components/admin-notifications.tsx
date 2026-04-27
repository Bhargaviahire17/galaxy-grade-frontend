'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  Trash2,
  Loader2,
  Filter,
  UserPlus,
  UserCog,
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  Lock,
  Key,
  Eye,
  Briefcase,
  CheckCircle2,
  XCircle,
  Star,
  Trophy,
  Sparkles,
  Clock,
  ChevronDown,
  Trash,
  Inbox,
  Check,
  X,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  useNotificationsStore,
  NotificationType,
  NotificationPriority,
  Notification,
} from '@/stores/notifications.store';
import { useAuthStore } from '@/stores/auth.store';
import { useSocketNotifications } from '@/hooks/use-socket-notifications';

// ============================================================================
// NOTIFICATION TYPE CONFIGURATION
// ============================================================================

type NotificationCategory = 'all' | 'unread' | 'critical' | 'user_activity' | 'system' | 'security' | 'tasks' | 'stars';

interface NotificationTypeConfig {
  icon: React.ReactNode;
  label: string;
  category: NotificationCategory;
  color: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
}

const notificationTypeConfig: Record<NotificationType, NotificationTypeConfig> = {
  // Task Events
  [NotificationType.TASK_ASSIGNED]: {
    icon: <Briefcase className="w-5 h-5" />,
    label: 'Task Assigned',
    category: 'tasks',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    glowColor: 'shadow-blue-500/20',
  },
  [NotificationType.TASK_APPROVED]: {
    icon: <CheckCircle2 className="w-5 h-5" />,
    label: 'Task Approved',
    category: 'tasks',
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/20',
    glowColor: 'shadow-green-500/20',
  },
  [NotificationType.TASK_REJECTED]: {
    icon: <XCircle className="w-5 h-5" />,
    label: 'Task Rejected',
    category: 'tasks',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    glowColor: 'shadow-red-500/20',
  },
  [NotificationType.TASK_COMPLETED]: {
    icon: <CheckCircle2 className="w-5 h-5" />,
    label: 'Task Completed',
    category: 'tasks',
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/20',
    glowColor: 'shadow-cyan-500/20',
  },
  [NotificationType.TASK_OVERDUE]: {
    icon: <Clock className="w-5 h-5" />,
    label: 'Task Overdue',
    category: 'tasks',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/20',
    glowColor: 'shadow-orange-500/20',
  },

  // Star Events
  [NotificationType.STAR_AWARDED]: {
    icon: <Star className="w-5 h-5" />,
    label: 'Star Awarded',
    category: 'stars',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/20',
    glowColor: 'shadow-yellow-500/20',
  },
  [NotificationType.STAR_LIMIT_REACHED]: {
    icon: <Star className="w-5 h-5" />,
    label: 'Star Limit Reached',
    category: 'stars',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    glowColor: 'shadow-amber-500/20',
  },

  // User Activity
  [NotificationType.USER_CREATED]: {
    icon: <UserPlus className="w-5 h-5" />,
    label: 'User Created',
    category: 'user_activity',
    color: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/20',
    glowColor: 'shadow-emerald-500/20',
  },
  [NotificationType.USER_ROLE_CHANGED]: {
    icon: <UserCog className="w-5 h-5" />,
    label: 'Role Changed',
    category: 'user_activity',
    color: 'text-violet-400',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-500/20',
    glowColor: 'shadow-violet-500/20',
  },
  [NotificationType.USER_ONBOARDED]: {
    icon: <Sparkles className="w-5 h-5" />,
    label: 'User Onboarded',
    category: 'user_activity',
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/10',
    borderColor: 'border-pink-500/20',
    glowColor: 'shadow-pink-500/20',
  },
  [NotificationType.USER_DEACTIVATED]: {
    icon: <UserCog className="w-5 h-5" />,
    label: 'User Deactivated',
    category: 'user_activity',
    color: 'text-rose-400',
    bgColor: 'bg-rose-500/10',
    borderColor: 'border-rose-500/20',
    glowColor: 'shadow-rose-500/20',
  },

  // System & Security
  [NotificationType.SYSTEM_ALERT]: {
    icon: <AlertTriangle className="w-5 h-5" />,
    label: 'System Alert',
    category: 'system',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    glowColor: 'shadow-amber-500/20',
  },
  [NotificationType.SYSTEM_ERROR]: {
    icon: <AlertCircle className="w-5 h-5" />,
    label: 'System Error',
    category: 'system',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    glowColor: 'shadow-red-500/20',
  },
  [NotificationType.SYSTEM_MAINTENANCE]: {
    icon: <Clock className="w-5 h-5" />,
    label: 'Maintenance',
    category: 'system',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    glowColor: 'shadow-blue-500/20',
  },

  // Security Events
  [NotificationType.SECURITY_LOGIN_ATTEMPT]: {
    icon: <Eye className="w-5 h-5" />,
    label: 'Login Attempt',
    category: 'security',
    color: 'text-indigo-400',
    bgColor: 'bg-indigo-500/10',
    borderColor: 'border-indigo-500/20',
    glowColor: 'shadow-indigo-500/20',
  },
  [NotificationType.SECURITY_PASSWORD_RESET]: {
    icon: <Key className="w-5 h-5" />,
    label: 'Password Reset',
    category: 'security',
    color: 'text-teal-400',
    bgColor: 'bg-teal-500/10',
    borderColor: 'border-teal-500/20',
    glowColor: 'shadow-teal-500/20',
  },
  [NotificationType.SECURITY_PASSWORD_CHANGED]: {
    icon: <Lock className="w-5 h-5" />,
    label: 'Password Changed',
    category: 'security',
    color: 'text-sky-400',
    bgColor: 'bg-sky-500/10',
    borderColor: 'border-sky-500/20',
    glowColor: 'shadow-sky-500/20',
  },
  [NotificationType.SECURITY_SUSPICIOUS_ACTIVITY]: {
    icon: <ShieldAlert className="w-5 h-5" />,
    label: 'Suspicious Activity',
    category: 'security',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/20',
    glowColor: 'shadow-red-500/20',
  },

  // Organization
  [NotificationType.ORG_UNIT_CREATED]: {
    icon: <Briefcase className="w-5 h-5" />,
    label: 'Org Unit Created',
    category: 'user_activity',
    color: 'text-indigo-400',
    bgColor: 'bg-indigo-500/10',
    borderColor: 'border-indigo-500/20',
    glowColor: 'shadow-indigo-500/20',
  },

  // Gamification
  [NotificationType.LEVEL_UP]: {
    icon: <Trophy className="w-5 h-5" />,
    label: 'Level Up!',
    category: 'stars',
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/20',
    glowColor: 'shadow-purple-500/20',
  },
  [NotificationType.BONUS_AWARDED]: {
    icon: <Sparkles className="w-5 h-5" />,
    label: 'Bonus Awarded',
    category: 'stars',
    color: 'text-amber-400',
    bgColor: 'bg-amber-500/10',
    borderColor: 'border-amber-500/20',
    glowColor: 'shadow-amber-500/20',
  },
  [NotificationType.PENALTY_APPLIED]: {
    icon: <AlertCircle className="w-5 h-5" />,
    label: 'Penalty Applied',
    category: 'system',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/20',
    glowColor: 'shadow-orange-500/20',
  },

  // Legacy
  [NotificationType.SYSTEM]: {
    icon: <Bell className="w-5 h-5" />,
    label: 'System',
    category: 'system',
    color: 'text-slate-400',
    bgColor: 'bg-slate-500/10',
    borderColor: 'border-slate-500/20',
    glowColor: 'shadow-slate-500/20',
  },
  [NotificationType.SYSTEM_ANNOUNCEMENT]: {
    icon: <Bell className="w-5 h-5" />,
    label: 'Announcement',
    category: 'system',
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
    glowColor: 'shadow-blue-500/20',
  },
};

// ============================================================================
// PRIORITY STYLES
// ============================================================================

const priorityStyles: Record<NotificationPriority, { ring: string; badge: string; glow: string }> = {
  [NotificationPriority.LOW]: {
    ring: 'ring-0',
    badge: 'bg-slate-500/20 text-slate-400',
    glow: '',
  },
  [NotificationPriority.NORMAL]: {
    ring: 'ring-1 ring-blue-500/30',
    badge: 'bg-blue-500/20 text-blue-400',
    glow: 'shadow-blue-500/10',
  },
  [NotificationPriority.HIGH]: {
    ring: 'ring-2 ring-amber-500/50',
    badge: 'bg-amber-500/20 text-amber-400',
    glow: 'shadow-amber-500/20',
  },
  [NotificationPriority.URGENT]: {
    ring: 'ring-2 ring-red-500/60',
    badge: 'bg-red-500/20 text-red-400 animate-pulse',
    glow: 'shadow-red-500/30',
  },
};

// ============================================================================
// NOTIFICATION CARD COMPONENT
// ============================================================================

interface NotificationCardProps {
  notification: Notification;
  onMarkRead: () => void;
  onDelete: () => void;
  onClick: () => void;
}

function NotificationCard({ notification, onMarkRead, onDelete, onClick }: NotificationCardProps) {
  const config = notificationTypeConfig[notification.type] || notificationTypeConfig[NotificationType.SYSTEM];
  const priorityStyle = priorityStyles[notification.priority] || priorityStyles[NotificationPriority.NORMAL];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -100, scale: 0.9 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      onClick={onClick}
      className={cn(
        'group relative flex items-start gap-4 p-4 rounded-2xl cursor-pointer',
        'backdrop-blur-xl border transition-all duration-300',
        'hover:scale-[1.01] hover:shadow-lg',
        notification.isRead
          ? 'bg-slate-900/40 border-slate-800/30'
          : cn('bg-slate-900/60 border-slate-700/50', config.borderColor, priorityStyle.ring, priorityStyle.glow),
        config.glowColor
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          'flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center',
          'transition-all duration-300 group-hover:scale-110',
          config.bgColor,
          config.color
        )}
      >
        {config.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            {/* Title row */}
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className={cn(
                'font-semibold text-sm truncate',
                notification.isRead ? 'text-slate-300' : 'text-white'
              )}>
                {notification.title || config.label}
              </h4>
              
              {/* Priority Badge */}
              <span className={cn('px-2 py-0.5 rounded-full text-xs font-medium', priorityStyle.badge)}>
                {notification.priority}
              </span>

              {/* Unread indicator */}
              {!notification.isRead && (
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              )}
            </div>

            {/* Description */}
            <p className={cn(
              'mt-1 text-sm line-clamp-2',
              notification.isRead ? 'text-slate-500' : 'text-slate-400'
            )}>
              {notification.message}
            </p>

            {/* Metadata */}
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
              </span>
              <span className="w-1 h-1 rounded-full bg-slate-600" />
              <span className={config.color}>{config.label}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {!notification.isRead && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkRead();
                }}
                title="Mark as read"
              >
                <Check className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 hover:text-red-400 hover:bg-red-500/10"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              title="Delete"
            >
              <Trash className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================================
// MAIN ADMIN NOTIFICATIONS COMPONENT
// ============================================================================

export function AdminNotifications() {
  const [filter, setFilter] = useState<NotificationCategory>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const user = useAuthStore((s) => s.user);
  const {
    notifications,
    unreadCount,
    isLoading,
    hasFetched,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotificationsStore();

  // Initialize WebSocket connection
  useSocketNotifications();

  // Initial fetch
  useEffect(() => {
    if (!hasFetched) {
      fetchNotifications();
    }
  }, [hasFetched, fetchNotifications]);

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      switch (filter) {
        case 'unread':
          return !n.isRead;
        case 'critical':
          return n.priority === NotificationPriority.HIGH || n.priority === NotificationPriority.URGENT;
        case 'user_activity':
          return ['USER_CREATED', 'USER_ROLE_CHANGED', 'USER_ONBOARDED', 'USER_DEACTIVATED', 'ORG_UNIT_CREATED'].includes(n.type);
        case 'system':
          return ['SYSTEM_ALERT', 'SYSTEM_ERROR', 'SYSTEM_MAINTENANCE', 'SYSTEM', 'SYSTEM_ANNOUNCEMENT', 'PENALTY_APPLIED'].includes(n.type);
        case 'security':
          return ['SECURITY_LOGIN_ATTEMPT', 'SECURITY_PASSWORD_RESET', 'SECURITY_PASSWORD_CHANGED', 'SECURITY_SUSPICIOUS_ACTIVITY'].includes(n.type);
        case 'tasks':
          return ['TASK_ASSIGNED', 'TASK_APPROVED', 'TASK_REJECTED', 'TASK_COMPLETED', 'TASK_OVERDUE'].includes(n.type);
        case 'stars':
          return ['STAR_AWARDED', 'STAR_LIMIT_REACHED', 'LEVEL_UP', 'BONUS_AWARDED'].includes(n.type);
        default:
          return true;
      }
    });
  }, [notifications, filter]);

  // Statistics
  const stats = useMemo(() => ({
    total: notifications.length,
    unread: unreadCount,
    critical: notifications.filter(n => n.priority === NotificationPriority.HIGH || n.priority === NotificationPriority.URGENT).length,
    byCategory: {
      user_activity: notifications.filter(n => ['USER_CREATED', 'USER_ROLE_CHANGED', 'USER_ONBOARDED', 'USER_DEACTIVATED', 'ORG_UNIT_CREATED'].includes(n.type)).length,
      system: notifications.filter(n => ['SYSTEM_ALERT', 'SYSTEM_ERROR', 'SYSTEM_MAINTENANCE', 'SYSTEM', 'SYSTEM_ANNOUNCEMENT', 'PENALTY_APPLIED'].includes(n.type)).length,
      security: notifications.filter(n => ['SECURITY_LOGIN_ATTEMPT', 'SECURITY_PASSWORD_RESET', 'SECURITY_PASSWORD_CHANGED', 'SECURITY_SUSPICIOUS_ACTIVITY'].includes(n.type)).length,
      tasks: notifications.filter(n => ['TASK_ASSIGNED', 'TASK_APPROVED', 'TASK_REJECTED', 'TASK_COMPLETED', 'TASK_OVERDUE'].includes(n.type)).length,
      stars: notifications.filter(n => ['STAR_AWARDED', 'STAR_LIMIT_REACHED', 'LEVEL_UP', 'BONUS_AWARDED'].includes(n.type)).length,
    }
  }), [notifications, unreadCount]);

  // Handlers
  const handleMarkAllRead = async () => {
    await markAllAsRead();
  };

  const handleClearAll = async () => {
    setShowClearDialog(false);
    // Clear all notifications one by one
    await Promise.all(notifications.map(n => deleteNotification(n.id)));
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchNotifications();
    setIsRefreshing(false);
  };

  const handleNotificationClick = useCallback((notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    
    // Navigate based on reference
    if (notification.referenceType === 'task' && notification.referenceId) {
      window.location.href = `/tasks?id=${notification.referenceId}`;
    } else if (notification.referenceType === 'user' && notification.referenceId) {
      window.location.href = `/users/${notification.referenceId}`;
    }
  }, [markAsRead]);

  // Filter options
  const filterOptions: { value: NotificationCategory; label: string; count?: number }[] = [
    { value: 'all', label: 'All Notifications', count: stats.total },
    { value: 'unread', label: 'Unread', count: stats.unread },
    { value: 'critical', label: 'Critical', count: stats.critical },
    { value: 'user_activity', label: 'User Activity', count: stats.byCategory.user_activity },
    { value: 'security', label: 'Security', count: stats.byCategory.security },
    { value: 'tasks', label: 'Tasks', count: stats.byCategory.tasks },
    { value: 'stars', label: 'Stars & Rewards', count: stats.byCategory.stars },
    { value: 'system', label: 'System', count: stats.byCategory.system },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B1120] via-[#111827] to-[#000000]">
      {/* Background Glow Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white font-orbitron flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/30">
                  <Bell className="w-6 h-6 text-indigo-400" />
                </div>
                Notifications
              </h1>
              <p className="mt-2 text-slate-400 font-space-grotesk">
                System alerts and important updates
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Filter Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="border-slate-700/50 bg-slate-900/50 text-slate-300 hover:text-white hover:bg-slate-800/60"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    {filterOptions.find(o => o.value === filter)?.label}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-slate-900/95 backdrop-blur-xl border-slate-700/50">
                  {filterOptions.map((option) => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => setFilter(option.value)}
                      className={cn(
                        'text-slate-300 hover:text-white hover:bg-slate-800/60 cursor-pointer',
                        filter === option.value && 'bg-indigo-500/20 text-indigo-300'
                      )}
                    >
                      <span className="flex-1">{option.label}</span>
                      {option.count !== undefined && option.count > 0 && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-xs">
                          {option.count}
                        </span>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Mark All Read */}
              <Button
                variant="outline"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0 || isLoading}
                className="border-slate-700/50 bg-slate-900/50 text-slate-300 hover:text-white hover:bg-slate-800/60 disabled:opacity-50"
              >
                <CheckCheck className="h-4 w-4 mr-2" />
                Mark all as read
              </Button>

              {/* Clear All */}
              <Button
                variant="outline"
                onClick={() => setShowClearDialog(true)}
                disabled={notifications.length === 0 || isLoading}
                className="border-slate-700/50 bg-slate-900/50 text-slate-300 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Clear all
              </Button>

              {/* Refresh */}
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="border-slate-700/50 bg-slate-900/50 text-slate-300 hover:text-white hover:bg-slate-800/60"
              >
                <Loader2 className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {[
            { label: 'Total', value: stats.total, color: 'indigo', icon: Bell },
            { label: 'Unread', value: stats.unread, color: 'amber', icon: Inbox },
            { label: 'Critical', value: stats.critical, color: 'red', icon: AlertTriangle },
            { label: 'User Activity', value: stats.byCategory.user_activity, color: 'emerald', icon: UserPlus },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className={cn(
                'p-4 rounded-2xl backdrop-blur-xl border',
                'bg-slate-900/40 border-slate-800/50',
                'hover:bg-slate-900/60 transition-colors'
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn('p-2 rounded-xl', `bg-${stat.color}-500/10`)}>
                  <stat.icon className={cn('w-5 h-5', `text-${stat.color}-400`)} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-slate-500 uppercase tracking-wider">{stat.label}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Notifications List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <AnimatePresence mode="popLayout">
            {isLoading && filteredNotifications.length === 0 ? (
              // Loading skeletons
              <>
                {[1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={`skeleton-${i}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-28 bg-slate-900/40 rounded-2xl animate-pulse border border-slate-800/30"
                  />
                ))}
              </>
            ) : filteredNotifications.length === 0 ? (
              // Empty state
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={cn(
                  'relative rounded-3xl p-16 text-center',
                  'bg-slate-900/60 backdrop-blur-xl border border-slate-800/50'
                )}
              >
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent rounded-3xl" />
                <div className="relative">
                  <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-6 border border-indigo-500/20">
                    {filter === 'unread' ? (
                      <Inbox className="h-10 w-10 text-indigo-400" />
                    ) : filter === 'critical' ? (
                      <AlertTriangle className="h-10 w-10 text-amber-400" />
                    ) : (
                      <Bell className="h-10 w-10 text-indigo-400" />
                    )}
                  </div>
                  <h3 className="text-2xl font-bold text-white font-orbitron mb-3">
                    {filter === 'unread'
                      ? 'No unread notifications'
                      : filter === 'critical'
                      ? 'No critical alerts'
                      : "You're all caught up"}
                  </h3>
                  <p className="text-slate-400 font-space-grotesk max-w-md mx-auto">
                    {filter === 'unread'
                      ? "You've read all your notifications. Great job staying on top of things!"
                      : filter === 'critical'
                      ? 'No critical issues detected. System is running smoothly.'
                      : "New notifications will appear here when system events occur. 🚀"}
                  </p>
                </div>
              </motion.div>
            ) : (
              // Notification list
              filteredNotifications.map((notification, index) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <NotificationCard
                    notification={notification}
                    onClick={() => handleNotificationClick(notification)}
                    onMarkRead={() => markAsRead(notification.id)}
                    onDelete={() => deleteNotification(notification.id)}
                  />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer Stats */}
        {!isLoading && notifications.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-4 text-sm text-slate-500 mt-8 pt-6 border-t border-slate-800/50"
          >
            <span className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-500" />
              {notifications.length} total
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-600" />
            <span className="flex items-center gap-2 text-amber-400">
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              {unreadCount} unread
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-600" />
            <span className="flex items-center gap-2 text-green-400">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              {notifications.filter(n => n.isRead).length} read
            </span>
            <span className="w-1 h-1 rounded-full bg-slate-600" />
            <span className="text-slate-400">Updates in real-time</span>
          </motion.div>
        )}
      </div>

      {/* Clear All Confirmation Dialog */}
      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent className="bg-slate-900/95 backdrop-blur-xl border-slate-700/50">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              Clear all notifications?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              This action cannot be undone. All {notifications.length} notifications will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-800/60 text-slate-300 hover:bg-slate-700/60 hover:text-white border-slate-700/50">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleClearAll}
              className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
