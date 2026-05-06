'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { adminDashboardApi } from '@/services/dashboard.service';
import { taskService } from '@/services/task.service';
import type { AdminDashboardPayload } from '@/services/dashboard.service';
import type { Task } from '@/lib/types';
import { safeArray } from '@/lib/safe-data';

const AUTO_REFRESH_INTERVAL_MS = 45_000;

export interface UseAdminDashboardReturn {
  data: AdminDashboardPayload | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  lastUpdated: string | null;
  isAutoRefreshEnabled: boolean;
  toggleAutoRefresh: () => void;
  // Task approval
  pendingApprovals: Task[];
  allTasks: Task[];
  overdueTasks: Task[];
  approveTask: (taskId: string) => Promise<{ success: boolean; error?: string }>;
  rejectTask: (taskId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  stats: { total: number; approved: number; rejected: number; inProgress: number; submitted: number; overdue: number } | null;
}

export function useAdminDashboard(): UseAdminDashboardReturn {
  const token = useAuthStore((state) => state.token);
  const [data, setData] = useState<AdminDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isAutoRefreshEnabled, setIsAutoRefreshEnabled] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [overdueTasks, setOverdueTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<UseAdminDashboardReturn['stats']>(null);

  const fetchData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const [dashResult, pendingRes, allTasksRes] = await Promise.all([
      adminDashboardApi.getDashboard(),
      taskService.admin.getPendingApprovals({ limit: 50 }),
      taskService.admin.getAllTasks({ limit: 100 }),
    ]);

    if (dashResult.error) {
      setError(dashResult.error);
    } else if (dashResult.data) {
      setData(dashResult.data);
      setLastUpdated(new Date().toISOString());
    }

    const pending = safeArray(pendingRes.data?.tasks);
    setPendingApprovals(pending);

    const tasks = safeArray(allTasksRes.data?.tasks);
    setAllTasks(tasks);

    const now = new Date();
    setOverdueTasks(
      tasks.filter(t => t.deadline && new Date(t.deadline) < now && !['APPROVED', 'REJECTED'].includes(t.status))
    );

    const statsData = allTasksRes.data;
    setStats(statsData ? {
      total: statsData.total ?? tasks.length,
      approved: tasks.filter(t => t.status === 'APPROVED').length,
      rejected: tasks.filter(t => t.status === 'REJECTED').length,
      inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
      submitted: tasks.filter(t => t.status === 'SUBMITTED').length,
      overdue: tasks.filter(t => t.deadline && new Date(t.deadline) < now && !['APPROVED', 'REJECTED'].includes(t.status)).length,
    } : null);

    setLoading(false);
  }, [token]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh
  useEffect(() => {
    if (isAutoRefreshEnabled) {
      intervalRef.current = setInterval(fetchData, AUTO_REFRESH_INTERVAL_MS);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isAutoRefreshEnabled, fetchData]);

  const refetch = useCallback(() => fetchData(), [fetchData]);

  const toggleAutoRefresh = useCallback(
    () => setIsAutoRefreshEnabled((prev) => !prev),
    []
  );

  const approveTask = useCallback(async (taskId: string): Promise<{ success: boolean; error?: string }> => {
    const task = pendingApprovals.find(t => t.id === taskId) ?? allTasks.find(t => t.id === taskId);
    const isProposal = task?.isSelfInitiated || task?.status === 'PENDING_APPROVAL';
    const response = isProposal
      ? await taskService.admin.approveProposal(taskId)
      : await taskService.admin.approveTask(taskId);
    if (response.error) return { success: false, error: response.error };
    setPendingApprovals(prev => prev.filter(t => t.id !== taskId));
    setAllTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'APPROVED' as const } : t));
    refetch();
    return { success: true };
  }, [pendingApprovals, allTasks, refetch]);

  const rejectTask = useCallback(async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    const task = pendingApprovals.find(t => t.id === taskId) ?? allTasks.find(t => t.id === taskId);
    const isProposal = task?.status === 'PENDING_APPROVAL';
    const response = isProposal
      ? await taskService.admin.rejectProposal(taskId, reason)
      : await taskService.admin.rejectTask(taskId, reason);
    if (response.error) return { success: false, error: response.error };
    setPendingApprovals(prev => prev.filter(t => t.id !== taskId));
    setAllTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'REJECTED' as const } : t));
    refetch();
    return { success: true };
  }, [pendingApprovals, allTasks, refetch]);

  return { data, loading, error, refetch, lastUpdated, isAutoRefreshEnabled, toggleAutoRefresh, pendingApprovals, allTasks, overdueTasks, approveTask, rejectTask, stats };
}

export default useAdminDashboard;
