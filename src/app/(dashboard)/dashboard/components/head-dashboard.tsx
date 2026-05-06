'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth.store';
import { useHeadDashboard } from '@/hooks/useHeadDashboard';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { TopExplorers } from '@/components/dashboard/top-explorers';
import { AccessDenied } from '@/components/auth/access-denied';
import { HeadDashboardSkeleton } from '@/components/dashboard/head/head-dashboard-skeleton';
import { AsyncBoundary } from '@/components/ui/async-boundary';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Star, Users, Shield, Clock, TrendingUp, TrendingDown,
  Zap, Building2, Sparkles, CheckSquare,
  Award, UserPlus,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import type { HeadDashboardData } from '@/hooks/useHeadDashboard';
import type { LeaderboardEntry } from '@/lib/types';

export function HeadDashboard() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useHeadDashboard();

  if (user && !['HEAD', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return (
      <AccessDenied
        title="Unauthorized Access"
        description="You do not have the clearance levels required to access Company Oversight."
      />
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader pageTitle="Company Oversight" />
      <AsyncBoundary
        loading={loading}
        error={error}
        data={data}
        onRetry={refetch}
        skeleton={<HeadDashboardSkeleton />}
      >
        {(safeData) => <HeadDashboardContent data={safeData} currentUserId={user?.id} />}
      </AsyncBoundary>
    </div>
  );
}

// ─── KPI Cards ────────────────────────────────────────────────────────────────

function KpiCard({
  title, value, sub, icon: Icon, iconColor, trend, cta, loading,
}: {
  title: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  trend?: { value: number; label: string } | null;
  cta?: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="bg-[#0B1120]/60 border border-[#314158]/60 backdrop-blur-sm rounded-xl p-5 flex flex-col gap-3 transition-all duration-300 hover:border-[#6366F1]/40 hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]">
      <div className="flex items-start justify-between">
        <p className="text-xs text-[#62748E] uppercase tracking-wider font-rajdhani">{title}</p>
        <div className={cn('p-2 rounded-lg bg-white/5', iconColor)}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div>
        {loading ? (
          <Skeleton className="h-8 w-20 bg-[#1E293B]" />
        ) : (
          <p className="text-3xl font-bold text-white font-orbitron">{value}</p>
        )}
        {!loading && sub && <span className="text-xs text-[#90A1B9]">{sub}</span>}
      </div>
      {trend !== undefined && trend !== null && (
        <div className="flex items-center gap-1">
          {trend.value >= 0
            ? <TrendingUp className="h-3 w-3 text-emerald-400" />
            : <TrendingDown className="h-3 w-3 text-red-400" />}
          <span className={cn('text-xs font-medium', trend.value >= 0 ? 'text-emerald-400' : 'text-red-400')}>
            {trend.value >= 0 ? '+' : ''}{trend.value}%
          </span>
          <span className="text-xs text-[#62748E]">{trend.label}</span>
        </div>
      )}
      {cta}
    </div>
  );
}

// ─── Quick Action Card ────────────────────────────────────────────────────────

function ActionCard({
  icon: Icon, title, sub, onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  sub: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(139,92,246,0.2)] transition-all duration-300 cursor-pointer p-6 flex flex-col items-center justify-center text-center w-full gap-2"
    >
      <div className="p-2 rounded-lg bg-[#6366F1]/10">
        <Icon className="h-5 w-5 text-[#7C86FF]" />
      </div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="text-xs text-white/50">{sub}</p>
    </button>
  );
}

// ─── Activity Icon Map ────────────────────────────────────────────────────────

const activityMeta: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  star_given:     { icon: Star,        color: 'text-[#7C86FF]', bg: 'bg-[#7C86FF]/10' },
  star_received:  { icon: Star,        color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' },
  task_completed: { icon: CheckSquare, color: 'text-[#10B981]', bg: 'bg-[#10B981]/10' },
  level_up:       { icon: TrendingUp,  color: 'text-[#C27AFF]', bg: 'bg-[#C27AFF]/10' },
  user_joined:    { icon: UserPlus,    color: 'text-[#06B6D4]', bg: 'bg-[#06B6D4]/10' },
  achievement:    { icon: Award,       color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10' },
};

// ─── Main Content ─────────────────────────────────────────────────────────────

function HeadDashboardContent({ data, currentUserId }: { data: HeadDashboardData; currentUserId?: string }) {
  const router = useRouter();
  const summary = data.dashboardSummary;

  // Compute month-over-month % change
  const starsChange = summary && summary.starsGivenLastMonth > 0
    ? Math.round(((summary.starsGivenThisMonth - summary.starsGivenLastMonth) / summary.starsGivenLastMonth) * 100)
    : null;
  const membersChange = summary && summary.activeMembersLastMonth > 0
    ? Math.round(((summary.activeMembers - summary.activeMembersLastMonth) / summary.activeMembersLastMonth) * 100)
    : null;
  const quotaPct = summary && summary.starsTotal > 0
    ? Math.round((summary.starsRemaining / summary.starsTotal) * 100)
    : 0;

  // Stars by category (from star distribution)
  const totalStars = data.starDistribution.reduce((s, d) => s + d.count, 0);
  const starCategories = data.starDistribution.map((d) => ({
    name: d.type.charAt(0).toUpperCase() + d.type.slice(1) + ' Stars',
    count: d.count,
    percentage: totalStars > 0 ? Math.round((d.count / totalStars) * 100) : d.percentage,
    color: d.type === 'platinum' ? '#C27AFF' : d.type === 'gold' ? '#F59E0B' : '#90A1B9',
    barClass: d.type === 'platinum' ? 'bg-[#C27AFF]' : d.type === 'gold' ? 'bg-[#F59E0B]' : 'bg-[#90A1B9]',
  }));

  // Leaderboard entries
  const leaderboard: LeaderboardEntry[] = data.topPerformers.map((p, i) => ({
    rank: i + 1,
    user: {
      id: p.id, name: p.name || 'Unknown', email: p.email || '',
      role: 'EMPLOYEE', tenantId: '', isActive: true, isFirstLogin: false,
      avatar_url: p.avatar_url, grade: 'Nebula', level: p.level || 1,
      total_stars: p.stars_received || 0,
    },
    xp: p.xp ?? p.progress?.totalXP ?? 0,
    level: p.level || 1,
    tasks_completed: p.tasks_completed || 0,
  }));

  return (
    <div className="space-y-6">

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Stars Given This Month"
          loading={!summary}
          value={summary?.starsGivenThisMonth}
          sub={summary ? <span className="text-green-400">{starsChange !== null ? `${starsChange >= 0 ? '+' : ''}${starsChange}% vs last month` : 'No prior data'}</span> : undefined}
          icon={Star}
          iconColor="text-[#F59E0B]"
          trend={null}
        />
        <KpiCard
          title="Active Team Members"
          loading={!summary}
          value={summary?.activeMembers}
          sub={summary ? <span className={membersChange !== null && membersChange >= 0 ? 'text-green-400' : 'text-red-400'}>{membersChange !== null ? `${membersChange >= 0 ? '+' : ''}${membersChange}% vs last month` : 'No prior data'}</span> : undefined}
          icon={Users}
          iconColor="text-[#6366F1]"
          trend={null}
        />
        <KpiCard
          title="Stars Remaining (Quota)"
          loading={!summary}
          value={summary ? `${summary.starsRemaining} / ${summary.starsTotal}` : undefined}
          icon={Shield}
          iconColor="text-[#22C55E]"
          sub={summary ? `${quotaPct}% remaining` : undefined}
          cta={
            summary ? (
              <div className="space-y-1">
                <Progress value={quotaPct} className="h-1.5 bg-[#1E293B]" />
              </div>
            ) : null
          }
        />
        <KpiCard
          title="Pending Approvals"
          loading={!summary}
          value={summary?.pendingApprovalsCount}
          sub={summary ? (summary.pendingApprovalsCount === 0 ? 'All clear ✓' : `${summary.pendingApprovalsCount} awaiting review`) : undefined}
          icon={Clock}
          iconColor={summary && summary.pendingApprovalsCount > 0 ? 'text-[#F59E0B]' : 'text-[#90A1B9]'}
          cta={
            summary && summary.pendingApprovalsCount > 0 ? (
              <button
                onClick={() => router.push('/quest-log')}
                className="px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-white/70 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:text-white transition-all duration-300 text-sm"
              >
                Review →
              </button>
            ) : null
          }
        />
      </div>

      {/* ── Quick Actions ── */}
      <div className="bg-[#0B1120]/60 border border-[#314158]/60 backdrop-blur-sm rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-white font-orbitron">Quick Actions</h3>
          <Zap className="h-4 w-4 text-[#7C86FF]" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <ActionCard icon={Building2} title="View Organization" sub="Browse team structure"      onClick={() => router.push('/organization')} />
          <ActionCard icon={Shield}    title="View Limits"       sub="Check star quotas and usage" onClick={() => router.push('/command-center')} />
        </div>
      </div>

      {/* ── Activity + Stars by Category ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent Activity */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/60 backdrop-blur-sm rounded-xl">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-orbitron flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#6366F1]" />
              Recent Activity
            </CardTitle>
            <button
              onClick={() => router.push('/notifications')}
              className="text-sm font-medium text-white/60 hover:text-white flex items-center gap-1 transition-all duration-300 group"
            >
              View all
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </button>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-72 px-5 pb-4">
              {data.recentActivity.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-56 text-center gap-2">
                  <Sparkles className="h-8 w-8 text-[#314158]" />
                  <p className="text-sm text-[#62748E]">No activity yet — start assigning stars 🚀</p>

                </div>
              ) : (
                <div className="space-y-1">
                  {data.recentActivity.map((item) => {
                    const meta = activityMeta[item.type] ?? activityMeta.achievement;
                    const Icon = meta.icon;
                    return (
                      <div key={item.id} className="flex items-center gap-3 py-2 px-2 rounded-lg hover:bg-[#1E293B]/40 transition-colors">
                        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', meta.bg)}>
                          <Icon className={cn('h-4 w-4', meta.color)} />
                        </div>
                        <span className="flex-1 text-sm text-[#90A1B9] leading-snug">{item.message}</span>
                        <span className="text-xs text-white/30 shrink-0">
                          {formatDistanceToNow(new Date(item.time), { addSuffix: true })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Stars by Category */}
        <Card className="bg-[#0B1120]/60 border-[#314158]/60 backdrop-blur-sm rounded-xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-orbitron flex items-center gap-2">
              <Award className="h-4 w-4 text-[#F59E0B]" />
              Stars by Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            {starCategories.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center gap-2">
                <Award className="h-8 w-8 text-[#314158]" />
                <p className="text-sm text-[#62748E]">No star data yet — start by adding users or assigning stars 🚀</p>
              </div>
            ) : (
              <div className="space-y-5">
                {starCategories.map((cat) => (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#90A1B9] font-space-grotesk">{cat.name}</span>
                      <span className="font-semibold font-orbitron" style={{ color: cat.color }}>
                        {cat.count} stars ({cat.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#1E293B] rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-500', cat.barClass)}
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Top Explorers ── */}
      <TopExplorers entries={leaderboard} currentUserId={currentUserId} isLoading={false} />
    </div>
  );
}
