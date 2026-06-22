'use client';

import useSWR, { mutate } from 'swr';
import { useAuthStore } from '@/stores/auth.store';
import { dashboardApi, type LeadDashboardData } from '@/lib/api/dashboard';
import { tasksApi } from '@/lib/api/tasks';
import type { Task } from '@/lib/types';
import { useMemo } from 'react';
import { STAR_CAPACITY_KEY } from '@/components/dashboard/star-capacity-card';

export const LEAD_DASHBOARD_KEY = 'lead-dashboard';
export const PENDING_APPROVALS_KEY = 'lead-pending-approvals';
export const TEAM_TASKS_KEY = 'lead-team-tasks';

const SWR_CONFIG = {
  dedupingInterval: 30000,
  revalidateOnFocus: false,
  shouldRetryOnError: false,
};

const EMPTY_DASHBOARD: LeadDashboardData = {
  summary: { teamMembers: 0, teamXP: 0, pendingReviews: 0, myPendingTasks: 0 },
  myTasks: { active: 0, pendingReview: 0, due: 0, completed: 0, total: 0 },
  teamManagement: { pendingSubmissions: 0, pendingProposals: 0, activeTasks: 0, completedTasks: 0, totalTasks: 0 },
  roster: [],
};

export function useLeadDashboard() {
  const token = useAuthStore((state) => state.token);

  const { data: res, error, isLoading, mutate: localMutate } = useSWR(
    token ? LEAD_DASHBOARD_KEY : null,
    () => dashboardApi.getLeadDashboard(),
    SWR_CONFIG
  );

  const data = res?.data ?? EMPTY_DASHBOARD;

  const refresh = () => localMutate();

  return { data, isLoading, error: error?.message ?? res?.error ?? null, refresh };
}

export function usePendingApprovals() {
  const token = useAuthStore((state) => state.token);

  const { data: response, error: swrError, isLoading, mutate: localMutate } = useSWR(
    token ? PENDING_APPROVALS_KEY : null,
    () => tasksApi.getPendingApprovals(),
    SWR_CONFIG
  );

  const tasks = useMemo(() => {
    const raw = response?.data as any;
    return Array.isArray(raw?.tasks) ? (raw.tasks as Task[])
      : Array.isArray(raw?.data) ? (raw.data as Task[])
      : Array.isArray(raw) ? (raw as Task[])
      : [];
  }, [response]);

  const error = swrError?.message ?? (response?.error && !response.error.toLowerCase().includes('not found') ? response.error : null);

  const invalidate = () => {
    localMutate();
    mutate(TEAM_TASKS_KEY);
    mutate(LEAD_DASHBOARD_KEY);
  };

  const approveTask = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    const res = await tasksApi.approveTask(id);
    if (res.error) return { success: false, error: res.error };
    invalidate();
    mutate(STAR_CAPACITY_KEY);
    return { success: true, task: task ? { id: task.id, title: task.title, assignedToId: task.assignedToId, assignedToName: task.assignedTo?.name } : undefined };
  };

  const rejectTask = async (id: string, reason: string) => {
    const res = await tasksApi.rejectTask(id, reason);
    if (res.error) return { success: false, error: res.error };
    invalidate();
    return { success: true };
  };

  const reviseTask = async (id: string, feedback: string) => {
    const res = await tasksApi.reassignTask(id, feedback);
    if (res.error) return { success: false, error: res.error };
    invalidate();
    return { success: true };
  };

  return { pendingTasks: tasks, isLoading, error, approveTask, rejectTask, reviseTask, refresh: localMutate };
}

export function useTeamTasks() {
  const token = useAuthStore((state) => state.token);

  const { data: response, error: swrError, isLoading, mutate: localMutate } = useSWR(
    token ? TEAM_TASKS_KEY : null,
    () => tasksApi.getTeamTasks(),
    SWR_CONFIG
  );

  const tasks = useMemo(() => {
    const raw = response?.data as any;
    return Array.isArray(raw?.tasks) ? (raw.tasks as Task[])
      : Array.isArray(raw?.data) ? (raw.data as Task[])
      : Array.isArray(raw) ? (raw as Task[])
      : [];
  }, [response]);

  const error = swrError?.message ?? (response?.error && !response.error.toLowerCase().includes('not found') ? response.error : null);

  return {
    allTasks: tasks,
    activeTasks: useMemo(() => tasks.filter((t) => t.status === 'IN_PROGRESS'), [tasks]),
    completedTasks: useMemo(() => tasks.filter((t) => t.status === 'APPROVED').slice(0, 5), [tasks]),
    isLoading,
    error,
    refresh: localMutate,
  };
}

// Legacy alias kept for backward compat
export function useLeadAnalytics() {
  const { data, isLoading, error, refresh } = useLeadDashboard();
  return {
    analytics: {
      activeTasks: data.teamManagement.activeTasks,
      pendingApprovals: data.summary.pendingReviews,
      teamXp: data.summary.teamXP,
      completedTasks: data.teamManagement.completedTasks,
      teamMembers: data.summary.teamMembers,
    },
    isLoading,
    error,
    refresh,
  };
}
