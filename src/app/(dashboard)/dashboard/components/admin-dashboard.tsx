'use client';

import { useState } from 'react';
import { useAuth } from '@/stores/auth.store';
import { useNotificationsStore } from '@/stores/notifications.store';
import { useAdminDashboard } from '@/hooks/useAdminDashboard';
import { KPICard } from '@/components/dashboard/admin';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Skeleton } from '@/components/ui/skeleton';
import { AccessDenied } from '@/components/auth/access-denied';
import { AdminNotifications } from './admin-notifications';
import { cn } from '@/lib/utils';
import {
  Users, Zap, Star, CheckCircle, AlertTriangle,
  AlertCircle, RefreshCw, Building2, Crown,
  UserCheck, UserCog, Activity, Clock,
  PlusCircle, Settings, TrendingUp, TrendingDown,
  PauseCircle, Shield, ChevronRight, Bell, LayoutDashboard,
} from 'lucide-react';
import type { StarLimitStatus, TopPerformer, LowActivityUser, OverdueTask } from '@/services/dashboard.service';

// ─── Skeleton Components ─────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24 bg-[#1E293B]/60 rounded-xl" />
        ))}
      </div>
      {/* Main Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Skeleton className="h-64 bg-[#1E293B]/60 rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 bg-[#1E293B]/60 rounded-xl" />
      </div>
      {/* Secondary Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Skeleton className="h-48 bg-[#1E293B]/60 rounded-xl" />
        <Skeleton className="h-48 bg-[#1E293B]/60 rounded-xl" />
        <Skeleton className="h-48 bg-[#1E293B]/60 rounded-xl" />
      </div>
    </div>
  );
}

// ─── Utility Functions ───────────────────────────────────────────────────────

function timeAgo(iso: string | null): string {
  if (!iso) return 'Never';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

function formatNumber(num: number): string {
  return num.toLocaleString();
}

function getRoleColor(role: string): string {
  switch (role) {
    case 'ADMIN': return 'text-[#EF4444]';
    case 'HEAD': return 'text-[#F59E0B]';
    case 'LEAD': return 'text-[#6366F1]';
    case 'EMPLOYEE': return 'text-[#22C55E]';
    default: return 'text-[#90A1B9]';
  }
}

function getRoleBg(role: string): string {
  switch (role) {
    case 'ADMIN': return 'bg-[#EF4444]/10';
    case 'HEAD': return 'bg-[#F59E0B]/10';
    case 'LEAD': return 'bg-[#6366F1]/10';
    case 'EMPLOYEE': return 'bg-[#22C55E]/10';
    default: return 'bg-[#90A1B9]/10';
  }
}

// ─── Star Limit Progress Bar ─────────────────────────────────────────────────

interface StarLimitBarProps {
  role: string;
  used: number;
  total: number;
  percentage: number;
  isNearLimit: boolean;
  isOverLimit: boolean;
}

function StarLimitBar({ role, used, total, percentage, isNearLimit, isOverLimit }: StarLimitBarProps) {
  const pct = Math.min(percentage, 100);
  
  const getBarColor = () => {
    if (isOverLimit) return 'bg-[#EF4444]';
    if (isNearLimit) return 'bg-[#F59E0B]';
    if (pct >= 50) return 'bg-[#6366F1]';
    return 'bg-[#22C55E]';
  };

  const getTextColor = () => {
    if (isOverLimit) return 'text-[#EF4444]';
    if (isNearLimit) return 'text-[#F59E0B]';
    return 'text-[#90A1B9]';
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#90A1B9] font-medium">{role}</span>
        <span className={cn('font-semibold', getTextColor())}>
          {used} / {total} ({pct.toFixed(1)}%)
          {isOverLimit && <span className="ml-1 text-[#EF4444]">⚠ Over</span>}
          {isNearLimit && !isOverLimit && <span className="ml-1 text-[#F59E0B]">⚠ Near</span>}
        </span>
      </div>
      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', getBarColor())}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

// ─── KPI Card with Role Breakdown ────────────────────────────────────────────

interface DetailedKPICardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  variant: 'primary' | 'success' | 'warning' | 'purple' | 'danger';
  roleBreakdown?: { admin: number; head: number; lead: number; employee: number };
}

function DetailedKPICard({ title, value, subtitle, icon: Icon, variant, roleBreakdown }: DetailedKPICardProps) {
  const variants = {
    primary: { bg: 'bg-[#6366F1]/10', text: 'text-[#6366F1]', border: 'border-[#6366F1]/20' },
    success: { bg: 'bg-[#22C55E]/10', text: 'text-[#22C55E]', border: 'border-[#22C55E]/20' },
    warning: { bg: 'bg-[#F59E0B]/10', text: 'text-[#F59E0B]', border: 'border-[#F59E0B]/20' },
    purple: { bg: 'bg-[#C27AFF]/10', text: 'text-[#C27AFF]', border: 'border-[#C27AFF]/20' },
    danger: { bg: 'bg-[#EF4444]/10', text: 'text-[#EF4444]', border: 'border-[#EF4444]/20' },
  };

  const v = variants[variant];

  return (
    <div className={cn('rounded-xl p-4 border', v.bg, v.border)}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="text-xs text-[#62748E] uppercase tracking-wider">{title}</p>
          <p className={cn('text-2xl font-bold mt-0.5', v.text)}>{formatNumber(value)}</p>
        </div>
        <Icon className={cn('h-5 w-5', v.text)} />
      </div>
      <p className="text-xs text-[#62748E]">{subtitle}</p>
      {roleBreakdown && value > 0 && (
        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/5">
          <span className="text-[10px] text-[#62748E]">A:{roleBreakdown.admin}</span>
          <span className="text-[10px] text-[#62748E]">H:{roleBreakdown.head}</span>
          <span className="text-[10px] text-[#62748E]">L:{roleBreakdown.lead}</span>
          <span className="text-[10px] text-[#62748E]">E:{roleBreakdown.employee}</span>
        </div>
      )}
    </div>
  );
}

// ─── Alert Card ──────────────────────────────────────────────────────────────

function AlertCard({
  title,
  count,
  icon: Icon,
  color,
  items,
  emptyMessage,
}: {
  title: string;
  count: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  items: Array<{ id: string; name: string; email?: string; extra?: string }>;
  emptyMessage: string;
}) {
  const hasItems = items.length > 0;

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Icon className={cn('h-4 w-4', color)} />
        <h4 className="text-sm font-medium text-white">{title}</h4>
        <span className={cn('ml-auto text-xs px-2 py-0.5 rounded-full', hasItems ? color.replace('text-', 'bg-').replace(']', ']/20') : 'bg-[#1E293B]', hasItems ? color : 'text-[#62748E]')}>
          {count}
        </span>
      </div>
      {hasItems ? (
        <ul className="space-y-1.5 max-h-24 overflow-y-auto">
          {items.slice(0, 5).map((item) => (
            <li key={item.id} className="flex items-center justify-between text-xs">
              <div className="min-w-0">
                <p className="text-[#90A1B9] truncate">{item.name}</p>
                {item.email && <p className="text-[#62748E] truncate">{item.email}</p>}
              </div>
              {item.extra && <span className={cn('shrink-0', color)}>{item.extra}</span>}
            </li>
          ))}
          {items.length > 5 && (
            <li className="text-xs text-[#62748E] text-center pt-1">+{items.length - 5} more</li>
          )}
        </ul>
      ) : (
        <p className="text-xs text-[#62748E] italic">{emptyMessage}</p>
      )}
    </div>
  );
}

// ─── Top Performer Card ──────────────────────────────────────────────────────

function TopPerformerCard({ performer, rank }: { performer: TopPerformer; rank: number }) {
  const rankColors = ['text-[#FFD700]', 'text-[#C0C0C0]', 'text-[#CD7F32]'];
  const rankColor = rankColors[rank - 1] || 'text-[#90A1B9]';

  return (
    <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
      <div className={cn('text-lg font-bold w-6 text-center', rankColor)}>#{rank}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{performer.name}</p>
        <p className="text-xs text-[#62748E]">{performer.role} • Lvl {performer.level}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-[#22C55E]">{formatNumber(performer.xp)} XP</p>
        {performer.orgUnitName && <p className="text-xs text-[#62748E] truncate">{performer.orgUnitName}</p>}
      </div>
    </div>
  );
}

// ─── Low Activity User Card ──────────────────────────────────────────────────

function LowActivityCard({ user }: { user: LowActivityUser }) {
  return (
    <div className="flex items-center gap-3 p-2 bg-white/5 rounded-lg">
      <div className={cn('w-2 h-2 rounded-full', user.hasNoRecentXP ? 'bg-[#F59E0B]' : 'bg-[#6366F1]')} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-white truncate">{user.name}</p>
        <p className="text-[10px] text-[#62748E]">{user.role} • {user.xp} XP</p>
      </div>
      <div className="text-right">
        <p className="text-[10px] text-[#62748E]">{user.hasNoTasks ? 'No Tasks' : user.hasNoRecentXP ? 'No XP (30d)' : 'Low Activity'}</p>
        {user.lastLoginAt && <p className="text-[10px] text-[#62748E]">{timeAgo(user.lastLoginAt)}</p>}
      </div>
    </div>
  );
}

// ─── Activity Icon Helper ────────────────────────────────────────────────────

function ActivityIcon({ action }: { action: string }) {
  if (action === 'CREATE_USER') return <UserCheck className="h-3.5 w-3.5 text-[#6366F1]" />;
  if (action === 'ASSIGN_TASK') return <CheckCircle className="h-3.5 w-3.5 text-[#F59E0B]" />;
  if (action === 'AWARD_STAR') return <Star className="h-3.5 w-3.5 text-[#C27AFF]" />;
  if (action === 'DELETE') return <AlertTriangle className="h-3.5 w-3.5 text-[#EF4444]" />;
  return <Activity className="h-3.5 w-3.5 text-[#90A1B9]" />;
}

// ─── Tab Button Component ────────────────────────────────────────────────────

function TabButton({ 
  active, 
  onClick, 
  icon: Icon, 
  label, 
  badge 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ComponentType<{ className?: string }>; 
  label: string;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
        active
          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
      {badge !== undefined && badge > 0 && (
        <span className="ml-1 px-1.5 py-0.5 rounded-md bg-red-500/20 text-red-400 text-xs">
          {badge}
        </span>
      )}
    </button>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function AdminDashboard() {
  const { user, isLoading: isUserLoading } = useAuth();
  const { data, loading, error, refetch, lastUpdated, isAutoRefreshEnabled, toggleAutoRefresh } = useAdminDashboard();
  const { unreadCount } = useNotificationsStore();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'notifications'>('dashboard');

  if (user && !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return (
      <AccessDenied
        title="Admin Access Required"
        description="You've attempted to enter the Organization Controller without proper authorization."
      />
    );
  }

  const isLoading = isUserLoading || loading;

  const formatLastUpdated = () => {
    if (!lastUpdated) return '';
    return timeAgo(lastUpdated);
  };

  return (
    <>
      <DashboardHeader
        pageTitle="Galaxy Control Center"
        actions={
          <div className="flex items-center gap-2">
            {lastUpdated && (
              <span className="text-xs text-[#62748E] hidden sm:inline">
                Updated {formatLastUpdated()}
              </span>
            )}
            <button
              onClick={toggleAutoRefresh}
              className={cn(
                'inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs transition-colors',
                isAutoRefreshEnabled
                  ? 'bg-[#22C55E]/10 text-[#22C55E]'
                  : 'bg-[#1E293B] text-[#62748E]'
              )}
              title={isAutoRefreshEnabled ? 'Auto-refresh ON (45s)' : 'Auto-refresh OFF'}
            >
              <RefreshCw className={cn('h-3 w-3', isAutoRefreshEnabled && 'animate-spin')} />
              {isAutoRefreshEnabled ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={refetch}
              className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#1E293B] hover:bg-[#314158] text-[#90A1B9] hover:text-white rounded-lg transition-colors text-xs"
            >
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
        }
      />

      {/* Tab Navigation */}
      <div className="pb-2">
        <div className="flex items-center gap-2">
          <TabButton
            active={activeTab === 'dashboard'}
            onClick={() => setActiveTab('dashboard')}
            icon={LayoutDashboard}
            label="Dashboard"
          />
          <TabButton
            active={activeTab === 'notifications'}
            onClick={() => setActiveTab('notifications')}
            icon={Bell}
            label="Notifications"
            badge={unreadCount}
          />
        </div>
      </div>

      {/* Content Area */}
      {activeTab === 'notifications' ? (
        <AdminNotifications />
      ) : isLoading ? (
        <DashboardSkeleton />
      ) : error && !data ? (
        <div className="flex flex-col items-center gap-4 text-center py-12">
          <AlertCircle className="h-12 w-12 text-[#EF4444]" />
          <p className="text-[#90A1B9]">{error}</p>
          <button
            onClick={refetch}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366F1] hover:bg-[#5558E3] text-white rounded-lg transition-colors text-sm"
          >
            <RefreshCw className="h-4 w-4" /> Retry
          </button>
        </div>
      ) : data ? (
        <div className="space-y-6">

          {/* ── KPI CARDS ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <DetailedKPICard
              title="Total Users"
              value={data.totalUsers}
              subtitle={`${data.activeUsers24h} active (24h)`}
              icon={Users}
              variant="primary"
              roleBreakdown={data.roleBreakdown}
            />
            <DetailedKPICard
              title="Stars Usage"
              value={data.starsGivenThisQuarter}
              subtitle={`of ${data.totalStarsAllowed} allowed`}
              icon={Star}
              variant="purple"
            />
            <DetailedKPICard
              title="Active Users"
              value={data.activeUsers24h}
              subtitle="Logged in (24h)"
              icon={Activity}
              variant="success"
            />
            <DetailedKPICard
              title="Inactive Users"
              value={data.inactiveUsers30d}
              subtitle="No login (30d)"
              icon={PauseCircle}
              variant={data.inactiveUsers30d > 0 ? 'warning' : 'success'}
            />
          </div>

          {/* ── MAIN DASHBOARD GRID ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* Alerts Panel */}
            <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-[#EF4444]" />
                <h3 className="text-white font-semibold">System Alerts</h3>
                <span className="ml-auto text-xs text-[#62748E]">
                  {data.alerts.usersExceedingLimits.length + data.alerts.usersNearLimits.length + (data.alerts.overdueTasksCount > 0 ? 1 : 0) + (data.alerts.inactiveUsersCount > 0 ? 1 : 0)} active
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <AlertCard
                  title="Users Over Limit"
                  count={data.alerts.usersExceedingLimits.length}
                  icon={AlertTriangle}
                  color="text-[#EF4444]"
                  items={data.alerts.usersExceedingLimits.map(u => ({
                    id: u.id,
                    name: u.name,
                    email: u.email,
                    extra: `${u.used}/${u.limit}`,
                  }))}
                  emptyMessage="No users exceeding star limits"
                />
                <AlertCard
                  title="Near Limit (80%+)"
                  count={data.alerts.usersNearLimits.length}
                  icon={Clock}
                  color="text-[#F59E0B]"
                  items={data.alerts.usersNearLimits.map(u => ({
                    id: u.id,
                    name: u.name,
                    email: u.email,
                    extra: `${u.percentage.toFixed(0)}%`,
                  }))}
                  emptyMessage="No users near star limits"
                />
                <AlertCard
                  title="Overdue Tasks"
                  count={data.alerts.overdueTasksCount}
                  icon={AlertCircle}
                  color="text-[#EF4444]"
                  items={data.alerts.overdueTasks.slice(0, 5).map((t: OverdueTask) => ({
                    id: t.id,
                    name: t.title,
                    extra: `${t.daysOverdue}d overdue`,
                  }))}
                  emptyMessage="No overdue tasks"
                />
                <AlertCard
                  title="Inactive Users"
                  count={data.alerts.inactiveUsersCount}
                  icon={PauseCircle}
                  color="text-[#62748E]"
                  items={[]}
                  emptyMessage={data.alerts.inactiveUsersCount > 0 ? `${data.alerts.inactiveUsersCount} users inactive` : "All users active"}
                />
              </div>
            </div>

            {/* Star Limit Status */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Star className="h-5 w-5 text-[#C27AFF]" />
                <h3 className="text-white font-semibold">Star Limits</h3>
                {data.quarterInfo && (
                  <span className="ml-auto text-xs text-[#62748E]">Q{Math.floor(new Date(data.quarterInfo.startDate).getMonth() / 3) + 1}</span>
                )}
              </div>
              <div className="space-y-4">
                {data.starLimits.length > 0 ? (
                  data.starLimits.map((limit: StarLimitStatus) => (
                    <StarLimitBar
                      key={limit.role}
                      role={limit.role}
                      used={limit.used}
                      total={limit.total}
                      percentage={limit.percentage}
                      isNearLimit={limit.isNearLimit}
                      isOverLimit={limit.isOverLimit}
                    />
                  ))
                ) : (
                  <p className="text-xs text-[#62748E]">No star limits configured</p>
                )}
              </div>
              {/* Per-user breakdown for roles with warnings */}
              {data.starLimits.some((l: StarLimitStatus) => l.userUsage.some(u => u.isOverLimit || u.isNearLimit)) && (
                <div className="mt-4 pt-3 border-t border-white/10">
                  <p className="text-xs text-[#62748E] mb-2">Users with warnings:</p>
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {data.starLimits.flatMap((l: StarLimitStatus) => 
                      l.userUsage.filter(u => u.isOverLimit || u.isNearLimit).map(u => (
                        <div key={u.id} className="flex items-center justify-between text-xs">
                          <span className="text-[#90A1B9] truncate">{u.name}</span>
                          <span className={u.isOverLimit ? 'text-[#EF4444]' : 'text-[#F59E0B]'}>
                            {u.used}/{u.limit}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── SECONDARY GRID ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Organization Snapshot */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="h-5 w-5 text-[#F59E0B]" />
                <h3 className="text-white font-semibold">Organization</h3>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Teams', value: data.orgStats.teams, icon: Building2 },
                  { label: 'Heads', value: data.orgStats.heads, icon: Shield },
                  { label: 'Leads', value: data.orgStats.leads, icon: UserCog },
                  { label: 'Employees', value: data.orgStats.employees, icon: Users },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="flex items-center gap-2 p-2 bg-white/5 rounded-lg">
                    <Icon className="h-4 w-4 text-[#90A1B9]" />
                    <div>
                      <p className="text-sm font-semibold text-white">{value}</p>
                      <p className="text-[10px] text-[#62748E]">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Performers */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <Crown className="h-5 w-5 text-[#FFD700]" />
                <h3 className="text-white font-semibold">Top Performers</h3>
                <TrendingUp className="h-4 w-4 text-[#22C55E] ml-auto" />
              </div>
              <div className="space-y-2">
                {data.topPerformers.length > 0 ? (
                  data.topPerformers.map((performer: TopPerformer) => (
                    <TopPerformerCard key={performer.id} performer={performer} rank={performer.rank} />
                  ))
                ) : (
                  <p className="text-xs text-[#62748E] italic">No performance data available</p>
                )}
              </div>
            </div>

            {/* Low Activity Users */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-4">
                <TrendingDown className="h-5 w-5 text-[#F59E0B]" />
                <h3 className="text-white font-semibold">Low Activity</h3>
                <span className="ml-auto text-xs text-[#62748E]">{data.lowActivityUsers.length} users</span>
              </div>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {data.lowActivityUsers.length > 0 ? (
                  data.lowActivityUsers.map((user: LowActivityUser) => (
                    <LowActivityCard key={user.id} user={user} />
                  ))
                ) : (
                  <p className="text-xs text-[#62748E] italic">No low activity users</p>
                )}
              </div>
            </div>
          </div>

          {/* ── RECENT ACTIVITY ── */}
          {data.recentActivity.length > 0 && (
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Activity className="h-5 w-5 text-[#6366F1]" />
                <h3 className="text-white font-semibold">Recent Activity</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {data.recentActivity.slice(0, 6).map((log) => (
                  <div key={log.id} className="flex items-start gap-2 p-2 bg-white/5 rounded-lg">
                    <div className="mt-0.5 shrink-0"><ActivityIcon action={log.action} /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white truncate">{log.message}</p>
                      {log.userEmail && (
                        <p className="text-[10px] text-[#62748E] truncate">{log.userEmail}</p>
                      )}
                    </div>
                    <span className="text-[10px] text-[#62748E] shrink-0">{timeAgo(log.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      ) : (
        <DashboardSkeleton />
      )}
    </>
  );
}

export default AdminDashboard;
