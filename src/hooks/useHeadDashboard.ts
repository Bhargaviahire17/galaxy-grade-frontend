'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { taskService, type TaskStatsDto } from '@/services/task.service';
import type { Task } from '@/lib/types';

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
}

export interface UseHeadDashboardReturn {
  data: HeadDashboardData;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  approveTask: (taskId: string, feedback?: string) => Promise<{ success: boolean; error?: string }>;
  rejectTask: (taskId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
}

export function useHeadDashboard(): UseHeadDashboardReturn {
  const token = useAuthStore((state) => state.token);

  const [data, setData] = useState<HeadDashboardData>({
    delayedTasks: [],
    pendingApprovals: [],
    rejectedTasks: [],
    workloadByStatus: [],
    teamPerformance: [],
    stats: null
  });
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
      const [delayedRes, pendingRes, rejectedRes, analyticsRes] = await Promise.all([
        taskService.head.getDelayedTasks(),
        taskService.head.getPendingApprovals({ limit: 50 }),
        taskService.head.getOrgTasks({ status: 'REJECTED', limit: 50 }),
        taskService.head.getTaskAnalytics()
      ]);

      const errors: string[] = [];
      if (delayedRes.error) errors.push(delayedRes.error);
      if (pendingRes.error) errors.push(pendingRes.error);
      if (rejectedRes.error) errors.push(rejectedRes.error);
      if (analyticsRes.error) errors.push(analyticsRes.error);

      if (errors.length > 0) {
        setError(errors.join('; '));
      }

      // Build workload distribution from analytics
      const analytics = analyticsRes.data;
      const totalTasks = analytics?.totalTasks || 0;
      // Calculate rejected count from rejectionRate (percentage) if available
      const rejectedCount = analytics?.rejectionRate && totalTasks > 0
        ? Math.round((analytics.rejectionRate / 100) * totalTasks)
        : 0;

      const workloadByStatus: WorkloadStatus[] = [
        { status: 'ASSIGNED', count: analytics?.pendingTasks || 0, percentage: totalTasks > 0 ? Math.round(((analytics?.pendingTasks || 0) / totalTasks) * 100) : 0 },
        { status: 'IN_PROGRESS', count: analytics?.pendingTasks || 0, percentage: totalTasks > 0 ? Math.round(((analytics?.pendingTasks || 0) / totalTasks) * 100) : 0 },
        { status: 'SUBMITTED', count: (analytics?.pendingTasks || 0), percentage: totalTasks > 0 ? Math.round(((analytics?.pendingTasks || 0) / totalTasks) * 100) : 0 },
        { status: 'APPROVED', count: analytics?.completedTasks || 0, percentage: totalTasks > 0 ? Math.round(((analytics?.completedTasks || 0) / totalTasks) * 100) : 0 },
        { status: 'REJECTED', count: rejectedCount, percentage: totalTasks > 0 ? Math.round((rejectedCount / totalTasks) * 100) : 0 }
      ];

      // Build stats from analytics
      const stats: TaskStatsDto = {
        total: analytics?.totalTasks || 0,
        assigned: analytics?.pendingTasks || 0,
        inProgress: analytics?.pendingTasks || 0,
        submitted: analytics?.pendingTasks || 0,
        approved: analytics?.completedTasks || 0,
        rejected: rejectedCount,
        overdue: analytics?.overdueTasks || 0
      };

      setData({
        delayedTasks: delayedRes.data || [],
        pendingApprovals: pendingRes.data?.tasks || [],
        rejectedTasks: rejectedRes.data?.tasks || [],
        workloadByStatus,
        teamPerformance: [], // HEAD role doesn't have direct team access
        stats
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch head dashboard data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [token, fetchData]);

  const refetch = useCallback(() => {
    if (token) {
      fetchData();
    }
  }, [token, fetchData]);

  const approveTask = useCallback(async (taskId: string, feedback?: string): Promise<{ success: boolean; error?: string }> => {
    const response = await taskService.head.approveTask(taskId, feedback);

    if (response.error) {
      return { success: false, error: response.error };
    }

    refetch();
    return { success: true };
  }, [refetch]);

  const rejectTask = useCallback(async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    const response = await taskService.head.rejectTask(taskId, reason);

    if (response.error) {
      return { success: false, error: response.error };
    }

    refetch();
    return { success: true };
  }, [refetch]);

  return {
    data,
    loading,
    error,
    refetch,
    approveTask,
    rejectTask
  };
}

export default useHeadDashboard;
