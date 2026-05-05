'use client';

import { useAuth } from '@/stores/auth.store';
import { useLeadAnalytics, usePendingApprovals, useTeamTasks } from '@/hooks/useLeadDashboard';
import { useTeamLeaderboard } from '@/hooks/useTeamLeaderboard';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { PendingApprovals } from '@/components/dashboard/pending-approvals';
import { TeamTasks } from '@/components/dashboard/team-tasks';
import { TeamLeaderboard } from '@/components/dashboard/team-leaderboard';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { QuickLaunchModal } from '@/components/modals/QuickLaunchModal';
import { useModalStore } from '@/stores/modal-store';
import { ActivitySquare, CheckCircle2, Users, Zap, Star } from 'lucide-react';
import { AccessDenied } from '@/components/auth/access-denied';

export function LeadDashboard() {
  const { user, isLoading: isUserLoading } = useAuth();
  const { analytics, isLoading: isAnalyticsLoading, error } = useLeadAnalytics();

  // 🛡️ ENFORCE SECURITY
  const allowedRoles: string[] = ['LEAD', 'HEAD', 'ADMIN', 'SUPER_ADMIN'];
  if (user && !allowedRoles.includes(user.role)) {
    return <AccessDenied
      title="Restricted Access"
      description="Mission Control access is reserved for Mission Leads and Galaxy Controllers."
    />;
  }
  const { pendingTasks, isLoading: isPendingLoading, approveTask, rejectTask } = usePendingApprovals();
  const { activeTasks, completedTasks, isLoading: isTasksLoading } = useTeamTasks();
  const { data: leaderboard, loading: isLeaderboardLoading, error: leaderboardError } = useTeamLeaderboard();
  const { openQuickLaunch } = useModalStore();

  // Transform leaderboard data for team leaderboard
  const teamMembers = leaderboard.map(entry => ({
    user: entry.user,
    xp: entry.xp,
    tasksCompleted: entry.tasksCompleted,
    stars: entry.stars,
  }));

  if (error) {
    console.error('Dashboard error:', error);
  }

  const safeAnalytics = analytics ?? {
    activeTasks: 0,
    pendingApprovals: 0,
    teamXp: 0,
    avgStars: 0,
    completedTasks: 0,
    teamMembers: 0,
  };

  return (
    <div className="space-y-6">
      <DashboardHeader pageTitle="Mission Control" />

      {/* Main Content */}
      <div className="space-y-6">
        {/* Top Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Tasks"
            value={safeAnalytics.activeTasks}
            icon={ActivitySquare}
            trend={{ value: 12, label: 'vs last week' }}
            variant="primary"
            isLoading={isAnalyticsLoading}
          />
          <StatCard
            title="Pending Approvals"
            value={safeAnalytics.pendingApprovals}
            icon={CheckCircle2}
            variant="accent"
            isLoading={isAnalyticsLoading}
          />
          <StatCard
            title="Team XP"
            value={safeAnalytics.teamXp.toLocaleString()}
            icon={Zap}
            trend={{ value: 8, label: 'vs last week' }}
            variant="gold"
            isLoading={isAnalyticsLoading}
          />
          <StatCard
            title="Avg Stars"
            value={safeAnalytics.avgStars}
            icon={Star}
            variant="pink"
            isLoading={isAnalyticsLoading}
          />
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Pending Approvals (Takes 2 cols on xl) */}
          <div className="xl:col-span-2 space-y-6">
            <PendingApprovals
              pendingTasks={pendingTasks}
              isLoading={isPendingLoading}
              onApprove={async (taskId: string) => {
                const result = await approveTask(taskId);
                // After successful approval, open Quick Launch modal with task context
                if (result.success && result.task) {
                  openQuickLaunch({
                    taskId: result.task.id,
                    taskTitle: result.task.title,
                    preSelectedUserId: result.task.assignedToId,
                  });
                }
                return result;
              }}
              onReject={rejectTask}
            />

            <TeamTasks
              activeTasks={activeTasks}
              completedTasks={completedTasks}
              isLoading={isTasksLoading}
            />
          </div>

          {/* Right Column - Leaderboard & Quick Actions */}
          <div className="space-y-6">
            <QuickActions
              onQuickLaunch={openQuickLaunch}
              pendingApprovalsCount={pendingTasks.length}
            />

            <TeamLeaderboard
              members={teamMembers}
              isLoading={isLeaderboardLoading}
            />

            {/* Team Members Count Card */}
            <div className="bg-[#0B1120]/60 border border-[#314158]/60 backdrop-blur-sm rounded-xl p-6 transition-all duration-500 hover:border-[#6366F1]/40 hover:shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_100px_rgba(99,102,241,0.2)]">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-[#6366F1]/10 border border-[#6366F1]/20">
                  <Users className="h-6 w-6 text-[#7C86FF]" />
                </div>
                <div>
                  <p className="text-sm text-[#90A1B9]">Team Members</p>
                  <p className="text-2xl font-bold text-white font-orbitron">
                    {isAnalyticsLoading ? '-' : safeAnalytics.teamMembers}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Launch Modal */}
      <QuickLaunchModal />
    </div>
  );
}
