'use client';

import useSWR from 'swr';
import { useCallback } from 'react';
import { mutate } from 'swr';
import { 
  employeeDashboardService,
  type EmployeeDashboardResponse 
} from '@/services/employee-dashboard.service';
import type { Task } from '@/lib/types';

export interface TodayFocusData {
  dueToday: Task[];
  overdue: Task[];
  highPriority: Task[];
}

export interface MappedXPData {
  totalXP: number;
  currentXP: number;
  xpToNextLevel: number;
  progressPercentage: number;
  weeklyXP: number;
  monthlyXP: number;
}

export interface MappedStarsData {
  totalStars: number;
  silverStars: number;
  goldStars: number;
  platinumStars: number;
  starsReceivedThisMonth: number;
}

export interface MappedLevelData {
  currentLevel: number;
  grade: string;
  nextLevelXP: number;
  totalXP: number;
  nextLevel: number;
  progressPercentage: number;
}

export interface MappedTaskStats {
  total: number;
  pending: number;
  inProgress: number;
  submitted: number;
  completed: number;
  rejected: number;
  overdue: number;
  dueToday: number;
  highPriority: number;
}

export interface EmployeeDashboardData {
  tasks: Task[];
  stats: MappedTaskStats | null;
  xp: MappedXPData | null;
  stars: MappedStarsData | null;
  level: MappedLevelData | null;
  todayFocus: TodayFocusData;
}

export interface UseEmployeeDashboardReturn {
  data: EmployeeDashboardData;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// SWR fetcher for employee dashboard
const dashboardFetcher = async (): Promise<EmployeeDashboardResponse> => {
  const response = await employeeDashboardService.getEmployeeDashboard();
  if (response.error) {
    throw new Error(response.error);
  }
  if (!response.data) {
    throw new Error('No data received from dashboard API');
  }
  return response.data;
};

export function useEmployeeDashboard(): UseEmployeeDashboardReturn {
  const { data, error, isLoading, mutate: refetch } = useSWR<EmployeeDashboardResponse>(
    '/analytics/dashboard/employee',
    dashboardFetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 10000, // 10 seconds
      refreshInterval: 30000,  // Auto-refresh every 30 seconds
    }
  );

  // CRITICAL SAFETY: Ensure tasks is always an array
  const safeTasks: Task[] = Array.isArray(data?.tasks) ? data.tasks : [];

  // Calculate today's focus from tasks with real-time intelligence
  const calculateTodayFocus = (tasks: Task[]): TodayFocusData => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Priority order: IN_PROGRESS -> SUBMITTED -> REASSIGNED -> ASSIGNED
    const inProgressTasks = tasks.filter(t => t.status === 'IN_PROGRESS');
    const submittedTasks = tasks.filter(t => t.status === 'SUBMITTED' || t.status === 'PENDING_APPROVAL');
    const needsRevisionTasks = tasks.filter(t => t.status === 'REASSIGNED');
    const assignedTasks = tasks.filter(t => t.status === 'ASSIGNED');
    
    // Combine in priority order, max 3 tasks
    const priorityTasks = [
      ...inProgressTasks.slice(0, 3),
      ...submittedTasks.slice(0, Math.max(0, 3 - inProgressTasks.length)),
      ...needsRevisionTasks.slice(0, Math.max(0, 3 - inProgressTasks.length - submittedTasks.length)),
      ...assignedTasks.slice(0, Math.max(0, 3 - inProgressTasks.length - submittedTasks.length - needsRevisionTasks.length))
    ].slice(0, 3);
    
    const dueToday = tasks.filter(t => {
      if (!t.deadline) return false;
      const due = new Date(t.deadline);
      return due.getFullYear() === today.getFullYear() &&
             due.getMonth() === today.getMonth() &&
             due.getDate() === today.getDate() &&
             t.status !== 'APPROVED';
    });

    const overdue = tasks.filter(t => {
      if (!t.deadline) return false;
      const due = new Date(t.deadline);
      return due < today && t.status !== 'APPROVED';
    });

    return { 
      dueToday, 
      overdue, 
      highPriority: priorityTasks
    };
  };

  // Map API response to dashboard data format
  const mappedData: EmployeeDashboardData = {
    tasks: safeTasks,
    stats: data?.stats ? {
      total: data.stats.total || 0,
      pending: data.stats.pending || 0,
      inProgress: data.stats.inProgress || 0,
      submitted: data.stats.submitted || 0,
      completed: data.stats.approved || 0,
      rejected: data.stats.rejected || 0,
      overdue: 0, // Calculated from tasks
      dueToday: 0,  // Calculated from tasks
      highPriority: 0 // Calculated from tasks
    } : null,
    xp: data?.xp ? {
      totalXP: data.xp.total || 0,
      currentXP: data.xp.xpInCurrentLevel || 0,
      xpToNextLevel: data.xp.xpToNextLevel || 1000,
      progressPercentage: data.xp.progressPercentage || 0,
      weeklyXP: 0,
      monthlyXP: 0
    } : null,
    stars: data?.stars ? {
      totalStars: (data.stars.silver || 0) + (data.stars.gold || 0) + (data.stars.platinum || 0),
      silverStars: data.stars.silver || 0,
      goldStars: data.stars.gold || 0,
      platinumStars: data.stars.platinum || 0,
      starsReceivedThisMonth: 0
    } : null,
    level: data?.level ? {
      currentLevel: data.level.current || 1,
      grade: data.level.grade || 'Nebula',
      nextLevelXP: (data.xp?.xpInCurrentLevel || 0) + (data.xp?.xpToNextLevel || 1000),
      totalXP: data.xp?.total || 0,
      nextLevel: data.level.nextLevel || (data.level.current || 1) + 1,
      progressPercentage: data.xp?.progressPercentage || 0
    } : null,
    todayFocus: calculateTodayFocus(safeTasks),
  };

  // Update calculated stats
  if (mappedData.stats) {
    mappedData.stats.overdue = mappedData.todayFocus.overdue.length;
    mappedData.stats.dueToday = mappedData.todayFocus.dueToday.length;
    mappedData.stats.highPriority = mappedData.todayFocus.highPriority.length;
  }

  const handleRefetch = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    data: mappedData,
    loading: isLoading,
    error: error ? (error instanceof Error ? error.message : 'Failed to load dashboard') : null,
    refetch: handleRefetch
  };
}

// Export a standalone mutate function for external use (e.g., after task submission)
export const refreshEmployeeDashboard = () => {
  mutate('/analytics/dashboard/employee');
};



export default useEmployeeDashboard;
