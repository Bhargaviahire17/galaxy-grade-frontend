'use client';

import useSWR, { mutate } from 'swr';
import { useAuthStore } from '@/stores/auth.store';
import { dashboardApi, type TeamStats } from '@/lib/api/dashboard';
import { tasksApi } from '@/lib/api/tasks';
import type { Task } from '@/lib/types';
import { useMemo } from 'react';

export interface LeadTeamAnalytics {
  activeTasks: number;      // ASSIGNED + IN_PROGRESS
  pendingApprovals: number; // SUBMITTED
  teamXp: number;          // SUM of all team members' XP
  completedTasks: number;  // APPROVED tasks count
  teamMembers: number;
}

// SHARED KEYS for global deduplication
export const LEAD_STATS_KEY = 'lead-team-stats';
export const TEAM_TASKS_KEY = 'lead-team-tasks';
export const PENDING_APPROVALS_KEY = 'lead-pending-approvals';

const SWR_CONFIG = {
  dedupingInterval: 30000,
  revalidateOnFocus: false,
  shouldRetryOnError: false,
};

/**
 * Hook for Lead Analytics - uses combined data from stats and tasks
 */
export function useLeadAnalytics() {
  const token = useAuthStore((state) => state.token);

  // Fetch Team Stats
  const { data: statsRes, error: statsError, isLoading: isStatsLoading } = useSWR(
    token ? LEAD_STATS_KEY : null,
    () => dashboardApi.getTeamOverview(),
    SWR_CONFIG
  );

  // Fetch Team Tasks (shared with other hooks)
  const { data: tasksRes, error: tasksError, isLoading: isTasksLoading } = useSWR(
    token ? TEAM_TASKS_KEY : null,
    () => tasksApi.getTeamTasks(),
    SWR_CONFIG
  );

  const stats = statsRes?.data ?? null;
  const teamTasks = useMemo(() => 
    Array.isArray(tasksRes?.data?.data) ? (tasksRes.data.data as Task[]) : [], 
  [tasksRes]);

  const analytics: LeadTeamAnalytics = useMemo(() => ({
    // Active Tasks = ASSIGNED + IN_PROGRESS (tasks currently being worked on)
    activeTasks: teamTasks.filter(t => t.status === 'IN_PROGRESS' || t.status === 'ASSIGNED').length,
    // Pending Reviews = SUBMITTED (tasks waiting for approval)
    pendingApprovals: teamTasks.filter(t => t.status === 'SUBMITTED').length,
    // Team XP = sum of all team members' XP
    teamXp: stats?.summary?.totalXP ?? 0,
    // Completed Tasks = approved tasks count
    completedTasks: teamTasks.filter(t => t.status === 'APPROVED').length,
    // Total team members
    teamMembers: stats?.totalMembers ?? 0,
  }), [teamTasks, stats]);

  const error = statsError?.message || tasksError?.message || 
                (statsRes?.error) || (tasksRes?.error) || null;

  const refresh = async () => {
    await Promise.all([mutate(LEAD_STATS_KEY), mutate(TEAM_TASKS_KEY)]);
  };

  return {
    analytics,
    isLoading: isStatsLoading || isTasksLoading,
    error,
    refresh,
  };
}

/**
 * Hook for Pending Approvals
 */
export function usePendingApprovals() {
  const token = useAuthStore((state) => state.token);

  const { data: response, error: swrError, isLoading, mutate: localMutate } = useSWR(
    token ? PENDING_APPROVALS_KEY : null,
    () => tasksApi.getPendingApprovals(),
    SWR_CONFIG
  );

  const tasks = useMemo(() => 
    Array.isArray(response?.data?.data) ? (response.data.data as Task[]) : [], 
  [response]);

  const error = swrError?.message || (response?.error && !response.error.toLowerCase().includes('not found') ? response.error : null);

  const approveTask = async (id: string) => {
    const taskBeingApproved = tasks.find(t => t.id === id);
    const res = await tasksApi.approveTask(id);
    
    if (res.error) return { success: false, error: res.error };
    
    // Refresh relevant data
    localMutate();
    mutate(TEAM_TASKS_KEY);
    mutate(LEAD_STATS_KEY);

    return {
      success: true,
      task: taskBeingApproved ? {
        id: taskBeingApproved.id,
        title: taskBeingApproved.title,
        assignedToId: taskBeingApproved.assignedToId,
        assignedToName: taskBeingApproved.assignedTo?.name,
      } : undefined
    };
  };

  const rejectTask = async (id: string, reason: string) => {
    const res = await tasksApi.rejectTask(id, reason);
    if (res.error) return { success: false, error: res.error };

    localMutate();
    mutate(TEAM_TASKS_KEY);
    mutate(LEAD_STATS_KEY);

    return { success: true };
  };

  const reviseTask = async (id: string, feedback: string) => {
    const res = await tasksApi.reassignTask(id, feedback);
    if (res.error) return { success: false, error: res.error };

    localMutate();
    mutate(TEAM_TASKS_KEY);
    mutate(LEAD_STATS_KEY);

    return { success: true };
  };

  return {
    pendingTasks: tasks,
    isLoading,
    error,
    approveTask,
    rejectTask,
    reviseTask,
    refresh: localMutate,
  };
}

/**
 * Hook for Team Tasks (Shared)
 */
export function useTeamTasks() {
  const token = useAuthStore((state) => state.token);

  const { data: response, error: swrError, isLoading, mutate: localMutate } = useSWR(
    token ? TEAM_TASKS_KEY : null,
    () => tasksApi.getTeamTasks(),
    SWR_CONFIG
  );

  const tasks = useMemo(() => 
    Array.isArray(response?.data?.data) ? (response.data.data as Task[]) : [], 
  [response]);

  const error = swrError?.message || (response?.error && !response.error.toLowerCase().includes('not found') ? response.error : null);

  const activeTasks = useMemo(() => tasks.filter(t => t.status === 'IN_PROGRESS'), [tasks]);
  const completedTasks = useMemo(() => tasks.filter(t => t.status === 'APPROVED').slice(0, 5), [tasks]);

  return {
    allTasks: tasks,
    activeTasks,
    completedTasks,
    isLoading,
    error,
    refresh: localMutate,
  };
}
