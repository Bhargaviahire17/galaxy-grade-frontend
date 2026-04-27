'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NotificationCard } from '@/components/notifications/NotificationCard';
import { NotificationAnalytics } from '@/components/notifications/NotificationAnalytics';
import { Button } from '@/components/ui/button';
import { Bell, CheckCheck, Loader2, Inbox, RefreshCw, BarChart3, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { useAuthStore } from '@/stores/auth.store';
import { 
  useNotificationsStore, 
  NotificationType,
  Notification 
} from '@/stores/notifications.store';
import { useRouter } from 'next/navigation';

export default function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  
  const { 
    notifications, 
    unreadCount,
    total,
    isLoading,
    isLoadingMore,
    hasFetched,
    hasMore,
    fetchNotifications, 
    loadMoreNotifications,
    markAsRead, 
    markAllAsRead,
    deleteNotification
  } = useNotificationsStore();

  // Fetch notifications on mount
  useEffect(() => {
    if (!hasFetched) {
      fetchNotifications(1, 20);
    }
  }, [hasFetched, fetchNotifications]);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadMoreNotifications();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, isLoading, loadMoreNotifications]);

  // Filter notifications
  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    return true;
  });

  // Group notifications by date for better organization
  const groupedNotifications = filteredNotifications.reduce((groups, notification) => {
    const date = new Date(notification.createdAt).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(notification);
    return groups;
  }, {} as Record<string, Notification[]>);

  // Handlers
  const handleMarkAllRead = async () => {
    await markAllAsRead();
  };

  const handleMarkRead = async (id: string) => {
    await markAsRead(id);
  };

  const handleDelete = async (id: string) => {
    await deleteNotification(id);
  };

  const handleNotificationClick = useCallback(async (notification: Notification) => {
    // Mark as read if unread
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
    
    // Navigate based on type and reference
    let targetUrl = '/notifications';
    
    if (notification.referenceType === 'task' && notification.referenceId) {
      targetUrl = `/tasks?id=${notification.referenceId}`;
    } else if (notification.type === NotificationType.STAR_AWARDED) {
      targetUrl = '/profile';
    } else if (notification.type === NotificationType.USER_CREATED || 
               notification.type === NotificationType.USER_ROLE_CHANGED) {
      targetUrl = notification.metadata?.newUserId 
        ? `/users?id=${notification.metadata.newUserId}`
        : '/users';
    }
    
    router.push(targetUrl);
  }, [markAsRead, router]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchNotifications(1, 20);
    setIsRefreshing(false);
  };

  return (
    <div>
      <DashboardHeader
        pageTitle="Notifications"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0 || isLoading}
              className="border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-800/60 disabled:opacity-50"
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Mark all as read
            </Button>
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-800/60"
            >
              <Loader2 className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
            </Button>
          </div>
        }
      />

      <div className="max-w-3xl mx-auto space-y-6">

          {/* Filter Tabs & Analytics Toggle */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setFilter('all')}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  filter === 'all'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )}
              >
                All
                <span className="ml-2 px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400 text-xs">
                  {notifications.length}
                </span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setFilter('unread')}
                className={cn(
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  filter === 'unread'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )}
              >
                Unread
                {unreadCount > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 rounded-md bg-red-500/20 text-red-400 text-xs">
                    {unreadCount}
                  </span>
                )}
              </motion.button>
            </div>
            
            {isAdmin && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowAnalytics(!showAnalytics)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  showAnalytics
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )}
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
                <ChevronDown className={cn('w-4 h-4 transition-transform', showAnalytics && 'rotate-180')} />
              </motion.button>
            )}
          </div>
          
          {/* Analytics Section */}
          <AnimatePresence>
            {showAnalytics && isAdmin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-8"
              >
                <NotificationAnalytics />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Notifications List */}
          <div className="space-y-6">
            {isLoading && filteredNotifications.length === 0 ? (
              // Loading skeletons
              <>
                {[1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="h-24 bg-slate-800/60 rounded-2xl animate-pulse"
                  />
                ))}
              </>
            ) : filteredNotifications.length === 0 ? (
              // Empty state
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(
                  'relative rounded-2xl p-12 text-center transition-all duration-300',
                  'bg-slate-900/80 backdrop-blur-xl border border-slate-800/50'
                )}
              >
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="h-16 w-16 rounded-full bg-indigo-500/10 flex items-center justify-center mx-auto mb-4"
                >
                  {filter === 'unread' ? (
                    <Inbox className="h-8 w-8 text-indigo-400" />
                  ) : (
                    <Bell className="h-8 w-8 text-indigo-400" />
                  )}
                </motion.div>
                <h3 className="text-xl font-semibold text-white font-orbitron mb-2">
                  {filter === 'unread' ? 'No unread notifications' : "You're all caught up"}
                </h3>
                <p className="text-slate-400 font-space-grotesk max-w-md mx-auto">
                  {filter === 'unread' 
                    ? "You've read all your notifications. Great job staying on top of things!"
                    : "New notifications will appear here when you receive stars, complete quests, or level up."
                  }
                </p>
              </motion.div>
            ) : (
              // Grouped notification list
              <AnimatePresence mode="popLayout">
                {Object.entries(groupedNotifications).map(([date, dateNotifications], groupIndex) => (
                  <motion.div
                    key={date}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: groupIndex * 0.1 }}
                  >
                    <div className="flex items-center gap-4 mb-3">
                      <h4 className="text-sm font-medium text-slate-500 uppercase tracking-wider">
                        {date === new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) 
                          ? 'Today' 
                          : date}
                      </h4>
                      <div className="flex-1 h-px bg-slate-800/50" />
                      <span className="text-xs text-slate-600">{dateNotifications.length}</span>
                    </div>
                    <div className="space-y-3">
                      <AnimatePresence>
                        {dateNotifications.map((notification) => (
                          <NotificationCard
                            key={notification.id}
                            notification={notification}
                            onClick={() => handleNotificationClick(notification)}
                            onMarkRead={() => handleMarkRead(notification.id)}
                            onDelete={() => handleDelete(notification.id)}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
            
            {/* Infinite scroll loader */}
            <div ref={loadMoreRef} className="py-4">
              {isLoadingMore && (
                <div className="flex items-center justify-center gap-2 text-slate-500">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-sm">Loading more...</span>
                </div>
              )}
              {!hasMore && notifications.length > 0 && (
                <div className="text-center text-sm text-slate-600 py-2">
                  You've reached the end 🎉
                </div>
              )}
            </div>
          </div>

          {/* Stats Footer */}
          {!isLoading && notifications.length > 0 && (
            <div className="flex items-center justify-between text-sm text-slate-500 mt-6 pt-4 border-t border-slate-800/50">
              <div className="flex items-center gap-2">
                <span>Showing {notifications.length} of {total}</span>
                {filter === 'unread' && unreadCount > 0 && (
                  <span className="text-indigo-400">({unreadCount} unread)</span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <span className="text-indigo-400">{unreadCount} unread</span>
                <span className="w-1 h-1 rounded-full bg-slate-600" />
                <span>{notifications.filter(n => n.isRead).length} read</span>
              </div>
            </div>
          )}
        </div>
    </div>
  );
}
