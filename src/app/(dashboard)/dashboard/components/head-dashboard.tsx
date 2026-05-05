'use client';

import { useAuth } from '@/stores/auth.store';
import { useHeadDashboard } from '@/hooks/useHeadDashboard';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { StarsByCategory } from '@/components/dashboard/stars-by-category';
import { TopExplorers } from '@/components/dashboard/top-explorers';
import { TrendingUp, Users, Target, BarChart3 } from 'lucide-react';
import type { LeaderboardEntry, ActivityLog } from '@/lib/types';
import { AccessDenied } from '@/components/auth/access-denied';
import { HeadDashboardSkeleton } from '@/components/dashboard/head/head-dashboard-skeleton';
import { AsyncBoundary } from '@/components/ui/async-boundary';
import type { HeadDashboardData } from '@/hooks/useHeadDashboard';

export function HeadDashboard() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useHeadDashboard();

  const allowedRoles: string[] = ['HEAD', 'ADMIN', 'SUPER_ADMIN'];
  if (user && !allowedRoles.includes(user.role)) {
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

// ─── Content Component (data is guaranteed non-null here) ─────────────────────

function HeadDashboardContent({
  data,
  currentUserId,
}: {
  data: HeadDashboardData;
  currentUserId?: string;
}) {
  const teams = data.teamPerformance;
  const totalEmployees = teams.reduce((sum, t) => sum + t.members_count, 0);
  const totalXP = teams.reduce((sum, t) => sum + t.total_xp, 0);
  const completedTasks = teams.reduce((sum, t) => sum + t.tasks_completed, 0);

  const activities: ActivityLog[] = data.performanceTrends.map((trend, index) => ({
    id: `trend-${index}`,
    user_id: 'system',
    type: 'achievement',
    action: 'Company Performance Update',
    description: `XP earned: ${trend.xp}, Tasks completed: ${trend.tasks}`,
    xp_change: trend.xp,
    created_at: trend.date,
  }));

  const starCategories = data.starDistribution.map((dist) => ({
    name: dist.type.charAt(0).toUpperCase() + dist.type.slice(1) + ' Stars',
    stars: dist.count,
    maxStars: Math.max(dist.count * 2, 100),
    color: dist.type === 'platinum' ? '#C27AFF' : dist.type === 'gold' ? '#F59E0B' : '#90A1B9',
  }));

  const leaderboard: LeaderboardEntry[] = data.topPerformers.map((performer, index) => ({
    rank: index + 1,
    user: {
      id: performer.id,
      name: performer.name || 'Unknown User',
      email: performer.email || '',
      role: 'EMPLOYEE',
      tenantId: '',
      isActive: true,
      isFirstLogin: false,
      avatar_url: performer.avatar_url,
      grade: 'Nebula',
      level: performer.level || 1,
      total_stars: performer.stars_received || 0,
    },
    xp: performer.xp ?? performer.progress?.totalXP ?? 0,
    level: performer.level || 1,
    tasks_completed: performer.tasks_completed || 0,
  }));

  const dashboardStats = {
    totalXp: totalXP,
    xpChange:
      data.performanceTrends.length > 1
        ? data.performanceTrends[data.performanceTrends.length - 1].xp - data.performanceTrends[0].xp
        : 0,
    starsLaunched: data.starDistribution.reduce((sum, d) => sum + d.count, 0),
    starProgress: data.levelDistribution.length,
    activeMissions: completedTasks,
    nearingDeadline: 0,
    teamMembers: totalEmployees,
    leveledUp: data.levelDistribution.reduce((sum, l) => sum + l.count, 0),
  };

  return (
    <div className="space-y-6">
      <StatsCards stats={dashboardStats} isLoading={false} />

      {teams.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <HeadMetricCard icon={Users}      label="Total Employees"    value={totalEmployees}           trend="+12%"   color="text-[#6366F1]" />
          <HeadMetricCard icon={TrendingUp} label="Total XP Generated" value={totalXP.toLocaleString()} trend="+8%"    color="text-[#22C55E]" />
          <HeadMetricCard icon={Target}     label="Tasks Completed"    value={completedTasks}           trend="+15%"   color="text-[#F59E0B]" />
          <HeadMetricCard icon={BarChart3}  label="Active Teams"       value={teams.length}             trend="Stable" color="text-[#C27AFF]" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity activities={activities} isLoading={false} />
        <StarsByCategory
          categories={
            starCategories.length > 0
              ? starCategories.map((cat) => ({
                  name: cat.name,
                  stars: cat.stars,
                  maxStars: cat.maxStars,
                  color: cat.color,
                }))
              : null
          }
          isLoading={false}
        />
      </div>

      <TopExplorers entries={leaderboard} currentUserId={currentUserId} isLoading={false} />
    </div>
  );
}

// ─── Metric Card ──────────────────────────────────────────────────────────────

function HeadMetricCard({
  icon: Icon,
  label,
  value,
  trend,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  trend: string;
  color: string;
}) {
  return (
    <div className="bg-[#0B1120]/60 border border-[#314158]/60 backdrop-blur-sm rounded-xl p-4 transition-all duration-500 hover:border-[#6366F1]/40 hover:shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_100px_rgba(99,102,241,0.2)]">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={`${color} bg-[#1E293B]/50 p-2 rounded-lg`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-[#90A1B9]">{label}</p>
          </div>
        </div>
        <span className="text-xs text-[#22C55E]">{trend}</span>
      </div>
    </div>
  );
}
