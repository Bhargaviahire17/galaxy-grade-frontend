'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { taskService, type TaskStatsDto, type PaginatedTasksResponse, type TaskFilterDto } from '@/services/task.service';
import type { Task, UserRole } from '@/lib/types';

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
  approveTask: (taskId: string, feedback?: string) => Promise<{ success: boolean; error?: string }>;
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
        // Lead gets pending approvals from their team
        pendingRes = await taskService.lead.getPendingApprovals({ ...filters, status: 'SUBMITTED' });
        approvedRes = await taskService.lead.getTeamTasks({ ...filters, status: 'APPROVED' });
        rejectedRes = await taskService.lead.getTeamTasks({ ...filters, status: 'REJECTED' });
        statsRes = await taskService.employee.getMyTaskStats(); // Reuse stats endpoint
      } else if (role === 'HEAD') {
        // Head gets org-wide approvals
        pendingRes = await taskService.head.getPendingApprovals({ ...filters, status: 'SUBMITTED' });
        approvedRes = await taskService.head.getOrgTasks({ ...filters, status: 'APPROVED' });
        rejectedRes = await taskService.head.getOrgTasks({ ...filters, status: 'REJECTED' });
        statsRes = { data: null, error: null }; // Stats not available for HEAD directly
      } else if (role === 'ADMIN') {
        // Admin gets tenant-wide approvals
        pendingRes = await taskService.admin.getPendingApprovals({ ...filters, status: 'SUBMITTED' });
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

  const approveTask = useCallback(async (taskId: string, feedback?: string): Promise<{ success: boolean; error?: string }> => {
    let response;
    
    if (role === 'LEAD') {
      response = await taskService.lead.approveTask(taskId, { feedback });
    } else if (role === 'HEAD') {
      response = await taskService.head.approveTask(taskId, feedback);
    } else if (role === 'ADMIN') {
      response = await taskService.admin.approveTask(taskId, feedback);
    } else {
      return { success: false, error: 'Invalid role for approvals' };
    }

    if (response.error) {
      return { success: false, error: response.error };
    }

    // Refresh data after approval
    refetch();
    return { success: true };
  }, [role, refetch]);

  const rejectTask = useCallback(async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    let response;
    
    if (role === 'LEAD') {
      response = await taskService.lead.rejectTask(taskId, reason);
    } else if (role === 'HEAD') {
      response = await taskService.head.rejectTask(taskId, reason);
    } else if (role === 'ADMIN') {
      response = await taskService.admin.rejectTask(taskId, reason);
    } else {
      return { success: false, error: 'Invalid role for rejections' };
    }

    if (response.error) {
      return { success: false, error: response.error };
    }

    // Refresh data after rejection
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
