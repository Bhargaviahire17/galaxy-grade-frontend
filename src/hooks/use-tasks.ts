'use client';

import { useCallback } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { tasksApi, type UpdateTaskData } from '@/lib/api/tasks';
import type { Task, TaskFilters, TaskStatus } from '@/lib/types';
import type { PaginatedResponse } from '@/lib/api/types';
import { mutateProfile } from '@/hooks/useProfileOptimized';
import { refreshEmployeeDashboard } from '@/hooks/useEmployeeDashboard';

interface UseTasksOptions {
  filters?: TaskFilters;
  page?: number;
  limit?: number;
}

interface UseTasksReturn {
  tasks: Task[];
  totalTasks: number;
  totalPages: number;
  currentPage: number;
  isLoading: boolean;
  error: string | null;
  createTask: (data: Parameters<typeof tasksApi.createTask>[0]) => Promise<{ success: boolean; error?: string; task?: Task }>;
  updateTask: (id: string, data: UpdateTaskData) => Promise<{ success: boolean; error?: string }>;
  deleteTask: (id: string) => Promise<{ success: boolean; error?: string }>;
  submitTask: (id: string, note?: string) => Promise<{ success: boolean; error?: string }>;
  approveTask: (id: string) => Promise<{ success: boolean; error?: string }>;
  rejectTask: (id: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  refresh: () => Promise<void>;
}

export function useTasks(options: UseTasksOptions = {}): UseTasksReturn {
  const { filters, page = 1, limit = 10 } = options;

  const cacheKey = ['tasks', JSON.stringify(filters), page, limit].join('-');

  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<PaginatedResponse<Task>>(
    cacheKey,
    async () => {
      const params: TaskFilters & { page?: number; limit?: number } = { ...filters, page, limit };
      const response = await tasksApi.getTasks(params);
      if (response.error) throw new Error(response.error);
      return response.data!;
    },
    {
      revalidateOnFocus: false,
    }
  );

  const createTask = useCallback(async (taskData: Parameters<typeof tasksApi.createTask>[0]) => {
    const response = await tasksApi.createTask(taskData);
    if (response.error) {
      return { success: false, error: response.error };
    }
    // Invalidate all task-related caches including my-tasks for the assigned employee
    await mutate();
    await globalMutate((key: unknown) => {
      if (typeof key !== 'string') return false;
      return key.startsWith('my-tasks') || key.startsWith('tasks');
    });
    return { success: true, task: response.data! };
  }, [mutate]);

  const updateTask = useCallback(async (id: string, taskData: UpdateTaskData) => {
    const response = await tasksApi.updateTask(id, taskData);
    if (response.error) {
      return { success: false, error: response.error };
    }
    await mutate();
    return { success: true };
  }, [mutate]);

  const deleteTask = useCallback(async (id: string) => {
    const response = await tasksApi.deleteTask(id);
    if (response.error) {
      return { success: false, error: response.error };
    }
    await mutate();
    return { success: true };
  }, [mutate]);

  const submitTask = useCallback(async (id: string, note?: string) => {
    const response = await tasksApi.submitTask(id, note);
    if (response.error) {
      return { success: false, error: response.error };
    }
    await mutate();
    await mutateProfile();
    // Refresh employee dashboard for real-time updates
    refreshEmployeeDashboard();
    return { success: true };
  }, [mutate]);

  const approveTask = useCallback(async (id: string) => {
    const response = await tasksApi.approveTask(id);
    if (response.error) {
      return { success: false, error: response.error };
    }
    await mutate();
    await mutateProfile();
    // Refresh employee dashboard for real-time updates
    refreshEmployeeDashboard();
    return { success: true };
  }, [mutate]);

  const rejectTask = useCallback(async (id: string, reason: string) => {
    const response = await tasksApi.rejectTask(id, reason);
    if (response.error) {
      return { success: false, error: response.error };
    }
    await mutate();
    // Refresh employee dashboard for real-time updates
    refreshEmployeeDashboard();
    return { success: true };
  }, [mutate]);

  const refresh = useCallback(async () => {
    await mutate();
  }, [mutate]);

  return {
    tasks: data?.data ?? [],
    totalTasks: data?.total ?? 0,
    totalPages: data?.totalPages ?? 0,
    currentPage: data?.page ?? 1,
    isLoading,
    error: error?.message ?? null,
    createTask,
    updateTask,
    deleteTask,
    submitTask,
    approveTask,
    rejectTask,
    refresh,
  };
}

// Hook for my tasks (employee view)
export function useMyTasks(status?: TaskStatus) {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<Task[]>(
    ['my-tasks', status].filter(Boolean).join('-'),
    async () => {
      const response = await tasksApi.getMyTasks(status ? { status } : undefined);
      if (response.error) throw new Error(response.error);
      // ResponseInterceptor wraps: { success, data: { data: Task[], total, page, totalPages } }
      // tasksApi.getMyTasks returns response.data (the interceptor envelope) as-is
      const envelope = response.data as any;
      if (!envelope) return [];
      // Peel interceptor layer → { data: Task[], total, page, totalPages }
      const paginated = envelope.data ?? envelope;
      // Peel paginated layer → Task[]
      const tasks = Array.isArray(paginated) ? paginated : (paginated.data ?? paginated);
      return Array.isArray(tasks) ? tasks : [];
    },
    {
      revalidateOnFocus: false,
      refreshInterval: 30000,
    }
  );

  const submitTask = useCallback(async (id: string, note?: string) => {
    const response = await tasksApi.submitTask(id, note);
    if (response.error) {
      return { success: false, error: response.error };
    }
    await mutate();
    // Refresh employee dashboard for real-time updates
    refreshEmployeeDashboard();
    return { success: true };
  }, [mutate]);

  return {
    tasks: data ?? [],
    isLoading,
    error: error?.message ?? null,
    submitTask,
    refresh: mutate,
  };
}

// Hook for team tasks (lead view)
export function useTeamTasks() {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<Task[]>(
    'team-tasks',
    async () => {
      const response = await tasksApi.getTeamTasks();
      if (response.error) throw new Error(response.error);
      const raw = response.data as unknown;
      // Backend returns { tasks, total, page, totalPages } or { data: Task[] }
      if (Array.isArray(raw)) return raw as Task[];
      const tasks = (raw as { tasks?: Task[] })?.tasks ?? (raw as PaginatedResponse<Task>)?.data ?? [];
      return Array.isArray(tasks) ? tasks : [];
    },
    {
      revalidateOnFocus: false,
    }
  );

  const approveTask = useCallback(async (id: string) => {
    const response = await tasksApi.approveTask(id);
    if (response.error) {
      return { success: false, error: response.error };
    }
    await mutate();
    await mutateProfile();
    return { success: true };
  }, [mutate]);

  const rejectTask = useCallback(async (id: string, reason: string) => {
    const response = await tasksApi.rejectTask(id, reason);
    if (response.error) {
      return { success: false, error: response.error };
    }
    await mutate();
    return { success: true };
  }, [mutate]);

  return {
    tasks: Array.isArray(data) ? data : [],
    isLoading,
    error: error?.message ?? null,
    approveTask,
    rejectTask,
    refresh: mutate,
  };
}

// Hook for single task
export function useTask(id: string | null) {
  const {
    data: task,
    error,
    isLoading,
    mutate,
  } = useSWR<Task>(
    id ? `task-${id}` : null,
    async () => {
      const response = await tasksApi.getTask(id!);
      if (response.error) throw new Error(response.error);
      return response.data!;
    },
    {
      revalidateOnFocus: false,
    }
  );

  return {
    task: task ?? null,
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

export default useTasks;
