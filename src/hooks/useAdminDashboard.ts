'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { taskService, type TaskStatsDto } from '@/services/task.service';
import { adminDashboardApi } from '@/services/dashboard.service';
import type { Task, TaskStatus, TaskPriority } from '@/lib/types';

export interface AdminDashboardData {
  // All Tasks Overview
  allTasks: Task[];
  pendingApprovals: Task[];
  overdueTasks: Task[];
  rejectedTasks: Task[];
  
  // Tenant-wide Stats
  stats: TaskStatsDto | null;
  tenantAnalytics: {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    rejectedTasks: number;
    overdueTasks: number;
    statusDistribution: { status: string; count: number; percentage: number }[];
    priorityDistribution: { priority: string; count: number }[];
  } | null;
  
  // Organization Data
  orgTree: {
    id: string;
    name: string;
    type: 'company' | 'division' | 'department' | 'team';
    parentId: string | null;
    children: unknown[];
    users: { id: string; name: string; email: string; role: string; avatar_url?: string }[];
  } | null;
  
  // System Metrics
  taskTrends: { date: string; created: number; completed: number }[];
  levelDistribution: { level: number; count: number; percentage: number }[];
  starDistribution: { type: 'silver' | 'gold' | 'platinum'; count: number; percentage: number }[];
  
  // Filters available
  availableDepartments: string[];
  availableRoles: string[];
}

export interface UseAdminDashboardReturn {
  data: AdminDashboardData;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  
  // Actions
  approveTask: (taskId: string, feedback?: string) => Promise<{ success: boolean; error?: string }>;
  rejectTask: (taskId: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  createTask: (data: {
    title: string;
    description: string;
    priority: TaskPriority;
    deadline?: string;
    assignedToId: string;
  }) => Promise<{ success: boolean; error?: string; task?: Task }>;
  updateTask: (taskId: string, data: Partial<Task>) => Promise<{ success: boolean; error?: string }>;
  deleteTask: (taskId: string) => Promise<{ success: boolean; error?: string }>;
  bulkAssignTasks: (data: {
    title: string;
    description: string;
    priority: TaskPriority;
    deadline?: string;
    assignedToIds: string[];
  }) => Promise<{ success: boolean; error?: string; tasks?: Task[] }>;
  
  // Filters
  filters: {
    status?: TaskStatus;
    priority?: TaskPriority;
    department?: string;
    role?: string;
    search?: string;
  };
  setFilters: (filters: Partial<{ status?: TaskStatus; priority?: TaskPriority; department?: string; role?: string; search?: string }>) => void;
}

export function useAdminDashboard(): UseAdminDashboardReturn {
  const token = useAuthStore((state) => state.token);
  const [filters, setFiltersState] = useState<{
    status?: TaskStatus;
    priority?: TaskPriority;
    department?: string;
    role?: string;
    search?: string;
  }>({});
  
  const [data, setData] = useState<AdminDashboardData>({
    allTasks: [],
    pendingApprovals: [],
    overdueTasks: [],
    rejectedTasks: [],
    stats: null,
    tenantAnalytics: null,
    orgTree: null,
    taskTrends: [],
    levelDistribution: [],
    starDistribution: [],
    availableDepartments: [],
    availableRoles: []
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
      // Build filter params
      const filterParams = {
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority }),
        ...(filters.search && { search: filters.search }),
        limit: 100
      };

      // Parallel API calls for better performance
      const [
        allTasksRes,
        pendingApprovalsRes,
        tenantAnalyticsRes,
        taskTrendsRes,
        levelDistributionRes,
        starDistributionRes,
        orgTreeRes
      ] = await Promise.all([
        // Task data
        taskService.admin.getAllTasks(filterParams),
        taskService.admin.getPendingApprovals({ limit: 50 }),
        taskService.admin.getTenantAnalytics(),
        
        // Analytics data
        adminDashboardApi.getTaskTrends(30),
        adminDashboardApi.getLevelDistribution(),
        adminDashboardApi.getStarDistribution(),
        adminDashboardApi.getOrgTree()
      ]);

      // Check for errors - but don't treat empty results as errors
      const errors: string[] = [];
      const isNotFoundError = (err: string) => err.toLowerCase().includes('not found');

      if (allTasksRes.error && !isNotFoundError(allTasksRes.error)) errors.push(`All Tasks: ${allTasksRes.error}`);
      if (pendingApprovalsRes.error && !isNotFoundError(pendingApprovalsRes.error)) errors.push(`Pending Approvals: ${pendingApprovalsRes.error}`);
      if (tenantAnalyticsRes.error) errors.push(`Tenant Analytics: ${tenantAnalyticsRes.error}`);
      if (taskTrendsRes.error) errors.push(`Task Trends: ${taskTrendsRes.error}`);
      if (levelDistributionRes.error) errors.push(`Level Distribution: ${levelDistributionRes.error}`);
      if (starDistributionRes.error) errors.push(`Star Distribution: ${starDistributionRes.error}`);
      if (orgTreeRes.error) errors.push(`Org Tree: ${orgTreeRes.error}`);

      if (errors.length > 0) {
        setError(errors.join('; '));
      } else {
        setError(null);
      }

      const allTasks = allTasksRes.data?.tasks || [];
      const rejectedTasks = allTasks.filter(t => t.status === 'REJECTED');
      const overdueTasks = allTasks.filter(t => {
        if (!t.deadline) return false;
        const deadline = new Date(t.deadline);
        const now = new Date();
        return deadline < now && t.status !== 'APPROVED' && t.status !== 'REJECTED';
      });

      // Calculate stats from tasks
      const totalTasks = allTasks.length || 1;
      const statusCounts = allTasks.reduce((acc, task) => {
        acc[task.status] = (acc[task.status] || 0) + 1;
        return acc;
      }, {} as Record<TaskStatus, number>);

      const stats: TaskStatsDto = {
        total: totalTasks,
        assigned: statusCounts['ASSIGNED'] || 0,
        inProgress: statusCounts['IN_PROGRESS'] || 0,
        submitted: statusCounts['SUBMITTED'] || 0,
        approved: statusCounts['APPROVED'] || 0,
        rejected: statusCounts['REJECTED'] || 0,
        overdue: overdueTasks.length
      };

      // Extract available departments and roles from org tree
      const orgTree = orgTreeRes.data;
      const availableDepartments: string[] = [];
      const availableRoles: string[] = ['ADMIN', 'HEAD', 'LEAD', 'EMPLOYEE'];

      if (orgTree) {
        // Extract department names from org tree
        const extractDepartments = (node: typeof orgTree) => {
          if (node.type === 'department' || node.type === 'division') {
            availableDepartments.push(node.name);
          }
          node.children?.forEach(extractDepartments);
        };
        extractDepartments(orgTree);
      }

      setData({
        allTasks,
        pendingApprovals: pendingApprovalsRes.data?.tasks || [],
        overdueTasks,
        rejectedTasks,
        stats,
        tenantAnalytics: tenantAnalyticsRes.data,
        orgTree,
        taskTrends: taskTrendsRes.data || [],
        levelDistribution: levelDistributionRes.data || [],
        starDistribution: starDistributionRes.data || [],
        availableDepartments: [...new Set(availableDepartments)],
        availableRoles
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch admin dashboard data');
    } finally {
      setLoading(false);
    }
  }, [token, filters]);

  // Fetch when token or filters change
  useEffect(() => {
    if (token) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [token, filters.status, filters.priority, filters.search, fetchData]);

  const refetch = useCallback(() => {
    if (token) {
      fetchData();
    }
  }, [token, fetchData]);

  const setFilters = useCallback((newFilters: Partial<typeof filters>) => {
    setFiltersState(prev => ({ ...prev, ...newFilters }));
  }, []);

  const approveTask = useCallback(async (taskId: string, feedback?: string): Promise<{ success: boolean; error?: string }> => {
    const response = await taskService.admin.approveTask(taskId, feedback);
    
    if (response.error) {
      return { success: false, error: response.error };
    }

    refetch();
    return { success: true };
  }, [refetch]);

  const rejectTask = useCallback(async (taskId: string, reason: string): Promise<{ success: boolean; error?: string }> => {
    const response = await taskService.admin.rejectTask(taskId, reason);
    
    if (response.error) {
      return { success: false, error: response.error };
    }

    refetch();
    return { success: true };
  }, [refetch]);

  const createTask = useCallback(async (taskData: {
    title: string;
    description: string;
    priority: TaskPriority;
    deadline?: string;
    assignedToId: string;
  }): Promise<{ success: boolean; error?: string; task?: Task }> => {
    const response = await taskService.admin.createTask(taskData);
    
    if (response.error) {
      return { success: false, error: response.error };
    }

    refetch();
    return { success: true, task: response.data || undefined };
  }, [refetch]);

  const updateTask = useCallback(async (taskId: string, taskData: Partial<Task>): Promise<{ success: boolean; error?: string }> => {
    // Convert Task partial to UpdateTaskDto format
    const updateData = {
      title: taskData.title,
      description: taskData.description,
      priority: taskData.priority,
      deadline: taskData.deadline || undefined,
      assignedToId: taskData.assignedToId,
      attachments: taskData.attachments
    };
    const response = await taskService.admin.updateTask(taskId, updateData);
    
    if (response.error) {
      return { success: false, error: response.error };
    }

    refetch();
    return { success: true };
  }, [refetch]);

  const deleteTask = useCallback(async (taskId: string): Promise<{ success: boolean; error?: string }> => {
    const response = await taskService.admin.deleteTask(taskId);
    
    if (response.error) {
      return { success: false, error: response.error };
    }

    refetch();
    return { success: true };
  }, [refetch]);

  const bulkAssignTasks = useCallback(async (data: {
    title: string;
    description: string;
    priority: TaskPriority;
    deadline?: string;
    assignedToIds: string[];
  }): Promise<{ success: boolean; error?: string; tasks?: Task[] }> => {
    const response = await taskService.lead.bulkAssignTasks(data);
    
    if (response.error) {
      return { success: false, error: response.error };
    }

    refetch();
    return { success: true, tasks: response.data?.tasks };
  }, [refetch]);

  return {
    data,
    loading,
    error,
    refetch,
    approveTask,
    rejectTask,
    createTask,
    updateTask,
    deleteTask,
    bulkAssignTasks,
    filters,
    setFilters
  };
}

export default useAdminDashboard;
