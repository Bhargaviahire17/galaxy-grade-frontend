'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { taskService, type TaskStatsDto } from '@/services/task.service';
import { dashboardApi, type DashboardSummary, type RecentActivityItem } from '@/lib/api/dashboard';
import type { Task } from '@/lib/types';
import { safeArray } from '@/lib/safe-data';
import { mutate as globalMutate } from 'swr';
import { STAR_CAPACITY_KEY } from '@/components/dashboard/star-capacity-card';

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
  approveTask: (taskId: string, reward?: { starType: 'SILVER' | 'GOLD' | 'PLATINUM'; appreciationNote?: string }) => Promise<{ success: boolean; error?: string }>;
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
  const isFetchingRef = useRef(false);

  const fetchData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    // Prevent overlapping requests
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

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
      isFetchingRef.current = false;
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchData();
    else setLoading(false);
  }, [token, fetchData]);

  const refetch = useCallback(() => {
    if (token) fetchData();
  }, [token, fetchData]);

  // FIX: Read latest pendingApprovals via functional setData — no dependency on data
  const approveTask = useCallback(
    async (taskId: string, reward?: { starType: 'SILVER' | 'GOLD' | 'PLATINUM'; appreciationNote?: string }): Promise<{ success: boolean; error?: string }> => {
      // Read the task from state functionally to avoid stale-closure deps
      let isProposal = false;
      setData(prev => {
        const task = prev.pendingApprovals.find(t => t.id === taskId);
        isProposal = !!(task?.isSelfInitiated || task?.status === 'PENDING_APPROVAL');
        return prev; // no mutation yet
      });
      const response = isProposal
        ? await taskService.head.approveProposal(taskId, reward)
        : await taskService.head.approveTask(taskId, reward);
      if (response.error) return { success: false, error: response.error };
      // Optimistic local update — no full refetch needed for analytics endpoints
      setData(prev => ({ ...prev, pendingApprovals: prev.pendingApprovals.filter(t => t.id !== taskId) }));
      // Only refresh task-related data, not analytics endpoints
      const [pendingRes] = await Promise.all([
        taskService.head.getPendingApprovals({ limit: 50 }),
      ]);
      if (!pendingRes.error) {
        setData(prev => ({ ...prev, pendingApprovals: safeArray(pendingRes.data?.tasks) }));
      }
      globalMutate(STAR_CAPACITY_KEY);
      return { success: true };
    },
    [] // stable — reads state via functional updater
  );

  const rejectTask = useCallback(
    async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
      let isProposal = false;
      setData(prev => {
        const task = prev.pendingApprovals.find(t => t.id === taskId);
        isProposal = task?.status === 'PENDING_APPROVAL';
        return prev;
      });
      const response = isProposal
        ? await taskService.head.rejectProposal(taskId, reason)
        : await taskService.head.rejectTask(taskId, reason);
      if (response.error) return { success: false, error: response.error };
      // Optimistic local update — no full refetch needed for analytics endpoints
      setData(prev => ({ ...prev, pendingApprovals: prev.pendingApprovals.filter(t => t.id !== taskId) }));
      // Only refresh task-related data, not analytics endpoints
      const [pendingRes] = await Promise.all([
        taskService.head.getPendingApprovals({ limit: 50 }),
      ]);
      if (!pendingRes.error) {
        setData(prev => ({ ...prev, pendingApprovals: safeArray(pendingRes.data?.tasks) }));
      }
      return { success: true };
    },
    [] // stable — reads state via functional updater
  );

  return { data, loading, error, refetch, approveTask, rejectTask };
}

export default useHeadDashboard;
