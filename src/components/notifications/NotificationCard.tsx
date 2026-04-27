'use client';

import { motion } from 'framer-motion';
import { cn, formatDistanceToNow } from '@/lib/utils';
import { 
  Star, 
  Target, 
  Trophy, 
  AlertCircle, 
  Bell, 
  Zap, 
  CheckCircle2, 
  XCircle, 
  Briefcase,
  Sparkles,
  Trash2,
  Check,
  Clock,
  UserPlus,
  UserCog,
  ShieldAlert,
  Lock,
  Key,
  Eye,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import { 
  Notification, 
  NotificationType, 
  NotificationPriority 
} from '@/stores/notifications.store';

interface NotificationCardProps {
  notification: Notification;
  onClick?: () => void;
  onMarkRead?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
}

const typeConfig: Record<NotificationType, { icon: React.ElementType; bgColor: string; iconColor: string; label: string; gradient: string }> = {
  [NotificationType.STAR_AWARDED]: {
    icon: Star,
    bgColor: 'bg-amber-500/10',
    iconColor: 'text-amber-400',
    label: 'Star',
    gradient: 'from-amber-500/20 to-orange-500/5',
  },
  [NotificationType.LEVEL_UP]: {
    icon: Zap,
    bgColor: 'bg-purple-500/10',
    iconColor: 'text-purple-400',
    label: 'Level Up',
    gradient: 'from-purple-500/20 to-pink-500/5',
  },
  [NotificationType.TASK_ASSIGNED]: {
    icon: Briefcase,
    bgColor: 'bg-blue-500/10',
    iconColor: 'text-blue-400',
    label: 'Task Assigned',
    gradient: 'from-blue-500/20 to-cyan-500/5',
  },
  [NotificationType.TASK_APPROVED]: {
    icon: CheckCircle2,
    bgColor: 'bg-green-500/10',
    iconColor: 'text-green-400',
    label: 'Task Approved',
    gradient: 'from-green-500/20 to-emerald-500/5',
  },
  [NotificationType.TASK_REJECTED]: {
    icon: XCircle,
    bgColor: 'bg-red-500/10',
    iconColor: 'text-red-400',
    label: 'Task Rejected',
    gradient: 'from-red-500/20 to-rose-500/5',
  },
  [NotificationType.TASK_COMPLETED]: {
    icon: CheckCircle2,
    bgColor: 'bg-cyan-500/10',
    iconColor: 'text-cyan-400',
    label: 'Task Submitted',
    gradient: 'from-cyan-500/20 to-teal-500/5',
  },
  [NotificationType.TASK_OVERDUE]: {
    icon: Clock,
    bgColor: 'bg-orange-500/10',
    iconColor: 'text-orange-400',
    label: 'Task Overdue',
    gradient: 'from-orange-500/20 to-red-500/5',
  },
  [NotificationType.BONUS_AWARDED]: {
    icon: Sparkles,
    bgColor: 'bg-amber-500/10',
    iconColor: 'text-amber-400',
    label: 'Bonus',
    gradient: 'from-amber-500/20 to-yellow-500/5',
  },
  [NotificationType.PENALTY_APPLIED]: {
    icon: AlertCircle,
    bgColor: 'bg-orange-500/10',
    iconColor: 'text-orange-400',
    label: 'Penalty',
    gradient: 'from-orange-500/20 to-red-500/5',
  },
  [NotificationType.USER_ONBOARDED]: {
    icon: Sparkles,
    bgColor: 'bg-pink-500/10',
    iconColor: 'text-pink-400',
    label: 'Welcome',
    gradient: 'from-pink-500/20 to-rose-500/5',
  },
  [NotificationType.USER_CREATED]: {
    icon: UserPlus,
    bgColor: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
    label: 'User Created',
    gradient: 'from-emerald-500/20 to-green-500/5',
  },
  [NotificationType.USER_ROLE_CHANGED]: {
    icon: UserCog,
    bgColor: 'bg-violet-500/10',
    iconColor: 'text-violet-400',
    label: 'Role Changed',
    gradient: 'from-violet-500/20 to-purple-500/5',
  },
  [NotificationType.USER_DEACTIVATED]: {
    icon: UserCog,
    bgColor: 'bg-rose-500/10',
    iconColor: 'text-rose-400',
    label: 'User Deactivated',
    gradient: 'from-rose-500/20 to-red-500/5',
  },
  [NotificationType.ORG_UNIT_CREATED]: {
    icon: Briefcase,
    bgColor: 'bg-indigo-500/10',
    iconColor: 'text-indigo-400',
    label: 'Organization',
    gradient: 'from-indigo-500/20 to-blue-500/5',
  },
  [NotificationType.SYSTEM_ALERT]: {
    icon: AlertTriangle,
    bgColor: 'bg-amber-500/10',
    iconColor: 'text-amber-400',
    label: 'System Alert',
    gradient: 'from-amber-500/20 to-orange-500/5',
  },
  [NotificationType.SYSTEM_ERROR]: {
    icon: AlertCircle,
    bgColor: 'bg-red-500/10',
    iconColor: 'text-red-400',
    label: 'System Error',
    gradient: 'from-red-500/20 to-rose-500/5',
  },
  [NotificationType.SYSTEM_MAINTENANCE]: {
    icon: Clock,
    bgColor: 'bg-blue-500/10',
    iconColor: 'text-blue-400',
    label: 'Maintenance',
    gradient: 'from-blue-500/20 to-indigo-500/5',
  },
  [NotificationType.SECURITY_LOGIN_ATTEMPT]: {
    icon: Eye,
    bgColor: 'bg-indigo-500/10',
    iconColor: 'text-indigo-400',
    label: 'Login Attempt',
    gradient: 'from-indigo-500/20 to-violet-500/5',
  },
  [NotificationType.SECURITY_PASSWORD_RESET]: {
    icon: Key,
    bgColor: 'bg-teal-500/10',
    iconColor: 'text-teal-400',
    label: 'Password Reset',
    gradient: 'from-teal-500/20 to-cyan-500/5',
  },
  [NotificationType.SECURITY_PASSWORD_CHANGED]: {
    icon: Lock,
    bgColor: 'bg-sky-500/10',
    iconColor: 'text-sky-400',
    label: 'Password Changed',
    gradient: 'from-sky-500/20 to-blue-500/5',
  },
  [NotificationType.SECURITY_SUSPICIOUS_ACTIVITY]: {
    icon: ShieldAlert,
    bgColor: 'bg-red-500/10',
    iconColor: 'text-red-400',
    label: 'Security Alert',
    gradient: 'from-red-500/20 to-orange-500/5',
  },
  [NotificationType.SYSTEM]: {
    icon: Bell,
    bgColor: 'bg-slate-500/10',
    iconColor: 'text-slate-400',
    label: 'System',
    gradient: 'from-slate-500/20 to-slate-600/5',
  },
  [NotificationType.SYSTEM_ANNOUNCEMENT]: {
    icon: AlertCircle,
    bgColor: 'bg-slate-500/10',
    iconColor: 'text-slate-400',
    label: 'System',
    gradient: 'from-slate-500/20 to-slate-600/5',
  },
};

const priorityConfig: Record<NotificationPriority, { border: string; glow: string; badge: string; pulse?: boolean }> = {
  [NotificationPriority.LOW]: {
    border: 'border-slate-500/20',
    glow: '',
    badge: 'bg-slate-500/10 text-slate-400',
  },
  [NotificationPriority.NORMAL]: {
    border: 'border-indigo-500/20',
    glow: '',
    badge: 'bg-indigo-500/10 text-indigo-400',
  },
  [NotificationPriority.HIGH]: {
    border: 'border-amber-500/40',
    glow: 'shadow-lg shadow-amber-500/15',
    badge: 'bg-amber-500/20 text-amber-400',
    pulse: true,
  },
  [NotificationPriority.URGENT]: {
    border: 'border-red-500/50',
    glow: 'shadow-lg shadow-red-500/20',
    badge: 'bg-red-500/20 text-red-400',
    pulse: true,
  },
};

export function NotificationCard({ 
  notification, 
  onClick, 
  onMarkRead, 
  onDelete,
  showActions = true 
}: NotificationCardProps) {
  const config = typeConfig[notification.type] || typeConfig[NotificationType.SYSTEM_ANNOUNCEMENT];
  const priorityStyle = priorityConfig[notification.priority];
  const Icon = config.icon;

  const handleMarkRead = (e: React.MouseEvent) => {
    e.stopPropagation();
    onMarkRead?.();
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className={cn(
        'relative flex items-start gap-4 p-5 rounded-2xl transition-all duration-300 cursor-pointer group',
        'bg-gradient-to-br backdrop-blur-sm border',
        config.gradient,
        priorityStyle.border,
        priorityStyle.glow,
        'hover:border-indigo-500/40 hover:shadow-[0_4px_20px_rgba(99,102,241,0.15)]',
        !notification.isRead && 'bg-indigo-500/5 border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.1)]'
      )}
    >
      {/* Priority Indicator */}
      {notification.priority !== NotificationPriority.LOW && (
        <div className={cn(
          'absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 rounded-r-full',
          notification.priority === NotificationPriority.URGENT 
            ? 'bg-red-500' 
            : notification.priority === NotificationPriority.HIGH
              ? 'bg-amber-500'
              : 'bg-indigo-500'
        )}>
          {priorityStyle.pulse && (
            <span className={cn(
              'absolute inset-0 rounded-r-full animate-ping opacity-50',
              notification.priority === NotificationPriority.URGENT 
                ? 'bg-red-500' 
                : 'bg-amber-500'
            )} />
          )}
        </div>
      )}

      {/* Icon */}
      <motion.div
        whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
        transition={{ duration: 0.4 }}
        className={cn(
          'shrink-0 h-12 w-12 rounded-xl flex items-center justify-center',
          'bg-slate-900/50 border border-white/5',
          config.bgColor
        )}
      >
        <Icon className={cn('h-6 w-6', config.iconColor)} />
      </motion.div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3
                className={cn(
                  'text-base font-semibold font-orbitron',
                  !notification.isRead ? 'text-white' : 'text-slate-200'
                )}
              >
                {notification.title || config.label}
              </h3>
              
              {/* Priority badges */}
              {notification.priority === NotificationPriority.HIGH && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/20 text-amber-400">
                  High
                </span>
              )}
              {notification.priority === NotificationPriority.URGENT && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500/20 text-red-400">
                  Urgent
                </span>
              )}
            </div>
            
            <p className="text-sm text-slate-400 font-space-grotesk mt-1 leading-relaxed">
              {notification.message}
            </p>
          </div>

          {/* Unread indicator */}
          {!notification.isRead && (
            <div className="shrink-0 h-2.5 w-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
          )}
        </div>

        {/* Footer: Time & Actions */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-space-grotesk">
              {formatDistanceToNow(notification.createdAt)}
            </span>
            
            <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-800/80 text-slate-400 border border-slate-700/30">
              {config.label}
            </span>
            
            {notification.priority !== NotificationPriority.NORMAL && (
              <span className={cn(
                'px-2 py-0.5 rounded-md text-[10px] font-medium border capitalize',
                priorityStyle.badge
              )}>
                {notification.priority}
              </span>
            )}
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
              {!notification.isRead && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleMarkRead}
                  className="p-1.5 rounded-lg hover:bg-indigo-500/20 text-slate-500 hover:text-indigo-400 transition-colors"
                  title="Mark as read"
                >
                  <Check className="w-4 h-4" />
                </motion.button>
              )}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleDelete}
                className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </motion.button>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-1.5 text-slate-600"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
