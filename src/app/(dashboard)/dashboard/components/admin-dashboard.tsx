'use client';

import Link from 'next/link';
import { useAuth } from '@/stores/auth.store';
import { useAdminDashboard } from '@/hooks/useAdminDashboard';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { AccessDenied } from '@/components/auth/access-denied';
import { cn } from '@/lib/utils';
import {
  Users, Star, CheckCircle,
  RefreshCw, Building2, Crown,
  UserCheck, UserCog, Activity,
  TrendingUp, TrendingDown,
  Shield,
  Globe,
} from 'lucide-react';
import type { AdminDashboardPayload, TopPerformer, LowActivityUser } from '@/services/dashboard.service';
import { AsyncBoundary } from '@/components/ui/async-boundary';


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

// ─── Shared Card Style ──────────────────────────────────────────────────────
const CARD_STYLE = 'bg-[#0B1120]/60 border border-[#314158]/60 backdrop-blur-sm rounded-xl transition-all duration-500 hover:border-[#6366F1]/40 hover:shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_100px_rgba(99,102,241,0.2)]';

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
  if (action === 'DELETE') return <Shield className="h-3.5 w-3.5 text-[#EF4444]" />;
  return <Activity className="h-3.5 w-3.5 text-[#90A1B9]" />;
}

// ─── Quick Actions ───────────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  {
    href: '/org',
    icon: Globe,
    label: 'View Organizations',
    description: 'Browse org units and teams',
    iconColor: 'text-[#6366F1]',
    iconBg: 'bg-[#6366F1]/10',
  },
  {
    href: '/users',
    icon: Users,
    label: 'Manage Users',
    description: 'Invite, edit, or deactivate users',
    iconColor: 'text-[#22C55E]',
    iconBg: 'bg-[#22C55E]/10',
  },
  {
    href: '/command-center',
    icon: Star,
    label: 'Manage Stars / Limits',
    description: 'Configure star budgets per role',
    iconColor: 'text-[#C27AFF]',
    iconBg: 'bg-[#C27AFF]/10',
  },
];

function QuickActions() {
  return (
    <div>
      <h2 className="text-sm font-semibold text-[#90A1B9] uppercase tracking-wider mb-3">Quick Actions</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {QUICK_ACTIONS.map(({ href, icon: Icon, label, description, iconColor, iconBg }) => (
          <Link
            key={href}
            href={href}
            className={cn(CARD_STYLE, 'p-4 flex flex-col gap-3 cursor-pointer')}
          >
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', iconBg)}>
              <Icon className={cn('h-4 w-4', iconColor)} />
            </div>
            <div>
              <p className="text-sm font-medium text-white leading-tight">{label}</p>
              <p className="text-[11px] text-[#62748E] mt-0.5 leading-snug">{description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function AdminDashboard() {
  const { user, isLoading: isUserLoading } = useAuth();
  const { data, loading, error, refetch, isAutoRefreshEnabled, toggleAutoRefresh } = useAdminDashboard();

  if (user && !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return (
      <AccessDenied
        title="Admin Access Required"
        description="You've attempted to enter the Organization Controller without proper authorization."
      />
    );
  }

  const isLoading = isUserLoading || loading;

  return (
    <>
      <DashboardHeader
        pageTitle="Galaxy Control Center"
        actions={
          <div className="flex items-center gap-2">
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

      <AsyncBoundary loading={isLoading} error={error} data={data} onRetry={refetch}>
        {(safeData) => <AdminDashboardContent data={safeData} />}
      </AsyncBoundary>
    </>
  );
}

// ─── Dashboard Content ───────────────────────────────────────────────────────

function AdminDashboardContent({ data }: { data: AdminDashboardPayload }) {
  return (
    <div className="space-y-6">

      {/* ── QUICK ACTIONS ── */}
      <QuickActions />

      {/* ── MAIN GRID ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Organization Snapshot */}
        <div className={cn(CARD_STYLE, 'p-4')}>
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5 text-[#F59E0B]" />
            <h3 className="text-white font-semibold">Organization</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Total Users', value: data.totalUsers, icon: Users },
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
        <div className={cn(CARD_STYLE, 'p-4')}>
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
        <div className={cn(CARD_STYLE, 'p-4')}>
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
        <div className={cn(CARD_STYLE, 'p-4')}>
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
  );
}

export default AdminDashboard;
