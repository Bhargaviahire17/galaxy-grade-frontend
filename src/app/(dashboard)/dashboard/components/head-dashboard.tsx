'use client';

import { useAuth } from '@/stores/auth.store';
import { useHeadDashboard } from '@/hooks/useHeadDashboard';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { StarsByCategory } from '@/components/dashboard/stars-by-category';
import { TopExplorers } from '@/components/dashboard/top-explorers';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Users, Target, BarChart3, AlertCircle, RefreshCw } from 'lucide-react';
import type { LeaderboardEntry, ActivityLog } from '@/lib/types';
import { AccessDenied } from '@/components/auth/access-denied';
import { HeadDashboardSkeleton } from '@/components/dashboard/head/head-dashboard-skeleton';

export function HeadDashboard() {
  const { user, isLoading: isUserLoading } = useAuth();
  const { data, loading, error, refetch } = useHeadDashboard();

  // 🛡️ ENFORCE SECURITY: Block access if not HEAD or ADMIN (Head can see HeadDashboard, Admin can see anything)
  const allowedRoles: string[] = ['HEAD', 'ADMIN', 'SUPER_ADMIN'];
  if (user && !allowedRoles.includes(user.role)) {
    return <AccessDenied 
      title="Unauthorized Access" 
      description="You do not have the clearance levels required to access Company Oversight." 
    />;
  }

  // Calculate company-wide metrics from team performance data
  const teams = data?.teamPerformance || [];
  const totalEmployees = teams.reduce((sum, team) => sum + (team.members_count || 0), 0);
  const totalXP = teams.reduce((sum, team) => sum + (team.total_xp || 0), 0);
  const completedTasks = teams.reduce((sum, team) => sum + (team.tasks_completed || 0), 0);

  // Map performance trends to activity logs (defensive check for array)
  const performanceTrends = Array.isArray(data?.performanceTrends) ? data.performanceTrends : [];
  const activities: ActivityLog[] = performanceTrends.map((trend, index) => ({
    id: `trend-${index}`,
    user_id: 'system',
    type: 'achievement',
    action: 'Company Performance Update',
    description: `XP earned: ${trend.xp}, Tasks completed: ${trend.tasks}`,
    xp_change: trend.xp,
    created_at: trend.date,
  }));

  // Map star distribution to categories (defensive check for array)
  const starDistribution = Array.isArray(data?.starDistribution) ? data.starDistribution : [];
  const starCategories = starDistribution.map(dist => ({
    name: dist.type.charAt(0).toUpperCase() + dist.type.slice(1) + ' Stars',
    stars: dist.count,
    maxStars: Math.max(dist.count * 2, 100),
    color: dist.type === 'platinum' ? '#C27AFF' : dist.type === 'gold' ? '#F59E0B' : '#90A1B9',
  }));

  // Map top performers to leaderboard entries (defensive check for array)
  const topPerformers = Array.isArray(data?.topPerformers) ? data.topPerformers : [];
  const leaderboard: LeaderboardEntry[] = topPerformers.map((performer, index) => {
    // Normalize XP with safe access - backend may return xp or progress.totalXP
    const xp = performer.xp ?? performer.progress?.totalXP ?? 0;
    return {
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
      xp,
      level: performer.level || 1,
      tasks_completed: performer.tasks_completed || 0,
    };
  });

  // Build dashboard stats from real data (with defensive checks)
  const levelDistribution = Array.isArray(data?.levelDistribution) ? data.levelDistribution : [];
  const dashboardStats = {
    totalXp: totalXP,
    xpChange: performanceTrends.length > 1
      ? performanceTrends[performanceTrends.length - 1].xp - performanceTrends[0].xp
      : 0,
    starsLaunched: starDistribution.reduce((sum, dist) => sum + dist.count, 0),
    starProgress: levelDistribution.length,
    activeMissions: completedTasks,
    nearingDeadline: 0,
    teamMembers: totalEmployees,
    leveledUp: levelDistribution.reduce((sum, level) => sum + level.count, 0),
  };

  if (loading) {
    return <HeadDashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Failed to Load Dashboard</h3>
          <p className="text-sm text-[#90A1B9] mb-4">{error}</p>
          <Button onClick={refetch} variant="outline" className="border-[#6366F1]/30 text-[#6366F1] hover:bg-[#6366F1]/10">
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader pageTitle="Company Oversight" />

      <div className="space-y-6">
        {/* Company Performance Stats */}
        <StatsCards 
          stats={dashboardStats} 
          isLoading={false} 
          />

        {/* Company Overview Cards */}
        {teams.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <HeadMetricCard 
              icon={Users} 
              label="Total Employees" 
              value={totalEmployees} 
              trend="+12%"
              color="text-[#6366F1]"
              />
            <HeadMetricCard 
              icon={TrendingUp} 
              label="Total XP Generated" 
              value={totalXP.toLocaleString()} 
              trend="+8%"
              color="text-[#22C55E]"
              />
            <HeadMetricCard 
              icon={Target} 
              label="Tasks Completed" 
              value={completedTasks} 
              trend="+15%"
              color="text-[#F59E0B]"
              />
            <HeadMetricCard 
              icon={BarChart3} 
              label="Active Teams" 
              value={teams.length} 
              trend="Stable"
              color="text-[#C27AFF]"
              />
          </div>
        )}

        {/* Middle Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentActivity 
            activities={activities} 
            isLoading={false} 
            />
          <StarsByCategory 
            categories={starCategories.length > 0 ? starCategories.map(cat => ({
              name: cat.name,
              stars: cat.stars,
              maxStars: cat.maxStars,
              color: cat.color
            })) : null} 
            isLoading={false} 
            />
        </div>

        {/* Top Explorers */}
        <TopExplorers 
          entries={leaderboard} 
          currentUserId={user?.id}
          isLoading={false}
          />
      </div>
    </div>
  );
}

function HeadMetricCard({ 
  icon: Icon, 
  label, 
  value, 
  trend,
  color 
}: { 
  icon: React.ComponentType<{ className?: string }>; 
  label: string; 
  value: string | number; 
  trend: string;
  color: string;
}) {
  return (
    <div className="bg-[#0B1120]/60 border border-[#314158]/50 rounded-xl p-4">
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

