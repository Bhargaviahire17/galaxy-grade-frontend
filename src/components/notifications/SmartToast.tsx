'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle2, 
  Info,
  X,
  ArrowRight,
  ShieldAlert,
  Star,
  Briefcase,
  UserPlus,
  Trophy,
  Sparkles,
  Clock
} from 'lucide-react';
import { NotificationType, NotificationPriority } from '@/stores/notifications.store';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

export interface ToastNotification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  actionUrl?: string;
  actionLabel?: string;
  createdAt: string;
  metadata?: Record<string, any>;
}

interface SmartToastProps {
  notification: ToastNotification;
  onDismiss: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

// Icon mapping with priority-based colors
const typeIcons: Record<NotificationType, React.ReactNode> = {
  [NotificationType.TASK_ASSIGNED]: <Briefcase className="w-5 h-5" />,
  [NotificationType.TASK_APPROVED]: <CheckCircle2 className="w-5 h-5" />,
  [NotificationType.TASK_REJECTED]: <AlertCircle className="w-5 h-5" />,
  [NotificationType.TASK_COMPLETED]: <CheckCircle2 className="w-5 h-5" />,
  [NotificationType.TASK_OVERDUE]: <Clock className="w-5 h-5" />,
  [NotificationType.STAR_AWARDED]: <Star className="w-5 h-5" />,
  [NotificationType.STAR_LIMIT_REACHED]: <Star className="w-5 h-5" />,
  [NotificationType.USER_CREATED]: <UserPlus className="w-5 h-5" />,
  [NotificationType.USER_ROLE_CHANGED]: <UserPlus className="w-5 h-5" />,
  [NotificationType.USER_ONBOARDED]: <Sparkles className="w-5 h-5" />,
  [NotificationType.USER_DEACTIVATED]: <AlertTriangle className="w-5 h-5" />,
  [NotificationType.SYSTEM_ALERT]: <AlertTriangle className="w-5 h-5" />,
  [NotificationType.SYSTEM_ERROR]: <AlertCircle className="w-5 h-5" />,
  [NotificationType.SYSTEM_MAINTENANCE]: <Clock className="w-5 h-5" />,
  [NotificationType.SECURITY_LOGIN_ATTEMPT]: <Info className="w-5 h-5" />,
  [NotificationType.SECURITY_PASSWORD_RESET]: <Info className="w-5 h-5" />,
  [NotificationType.SECURITY_PASSWORD_CHANGED]: <ShieldAlert className="w-5 h-5" />,
  [NotificationType.SECURITY_SUSPICIOUS_ACTIVITY]: <ShieldAlert className="w-5 h-5" />,
  [NotificationType.ORG_UNIT_CREATED]: <Briefcase className="w-5 h-5" />,
  [NotificationType.LEVEL_UP]: <Trophy className="w-5 h-5" />,
  [NotificationType.BONUS_AWARDED]: <Sparkles className="w-5 h-5" />,
  [NotificationType.PENALTY_APPLIED]: <AlertCircle className="w-5 h-5" />,
  [NotificationType.SYSTEM]: <Bell className="w-5 h-5" />,
  [NotificationType.SYSTEM_ANNOUNCEMENT]: <Bell className="w-5 h-5" />,
};

// Priority-based styling
const priorityStyles: Record<NotificationPriority, {
  container: string;
  icon: string;
  glow: string;
  duration: number | null;
  sound?: string;
}> = {
  [NotificationPriority.URGENT]: {
    container: 'bg-red-950/90 border-red-500/50',
    icon: 'text-red-400',
    glow: 'shadow-red-500/30 shadow-lg',
    duration: null, // Never auto-dismiss
    sound: 'urgent',
  },
  [NotificationPriority.HIGH]: {
    container: 'bg-amber-950/90 border-amber-500/50',
    icon: 'text-amber-400',
    glow: 'shadow-amber-500/20 shadow-lg',
    duration: 8000, // 8 seconds
    sound: 'high',
  },
  [NotificationPriority.NORMAL]: {
    container: 'bg-slate-900/95 border-indigo-500/30',
    icon: 'text-indigo-400',
    glow: 'shadow-indigo-500/10',
    duration: 5000, // 5 seconds
  },
  [NotificationPriority.LOW]: {
    container: 'bg-slate-900/90 border-slate-600/30',
    icon: 'text-slate-400',
    glow: '',
    duration: 3000, // 3 seconds
  },
};

// Truncate message to fit toast
const truncateMessage = (message: string, maxLength: number = 80): string => {
  if (message.length <= maxLength) return message;
  return message.substring(0, maxLength).trim() + '...';
};

export function SmartToast({ notification, onDismiss, position = 'top-right' }: SmartToastProps) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);
  
  const styles = priorityStyles[notification.priority];
  const duration = styles.duration;
  const canAutoDismiss = duration !== null;

  // Handle auto-dismiss with progress bar
  useEffect(() => {
    if (!canAutoDismiss || isPaused) return;

    const startTime = Date.now();
    const endTime = startTime + duration;

    const updateProgress = () => {
      const now = Date.now();
      const remaining = Math.max(0, endTime - now);
      const newProgress = (remaining / duration) * 100;
      
      setProgress(newProgress);
      
      if (newProgress <= 0) {
        onDismiss(notification.id);
      }
    };

    const interval = setInterval(updateProgress, 16); // ~60fps
    return () => clearInterval(interval);
  }, [canAutoDismiss, duration, isPaused, notification.id, onDismiss]);

  const handleClick = useCallback(() => {
    if (notification.actionUrl) {
      router.push(notification.actionUrl);
    }
    onDismiss(notification.id);
  }, [notification.actionUrl, notification.id, onDismiss, router]);

  const handleActionClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (notification.actionUrl) {
      router.push(notification.actionUrl);
    }
    onDismiss(notification.id);
  }, [notification.actionUrl, notification.id, onDismiss, router]);

  // Get default action label based on type
  const getActionLabel = (): string => {
    if (notification.actionLabel) return notification.actionLabel;
    
    switch (notification.type) {
      case NotificationType.TASK_ASSIGNED:
      case NotificationType.TASK_APPROVED:
      case NotificationType.TASK_REJECTED:
      case NotificationType.TASK_COMPLETED:
      case NotificationType.TASK_OVERDUE:
        return 'View Task';
      case NotificationType.USER_CREATED:
      case NotificationType.USER_ROLE_CHANGED:
        return 'View User';
      case NotificationType.STAR_AWARDED:
      case NotificationType.LEVEL_UP:
        return 'View Profile';
      case NotificationType.SECURITY_SUSPICIOUS_ACTIVITY:
      case NotificationType.SECURITY_PASSWORD_CHANGED:
        return 'Security Settings';
      default:
        return 'View';
    }
  };

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      transition={{ 
        type: 'spring', 
        stiffness: 400, 
        damping: 30
      }}
      className={cn(
        'fixed z-[100] w-[380px] max-w-[calc(100vw-2rem)]',
        positionClasses[position]
      )}
    >
      <div
        onClick={handleClick}
        onMouseEnter={() => {
          setIsHovered(true);
          if (canAutoDismiss) setIsPaused(true);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          if (canAutoDismiss) setIsPaused(false);
        }}
        className={cn(
          'relative overflow-hidden rounded-2xl border backdrop-blur-xl cursor-pointer',
          'transition-all duration-200',
          styles.container,
          styles.glow,
          isHovered && 'scale-[1.02]'
        )}
      >
        {/* Progress bar for auto-dismiss */}
        {canAutoDismiss && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
            <motion.div
              className={cn(
                'h-full',
                notification.priority === NotificationPriority.HIGH ? 'bg-amber-400' : 'bg-indigo-400'
              )}
              style={{ width: `${progress}%` }}
              transition={{ duration: 0 }}
            />
          </div>
        )}

        {/* Urgent indicator pulse */}
        {notification.priority === NotificationPriority.URGENT && (
          <div className="absolute top-3 right-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          </div>
        )}

        <div className="p-4">
          <div className="flex items-start gap-3">
            {/* Icon */}
            <div className={cn(
              'shrink-0 w-10 h-10 rounded-xl flex items-center justify-center',
              'bg-white/5',
              styles.icon
            )}>
              {typeIcons[notification.type] || <Bell className="w-5 h-5" />}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h4 className={cn(
                  'font-semibold text-sm leading-tight',
                  notification.priority === NotificationPriority.URGENT ? 'text-red-200' :
                  notification.priority === NotificationPriority.HIGH ? 'text-amber-200' :
                  'text-slate-200'
                )}>
                  {notification.title}
                </h4>
                
                {/* Priority badge */}
                {notification.priority !== NotificationPriority.NORMAL && (
                  <span className={cn(
                    'shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide',
                    notification.priority === NotificationPriority.URGENT 
                      ? 'bg-red-500/20 text-red-300' 
                      : 'bg-amber-500/20 text-amber-300'
                  )}>
                    {notification.priority}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                {truncateMessage(notification.message)}
              </p>

              {/* Action button */}
              {notification.actionUrl && (
                <button
                  onClick={handleActionClick}
                  className={cn(
                    'mt-3 flex items-center gap-1.5 text-xs font-medium transition-colors',
                    'group/btn',
                    notification.priority === NotificationPriority.URGENT 
                      ? 'text-red-300 hover:text-red-200' 
                      : notification.priority === NotificationPriority.HIGH
                        ? 'text-amber-300 hover:text-amber-200'
                        : 'text-indigo-300 hover:text-indigo-200'
                  )}
                >
                  {getActionLabel()}
                  <ArrowRight className="w-3 h-3 transition-transform group-hover/btn:translate-x-0.5" />
                </button>
              )}
            </div>

            {/* Dismiss button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDismiss(notification.id);
              }}
              className={cn(
                'shrink-0 p-1.5 rounded-lg transition-colors',
                'text-slate-500 hover:text-slate-300 hover:bg-white/10'
              )}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Toast container for managing multiple toasts
interface ToastContainerProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  maxToasts?: number;
}

export function ToastContainer({ position = 'top-right', maxToasts = 3 }: ToastContainerProps) {
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const addToast = useCallback((notification: ToastNotification) => {
    setToasts(prev => {
      // Check for duplicates
      if (prev.some(t => t.id === notification.id)) return prev;
      
      // Add new toast at the beginning, limit to max
      const newToasts = [notification, ...prev].slice(0, maxToasts);
      return newToasts;
    });
  }, [maxToasts]);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  // Expose methods via custom event
  useEffect(() => {
    const handleAddToast = (e: CustomEvent<ToastNotification>) => {
      addToast(e.detail);
    };

    const handleDismissAll = () => {
      dismissAll();
    };

    window.addEventListener('notification-toast', handleAddToast as EventListener);
    window.addEventListener('dismiss-all-toasts', handleDismissAll);

    return () => {
      window.removeEventListener('notification-toast', handleAddToast as EventListener);
      window.removeEventListener('dismiss-all-toasts', handleDismissAll);
    };
  }, [addToast, dismissAll]);

  // Don't render LOW priority toasts (they only show in notification list)
  const visibleToasts = toasts.filter(t => t.priority !== NotificationPriority.LOW);

  if (visibleToasts.length === 0) return null;

  return (
    <AnimatePresence mode="popLayout">
      {visibleToasts.map((toast, index) => (
        <div
          key={toast.id}
          style={{ 
            top: position.includes('top') ? `${16 + index * 100}px` : 'auto',
            bottom: position.includes('bottom') ? `${16 + index * 100}px` : 'auto',
          }}
          className={cn(
            'fixed z-[100 + index]',
            position.includes('right') ? 'right-4' : 'left-4'
          )}
        >
          <SmartToast
            notification={toast}
            onDismiss={dismissToast}
            position={position}
          />
        </div>
      ))}
    </AnimatePresence>
  );
}

// Helper to trigger toast from anywhere
export function showToast(notification: ToastNotification) {
  window.dispatchEvent(new CustomEvent('notification-toast', { detail: notification }));
}

export function dismissAllToasts() {
  window.dispatchEvent(new Event('dismiss-all-toasts'));
}
