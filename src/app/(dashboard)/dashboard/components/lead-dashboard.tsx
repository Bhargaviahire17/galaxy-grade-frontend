'use client';

import useSWR from 'swr';
import { mutate } from 'swr';
import { useAuth } from '@/stores/auth.store';
import { useLeadDashboard, usePendingApprovals, LEAD_DASHBOARD_KEY, PENDING_APPROVALS_KEY, TEAM_TASKS_KEY } from '@/hooks/useLeadDashboard';
import { useSocketNotifications } from '@/hooks/use-socket-notifications';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { StatCard } from '@/components/dashboard/stat-card';
import { PendingApprovals } from '@/components/dashboard/pending-approvals';
import { TeamLeaderboard } from '@/components/dashboard/team-leaderboard';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { MyTasksCard } from '@/components/dashboard/my-tasks-card';
import { AccessDenied } from '@/components/auth/access-denied';
import { StarCapacityCard } from '@/components/dashboard/star-capacity-card';
import { Users, Zap, Inbox, ClipboardList } from 'lucide-react';
import { tasksApi } from '@/lib/api/tasks';
import type { Task } from '@/lib/types';
import { useMemo } from 'react';

const REALTIME_EVENTS = new Set([
  'TASK_ASSIGNED', 'TASK_APPROVED', 'TASK_REJECTED', 'TASK_COMPLETED',
  'XP_UPDATED', 'STAR_AWARDED', 'USER_ADDED', 'USER_REMOVED',
]);

export function LeadDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useLeadDashboard();
  const { pendingTasks, isLoading: isPendingLoading, approveTask, rejectTask, reviseTask } = usePendingApprovals();

  // My personal tasks (assigned TO the lead)
  const { data: myTasksRaw, isLoading: myTasksLoading } = useSWR(
    user ? 'lead-dashboard-my-tasks' : null,
    async () => {
      const res = await tasksApi.getMyTasks();
      if (res.error) throw new Error(res.error);
      const envelope = res.data as any;
      const paginated = envelope?.data ?? envelope;
      const tasks = Array.isArray(paginated) ? paginated : (paginated?.data ?? paginated);
      const all: Task[] = Array.isArray(tasks) ? tasks : [];
      return all;
    },
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );
  const myTasks: Task[] = Array.isArray(myTasksRaw) ? myTasksRaw : [];

  // Derive my tasks summary from live task list
  const myTasksSummary = useMemo(() => {
    const now = Date.now();
    return {
      active: myTasks.filter(t => ['ASSIGNED', 'IN_PROGRESS'].includes(t.status)).length,
      pendingReview: myTasks.filter(t => t.status === 'SUBMITTED').length,
      due: myTasks.filter(t => {
        if (!t.deadline) return false;
        const diff = new Date(t.deadline).getTime() - now;
        return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000 && !['APPROVED', 'REJECTED'].includes(t.status);
      }).length,
      completed: myTasks.filter(t => t.status === 'APPROVED').length,
      total: myTasks.length,
    };
  }, [myTasks]);

  // Real-time: revalidate all lead caches on relevant socket events
  useSocketNotifications({
    onNotification: (notification) => {
      if (!REALTIME_EVENTS.has(notification.type as string)) return;
      mutate(LEAD_DASHBOARD_KEY);
      mutate(PENDING_APPROVALS_KEY);
      mutate(TEAM_TASKS_KEY);
      mutate('lead-dashboard-my-tasks');
    },
  });

  const allowedRoles: string[] = ['LEAD', 'HEAD', 'ADMIN', 'SUPER_ADMIN'];
  if (user && !allowedRoles.includes(user.role)) {
    return (
      <AccessDenied
        title="Restricted Access"
        description="Mission Control access is reserved for Mission Leads and Galaxy Controllers."
      />
    );
  }

  const { summary, roster } = data;

  return (
    <div className="space-y-5">
      <DashboardHeader pageTitle="Mission Control" />

      {/* ── SECTION 1: TOP SUMMARY CARDS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="My Pending Tasks"
          value={summary.myPendingTasks}
          subtitle="Tasks assigned to you"
          icon={ClipboardList}
          variant="pink"
          isLoading={isLoading}
        />
        <StatCard
          title="Pending Reviews"
          value={summary.pendingReviews}
          subtitle="Awaiting your decision"
          icon={Inbox}
          variant="accent"
          isLoading={isLoading}
        />
        <StatCard
          title="Team Members"
          value={summary.teamMembers}
          subtitle="Direct reports"
          icon={Users}
          variant="primary"
          isLoading={isLoading}
        />
        <StatCard
          title="Team XP"
          value={summary.teamXP.toLocaleString()}
          subtitle="Combined team experience"
          icon={Zap}
          variant="gold"
          isLoading={isLoading}
        />
        <StarCapacityCard variant="compact" />
      </div>

      {/* ── SECTION 2: QUICK ACTIONS + TEAM ROSTER ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <QuickActions />
        <TeamLeaderboard members={roster} isLoading={isLoading} />
      </div>

      {/* ── SECTION 3: MY TASKS + TEAM APPROVALS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <MyTasksCard
          data={myTasksSummary}
          isLoading={myTasksLoading}
        />
        <PendingApprovals
          pendingTasks={pendingTasks}
          isLoading={isPendingLoading}
          onApprove={approveTask}
          onReject={rejectTask}
          onRevise={reviseTask}
        />
      </div>
    </div>
  );
}
