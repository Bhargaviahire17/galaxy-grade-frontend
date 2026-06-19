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
  const isFetchingRef = useRef(false);
  const isAutoRefreshEnabledRef = useRef(isAutoRefreshEnabled);
  const [pendingApprovals, setPendingApprovals] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<UseAdminDashboardReturn['stats']>(null);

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
      const statsData = allTasksRes.data;
      setStats(statsData ? {
        total: statsData.total ?? tasks.length,
        approved: tasks.filter(t => t.status === 'APPROVED').length,
        rejected: tasks.filter(t => t.status === 'REJECTED').length,
        inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
        submitted: tasks.filter(t => t.status === 'SUBMITTED').length,
        overdue: tasks.filter(t => t.deadline && new Date(t.deadline) < now && !['APPROVED', 'REJECTED'].includes(t.status)).length,
      } : null);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [token]);

  // Keep ref in sync so the interval callback always sees the latest value
  useEffect(() => {
    isAutoRefreshEnabledRef.current = isAutoRefreshEnabled;
  }, [isAutoRefreshEnabled]);

  // Single combined effect: initial fetch + interval management
  // Using a stable fetchData ref so interval is NOT recreated on every fetchData identity change
  const fetchDataRef = useRef(fetchData);
  useEffect(() => {
    fetchDataRef.current = fetchData;
  }, [fetchData]);

  useEffect(() => {
    // Initial fetch
    fetchDataRef.current();

    // Start interval once — calls through ref so it always uses latest fetchData
    intervalRef.current = setInterval(() => {
      if (isAutoRefreshEnabledRef.current) {
        fetchDataRef.current();
      }
    }, AUTO_REFRESH_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]); // Re-run only when token changes, not on every fetchData recreation

  const refetch = useCallback(() => fetchDataRef.current(), []);

  const toggleAutoRefresh = useCallback(
    () => setIsAutoRefreshEnabled((prev) => !prev),
    []
  );

  // FIX: read task lists via functional updater — no stale deps on pendingApprovals/allTasks
  const approveTask = useCallback(async (taskId: string): Promise<{ success: boolean; error?: string }> => {
    let isProposal = false;
    setPendingApprovals(prev => {
      const task = prev.find(t => t.id === taskId);
      isProposal = !!(task?.isSelfInitiated || task?.status === 'PENDING_APPROVAL');
      return prev;
    });
    const response = isProposal
      ? await taskService.admin.approveProposal(taskId)
      : await taskService.admin.approveTask(taskId);
    if (response.error) return { success: false, error: response.error };
    setPendingApprovals(prev => prev.filter(t => t.id !== taskId));
    setAllTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'APPROVED' as const } : t));
    // Refresh only dashboard aggregate (not analytics endpoints)
    adminDashboardApi.getDashboard().then(res => {
      if (res.data) { setData(res.data); setLastUpdated(new Date().toISOString()); }
    });
    return { success: true };
  }, []);

  const rejectTask = useCallback(async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    let isProposal = false;
    setPendingApprovals(prev => {
      const task = prev.find(t => t.id === taskId);
      isProposal = task?.status === 'PENDING_APPROVAL';
      return prev;
    });
    const response = isProposal
      ? await taskService.admin.rejectProposal(taskId, reason)
      : await taskService.admin.rejectTask(taskId, reason);
    if (response.error) return { success: false, error: response.error };
    setPendingApprovals(prev => prev.filter(t => t.id !== taskId));
    setAllTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'REJECTED' as const } : t));
    adminDashboardApi.getDashboard().then(res => {
      if (res.data) { setData(res.data); setLastUpdated(new Date().toISOString()); }
    });
    return { success: true };
  }, []);

  return { data, loading, error, refetch, lastUpdated, isAutoRefreshEnabled, toggleAutoRefresh, pendingApprovals, allTasks, approveTask, rejectTask, stats };
}

export default useAdminDashboard;
