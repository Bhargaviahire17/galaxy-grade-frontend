'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { taskService, type TaskStatsDto } from '@/services/task.service';
import { dashboardApi, type DashboardSummary, type RecentActivityItem } from '@/lib/api/dashboard';
import type { Task } from '@/lib/types';
import { safeArray } from '@/lib/safe-data';

export interface WorkloadStatus {
  status: string;
  count: number;
  percentage: number;
}

export interface HeadDashboardData {
  delayedTasks: Task[];
  pendingApprovals: Task[];
  rejectedTasks: Task[];
  workloadByStatus: WorkloadStatus[];
  teamPerformance: {
    team_id: string;
    team_name: string;
    lead_name: string;
    members_count: number;
    total_xp: number;
    tasks_completed: number;
    average_xp_per_member: number;
  }[];
  stats: TaskStatsDto | null;
  // Analytics fields consumed by head-dashboard.tsx
  performanceTrends: { date: string; xp: number; tasks: number }[];
  starDistribution: { type: 'silver' | 'gold' | 'platinum'; count: number; percentage: number }[];
  topPerformers: {
    id: string;
    name: string;
    email: string;
    avatar_url?: string;
    xp: number;
    level: number;
    tasks_completed: number;
    stars_received: number;
    progress?: { totalXP?: number };
  }[];
  levelDistribution: { level: number; count: number; percentage: number }[];
  dashboardSummary: DashboardSummary | null;
  recentActivity: RecentActivityItem[];
}

export interface UseHeadDashboardReturn {
  data: HeadDashboardData;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  approveTask: (taskId: string, feedback?: string) => Promise<{ success: boolean; error?: string }>;
  rejectTask: (taskId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
}

const EMPTY_DATA: HeadDashboardData = {
  delayedTasks: [],
  pendingApprovals: [],
  rejectedTasks: [],
  workloadByStatus: [],
  teamPerformance: [],
  stats: null,
  performanceTrends: [],
  starDistribution: [],
  topPerformers: [],
  levelDistribution: [],
  dashboardSummary: null,
  recentActivity: [],
};

export function useHeadDashboard(): UseHeadDashboardReturn {
  const token = useAuthStore((state) => state.token);
  const [data, setData] = useState<HeadDashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [
        delayedRes,
        pendingRes,
        rejectedRes,
        analyticsRes,
        performanceRes,
        starDistRes,
        topPerformersRes,
        levelDistRes,
        summaryRes,
        activityRes,
      ] = await Promise.all([
        taskService.head.getDelayedTasks(),
        taskService.head.getPendingApprovals({ limit: 50 }),
        taskService.head.getOrgTasks({ status: 'REJECTED', limit: 50 }),
        taskService.head.getTaskAnalytics(),
        dashboardApi.getPerformanceTrends(),
        dashboardApi.getCompanyStarDistribution(),
        dashboardApi.getTopPerformers(10),
        dashboardApi.getLevelDistribution(),
        dashboardApi.getDashboardSummary(),
        dashboardApi.getRecentActivity(10),
      ]);

      const errors: string[] = [];
      if (delayedRes.error) errors.push(delayedRes.error);
      if (pendingRes.error) errors.push(pendingRes.error);
      if (rejectedRes.error) errors.push(rejectedRes.error);
      if (analyticsRes.error) errors.push(analyticsRes.error);
      if (errors.length > 0) setError(errors.join('; '));

      const analytics = analyticsRes.data;
      const totalTasks = analytics?.totalTasks ?? 0;
      const rejectedCount =
        analytics?.rejectionRate && totalTasks > 0
          ? Math.round((analytics.rejectionRate / 100) * totalTasks)
          : 0;

      const workloadByStatus: WorkloadStatus[] = [
        { status: 'ASSIGNED',    count: analytics?.pendingTasks ?? 0,   percentage: totalTasks > 0 ? Math.round(((analytics?.pendingTasks ?? 0) / totalTasks) * 100) : 0 },
        { status: 'IN_PROGRESS', count: analytics?.pendingTasks ?? 0,   percentage: totalTasks > 0 ? Math.round(((analytics?.pendingTasks ?? 0) / totalTasks) * 100) : 0 },
        { status: 'SUBMITTED',   count: analytics?.pendingTasks ?? 0,   percentage: totalTasks > 0 ? Math.round(((analytics?.pendingTasks ?? 0) / totalTasks) * 100) : 0 },
        { status: 'APPROVED',    count: analytics?.completedTasks ?? 0, percentage: totalTasks > 0 ? Math.round(((analytics?.completedTasks ?? 0) / totalTasks) * 100) : 0 },
        { status: 'REJECTED',    count: rejectedCount,                  percentage: totalTasks > 0 ? Math.round((rejectedCount / totalTasks) * 100) : 0 },
      ];

      const stats: TaskStatsDto = {
        total:      analytics?.totalTasks ?? 0,
        assigned:   analytics?.pendingTasks ?? 0,
        inProgress: analytics?.pendingTasks ?? 0,
        submitted:  analytics?.pendingTasks ?? 0,
        approved:   analytics?.completedTasks ?? 0,
        rejected:   rejectedCount,
        overdue:    analytics?.overdueTasks ?? 0,
      };

      // Map performance trends to the shape head-dashboard.tsx expects
      const rawTrends = safeArray(performanceRes.data?.trends);
      const performanceTrends = rawTrends.map((t) => ({
        date: t.date,
        xp: t.totalXP ?? 0,
        tasks: t.completedTasks ?? 0,
      }));

      // Map star distribution summary to the shape head-dashboard.tsx expects
      const starSummary = starDistRes.data?.summary;
      const starDistribution: HeadDashboardData['starDistribution'] = starSummary
        ? [
            { type: 'silver',   count: starSummary.silver,   percentage: starSummary.total > 0 ? Math.round((starSummary.silver   / starSummary.total) * 100) : 0 },
            { type: 'gold',     count: starSummary.gold,     percentage: starSummary.total > 0 ? Math.round((starSummary.gold     / starSummary.total) * 100) : 0 },
            { type: 'platinum', count: starSummary.platinum, percentage: starSummary.total > 0 ? Math.round((starSummary.platinum / starSummary.total) * 100) : 0 },
          ]
        : [];

      // Map top performers
      const topPerformers: HeadDashboardData['topPerformers'] = safeArray(topPerformersRes.data).map((p) => ({
        id: p.userId,
        name: p.userName,
        email: p.email,
        xp: p.totalXP,
        level: p.level,
        tasks_completed: 0,
        stars_received: 0,
      }));

      // Map level distribution
      const levelDistribution: HeadDashboardData['levelDistribution'] = safeArray(
        levelDistRes.data?.distribution
      ).map((d) => ({
        level: d.level,
        count: d.userCount,
        percentage:
          (levelDistRes.data?.totalUsers ?? 0) > 0
            ? Math.round((d.userCount / (levelDistRes.data!.totalUsers)) * 100)
            : 0,
      }));

      setData({
        delayedTasks:    safeArray(delayedRes.data),
        pendingApprovals: safeArray(pendingRes.data?.tasks),
        rejectedTasks:   safeArray(rejectedRes.data?.tasks),
        workloadByStatus,
        teamPerformance: [],
        stats,
        performanceTrends,
        starDistribution,
        topPerformers,
        levelDistribution,
        dashboardSummary: summaryRes.data ?? null,
        recentActivity: safeArray(activityRes.data),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch head dashboard data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchData();
    else setLoading(false);
  }, [token, fetchData]);

  const refetch = useCallback(() => {
    if (token) fetchData();
  }, [token, fetchData]);

  const approveTask = useCallback(
    async (taskId: string, feedback?: string): Promise<{ success: boolean; error?: string }> => {
      const task = data.pendingApprovals.find(t => t.id === taskId);
      const isProposal = task?.isSelfInitiated || task?.status === 'PENDING_APPROVAL';
      const response = isProposal
        ? await taskService.head.approveProposal(taskId)
        : await taskService.head.approveTask(taskId, feedback);
      if (response.error) return { success: false, error: response.error };
      // Optimistically remove from pending list
      setData(prev => ({ ...prev, pendingApprovals: prev.pendingApprovals.filter(t => t.id !== taskId) }));
      refetch();
      return { success: true };
    },
    [refetch, data.pendingApprovals]
  );

  const rejectTask = useCallback(
    async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
      const task = data.pendingApprovals.find(t => t.id === taskId);
      const isProposal = task?.status === 'PENDING_APPROVAL';
      const response = isProposal
        ? await taskService.head.rejectProposal(taskId, reason)
        : await taskService.head.rejectTask(taskId, reason);
      if (response.error) return { success: false, error: response.error };
      // Optimistically remove from pending list
      setData(prev => ({ ...prev, pendingApprovals: prev.pendingApprovals.filter(t => t.id !== taskId) }));
      refetch();
      return { success: true };
    },
    [refetch, data.pendingApprovals]
  );

  return { data, loading, error, refetch, approveTask, rejectTask };
}

export default useHeadDashboard;
