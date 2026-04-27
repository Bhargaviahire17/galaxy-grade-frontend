'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, 
  TrendingUp, 
  Eye, 
  EyeOff,
  AlertTriangle,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  ChevronRight,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { NotificationType, NotificationPriority } from '@/stores/notifications.store';

interface AnalyticsData {
  total: number;
  unread: number;
  byType?: Record<string, number>;
  byPriority?: Record<string, number>;
  readRate: number;
  dailyStats?: { date: string; count: number; read: number }[];
  topTriggers?: { type: string; count: number }[];
}

/**
 * Safely converts a potentially undefined/null object to entries array.
 * Returns empty array for null/undefined/non-object values.
 */
function safeEntries<T>(
  obj: Record<string, T> | null | undefined
): [string, T][] {
  if (!obj || typeof obj !== 'object') return [];
  return Object.entries(obj);
}

interface SummaryData {
  totalToday: number;
  unreadToday: number;
  mostActiveHour: number;
  topRecipient: { userId: string; name: string; count: number } | null;
  urgentCount: number;
  highCount: number;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const typeLabels: Record<string, string> = {
  [NotificationType.TASK_ASSIGNED]: 'Task Assigned',
  [NotificationType.TASK_APPROVED]: 'Task Approved',
  [NotificationType.TASK_REJECTED]: 'Task Rejected',
  [NotificationType.TASK_COMPLETED]: 'Task Completed',
  [NotificationType.TASK_OVERDUE]: 'Task Overdue',
  [NotificationType.STAR_AWARDED]: 'Star Awarded',
  [NotificationType.STAR_LIMIT_REACHED]: 'Star Limit',
  [NotificationType.USER_CREATED]: 'User Created',
  [NotificationType.USER_ROLE_CHANGED]: 'Role Changed',
  [NotificationType.SYSTEM_ALERT]: 'System Alert',
  [NotificationType.SECURITY_SUSPICIOUS_ACTIVITY]: 'Security Alert',
  [NotificationType.LEVEL_UP]: 'Level Up',
  [NotificationType.BONUS_AWARDED]: 'Bonus',
};

const priorityColors: Record<string, string> = {
  [NotificationPriority.URGENT]: 'bg-red-500/20 text-red-400 border-red-500/30',
  [NotificationPriority.HIGH]: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  [NotificationPriority.NORMAL]: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  [NotificationPriority.LOW]: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

export function NotificationAnalytics() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    if (!token) return;
    fetchAnalytics();
  }, [token, dateRange]);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const to = new Date().toISOString();
      const from = new Date(Date.now() - (dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90) * 24 * 60 * 60 * 1000).toISOString();
      
      const [analyticsRes, summaryRes] = await Promise.all([
        fetch(`${API_BASE}/notifications/analytics?from=${from}&to=${to}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${API_BASE}/notifications/summary`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (!analyticsRes.ok || !summaryRes.ok) {
        throw new Error('Failed to fetch analytics');
      }

      const [analyticsData, summaryData] = await Promise.all([
        analyticsRes.json(),
        summaryRes.json()
      ]);

      setAnalytics(analyticsData);
      setSummary(summaryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-slate-800/60 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-800/60 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-950/30 border border-red-500/30 rounded-2xl">
        <div className="flex items-center gap-3 text-red-400">
          <AlertTriangle className="w-5 h-5" />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!analytics || !summary) return null;

  // Safe extraction with defaults for partial API responses
  const byType = analytics.byType ?? {};
  const byPriority = analytics.byPriority ?? {};
  const topTriggers = analytics.topTriggers ?? [];
  const dailyStats = analytics.dailyStats ?? [];

  const totalByType = safeEntries(byType).sort((a, b) => b[1] - a[1]);
  const totalByPriority = safeEntries(byPriority).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Notification Analytics</h2>
            <p className="text-sm text-slate-400">Insights into notification patterns</p>
          </div>
        </div>
        
        {/* Date Range Selector */}
        <div className="flex items-center gap-1 bg-slate-900/50 rounded-xl p-1 border border-slate-800/50">
          {(['7d', '30d', '90d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                dateRange === range
                  ? 'bg-indigo-500/20 text-indigo-300'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<Bell className="w-5 h-5 text-indigo-400" />}
          label="Total Today"
          value={summary.totalToday}
          trend={summary.totalToday > 0 ? `+${summary.totalToday} today` : 'No new'}
          color="indigo"
        />
        
        <MetricCard
          icon={<Eye className="w-5 h-5 text-emerald-400" />}
          label="Read Rate"
          value={`${analytics.readRate ?? 0}%`}
          trend={`${(analytics.total ?? 0) - (analytics.unread ?? 0)} of ${analytics.total ?? 0} read`}
          color="emerald"
        />
        
        <MetricCard
          icon={<AlertTriangle className="w-5 h-5 text-red-400" />}
          label="Urgent & High"
          value={summary.urgentCount + summary.highCount}
          trend={`${summary.urgentCount} urgent, ${summary.highCount} high`}
          color="red"
        />
        
        <MetricCard
          icon={<Clock className="w-5 h-5 text-amber-400" />}
          label="Most Active Hour"
          value={`${summary.mostActiveHour}:00`}
          trend="Peak activity time"
          color="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Type */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-800/50 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <PieChart className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-medium text-slate-300">By Type</h3>
          </div>
          
          <div className="space-y-3">
            {totalByType.slice(0, 6).map(([type, count], index) => {
              const percentage = analytics.total > 0 ? (count / analytics.total) * 100 : 0;
              return (
                <div key={type} className="flex items-center gap-3">
                  <div className="w-24 text-xs text-slate-400 truncate">
                    {typeLabels[type] || type}
                  </div>
                  <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ delay: index * 0.1 }}
                      className="h-full bg-indigo-500 rounded-full"
                    />
                  </div>
                  <div className="w-12 text-right text-xs text-slate-300">
                    {count}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* By Priority */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-800/50 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-medium text-slate-300">By Priority</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {totalByPriority.map(([priority, count]) => (
              <div
                key={priority}
                className={cn(
                  'p-4 rounded-xl border transition-all hover:scale-[1.02]',
                  priorityColors[priority] || 'bg-slate-800/50 text-slate-400 border-slate-700/30'
                )}
              >
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-xs opacity-80 capitalize">{priority}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Top Recipient & Triggers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Recipient */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-800/50 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <User className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-medium text-slate-300">Top Recipient Today</h3>
          </div>
          
          {summary.topRecipient ? (
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center">
                <span className="text-lg font-semibold text-indigo-400">
                  {summary.topRecipient.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div className="font-medium text-slate-200">{summary.topRecipient.name}</div>
                <div className="text-sm text-slate-400">
                  {summary.topRecipient.count} notifications today
                </div>
              </div>
            </div>
          ) : (
            <p className="text-slate-500 text-sm">No notifications sent today</p>
          )}
        </motion.div>

        {/* Top Triggers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-800/50 p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-slate-400" />
            <h3 className="text-sm font-medium text-slate-300">Top Triggers</h3>
          </div>
          
          <div className="space-y-2">
            {topTriggers.slice(0, 5).map((trigger, index) => (
              <div
                key={trigger.type}
                className="flex items-center justify-between py-2 border-b border-slate-800/30 last:border-0"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 w-4">{index + 1}</span>
                  <span className="text-sm text-slate-300">
                    {typeLabels[trigger.type] || trigger.type}
                  </span>
                </div>
                <span className="text-sm font-medium text-indigo-400">
                  {trigger.count}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  trend: string;
  color: 'indigo' | 'emerald' | 'red' | 'amber';
}

function MetricCard({ icon, label, value, trend, color }: MetricCardProps) {
  const colorClasses = {
    indigo: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20',
    emerald: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20',
    red: 'from-red-500/20 to-red-600/5 border-red-500/20',
    amber: 'from-amber-500/20 to-amber-600/5 border-amber-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className={cn(
        'relative overflow-hidden rounded-2xl p-5',
        'bg-gradient-to-br border',
        colorClasses[color]
      )}
    >
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2 rounded-lg bg-white/5">
            {icon}
          </div>
        </div>
        
        <div className="text-2xl font-bold text-white mb-1">
          {value}
        </div>
        
        <div className="text-xs text-slate-400 mb-1">{label}</div>
        
        <div className="text-xs text-slate-500">{trend}</div>
      </div>
    </motion.div>
  );
}
