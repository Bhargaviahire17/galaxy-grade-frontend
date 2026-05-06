'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { taskService, type TaskStatsDto, type PaginatedTasksResponse, type TaskFilterDto, type TaskRewardDto } from '@/services/task.service';
import type { Task, UserRole } from '@/lib/types';
import { cacheInvalidation } from '@/lib/cache-invalidation';

export interface TaskApprovalsData {
  pendingTasks: Task[];
  approvedTasks: Task[];
  rejectedTasks: Task[];
  stats: TaskStatsDto | null;
  pagination: {
    total: number;
    page: number;
    totalPages: number;
  };
}

export interface UseTaskApprovalsReturn {
  data: TaskApprovalsData;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  approveTask: (taskId: string, reward: TaskRewardDto) => Promise<{ success: boolean; error?: string }>;
  rejectTask: (taskId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  setPage: (page: number) => void;
}

interface UseTaskApprovalsOptions {
  role: UserRole;
  page?: number;
  limit?: number;
}

export function useTaskApprovals(options: UseTaskApprovalsOptions): UseTaskApprovalsReturn {
  const token = useAuthStore((state) => state.token);
  const { role, page: initialPage = 1, limit = 10 } = options;
  const [page, setPage] = useState(initialPage);
  
  const [data, setData] = useState<TaskApprovalsData>({
    pendingTasks: [],
    approvedTasks: [],
    rejectedTasks: [],
    stats: null,
    pagination: { total: 0, page: 1, totalPages: 0 }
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
      // Use role-specific API
      const filters: TaskFilterDto = { page, limit };
      
      let pendingRes, approvedRes, rejectedRes, statsRes;
      
      if (role === 'LEAD') {
        // Lead gets pending approvals from their team (SUBMITTED + PENDING_APPROVAL)
        pendingRes = await taskService.lead.getPendingApprovals({ page, limit });
        approvedRes = await taskService.lead.getTeamTasks({ ...filters, status: 'APPROVED' });
        rejectedRes = await taskService.lead.getTeamTasks({ ...filters, status: 'REJECTED' });
        statsRes = await taskService.employee.getMyTaskStats();
      } else if (role === 'HEAD') {
        // Head gets org-wide approvals (SUBMITTED + PENDING_APPROVAL)
        pendingRes = await taskService.head.getPendingApprovals({ page, limit });
        approvedRes = await taskService.head.getOrgTasks({ ...filters, status: 'APPROVED' });
        rejectedRes = await taskService.head.getOrgTasks({ ...filters, status: 'REJECTED' });
        statsRes = { data: null, error: null };
      } else if (role === 'ADMIN') {
        // Admin gets tenant-wide approvals (SUBMITTED + PENDING_APPROVAL)
        pendingRes = await taskService.admin.getPendingApprovals({ page, limit });
        approvedRes = await taskService.admin.getAllTasks({ ...filters, status: 'APPROVED' });
        rejectedRes = await taskService.admin.getAllTasks({ ...filters, status: 'REJECTED' });
        statsRes = await taskService.employee.getMyTaskStats();
      } else {
        throw new Error('Invalid role for task approvals');
      }

      const errors: string[] = [];
      // Only treat as error if it's not a 404/empty result scenario
      // Empty arrays are valid responses, not errors
      if (pendingRes.error && !pendingRes.error.includes('not found')) errors.push(pendingRes.error);
      if (approvedRes.error && !approvedRes.error.includes('not found')) errors.push(approvedRes.error);
      if (rejectedRes.error && !rejectedRes.error.includes('not found')) errors.push(rejectedRes.error);
      if (statsRes?.error) errors.push(statsRes.error);

      if (errors.length > 0) {
        setError(errors.join('; '));
      } else {
        setError(null);
      }

      setData({
        pendingTasks: pendingRes.data?.tasks || [],
        approvedTasks: approvedRes.data?.tasks || [],
        rejectedTasks: rejectedRes.data?.tasks || [],
        stats: statsRes?.data || null,
        pagination: {
          total: pendingRes.data?.total || 0,
          page: pendingRes.data?.page || 1,
          totalPages: pendingRes.data?.totalPages || 0
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch task approvals');
    } finally {
      setLoading(false);
    }
  }, [token, role, page, limit]);

  // Fetch when token or dependencies change
  useEffect(() => {
    if (token) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [token, role, page, limit, fetchData]);

  const refetch = useCallback(() => {
    if (token) {
      fetchData();
    }
  }, [token, fetchData]);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  const approveTask = useCallback(async (taskId: string, reward: TaskRewardDto): Promise<{ success: boolean; error?: string }> => {
    let response;
    if (role === 'LEAD') response = await taskService.lead.approveTask(taskId, reward);
    else if (role === 'HEAD') response = await taskService.head.approveTask(taskId, reward);
    else response = await taskService.admin.approveTask(taskId, reward);

    if (response.error) return { success: false, error: response.error };
    
    // CRITICAL: Comprehensive cache invalidation after task approval
    // This ensures star counts, XP, and levels are updated immediately across all components
    refetch(); // Refresh task approvals list
    await cacheInvalidation.afterTaskApproval();
    
    return { success: true };
  }, [role, refetch]);

  const rejectTask = useCallback(async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    // All rejections go through the unified PATCH /tasks/:id/reject endpoint
    let response;
    if (role === 'LEAD') response = await taskService.lead.rejectTask(taskId, reason);
    else if (role === 'HEAD') response = await taskService.head.rejectTask(taskId, reason);
    else response = await taskService.admin.rejectTask(taskId, reason);

    if (response.error) return { success: false, error: response.error };
    refetch();
    return { success: true };
  }, [role, refetch]);

  return {
    data,
    loading,
    error,
    refetch,
    approveTask,
    rejectTask,
    setPage: handlePageChange
  };
}

export default useTaskApprovals;
