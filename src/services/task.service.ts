import api from '@/lib/api/axios';
import type { ApiResponse, Task, UserRole, TaskStatus } from '@/lib/types';

// ============================================
// TYPES - Aligned with Backend DTOs
// ============================================

export interface TaskFilterDto {
  status?: TaskStatus;
  assignedToId?: string;
  assignedById?: string;
  deadlineFrom?: string;
  deadlineTo?: string;
  createdFrom?: string;
  createdTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface CreateTaskDto {
  title: string;
  description: string;
  xpReward?: number;
  xpValue?: number;
  rewardStars?: 'SILVER' | 'GOLD' | 'PLATINUM';
  deadline?: string;
  assignedToId: string;
  attachments?: unknown;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string;
  xpReward?: number;
  deadline?: string;
  assignedToId?: string;
  attachments?: unknown;
}

export interface TaskStatsDto {
  total: number;
  assigned: number;
  inProgress: number;
  submitted: number;
  approved: number;
  rejected: number;
  overdue: number;
}

export interface PaginatedTasksResponse {
  tasks: Task[];
  total: number;
  page: number;
  totalPages: number;
}

export interface BulkAssignTaskDto {
  title: string;
  description: string;
  xpReward?: number;
  deadline?: string;
  assignedToIds: string[];
  attachments?: unknown;
}

export interface BulkUpdateStatusDto {
  taskIds: string[];
  status: TaskStatus;
  comment?: string;
}

export interface TaskApprovalData {
  feedback?: string;
  xpAward?: number;
  starType?: 'silver' | 'gold' | 'platinum';
}

export interface TaskRewardDto {
  starType: 'SILVER' | 'GOLD' | 'PLATINUM';
  appreciationNote?: string;
}

// ============================================
// EMPLOYEE APIs - "My Missions"
// ============================================

export const employeeTaskApi = {
  /**
   * Get my tasks (assigned to current user)
   * GET /tasks/my-tasks
   */
  async getMyTasks(filters?: TaskFilterDto): Promise<ApiResponse<PaginatedTasksResponse>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get(`/tasks/my-tasks${query}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch tasks' };
    }
  },

  /**
   * Get my task statistics
   * GET /tasks/stats
   */
  async getMyTaskStats(): Promise<ApiResponse<TaskStatsDto>> {
    try {
      const response = await api.get('/tasks/stats');
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch stats' };
    }
  },

  /**
   * Start a task (ASSIGNED → IN_PROGRESS)
   * PATCH /tasks/:id/start
   */
  async startTask(taskId: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/start`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to start task' };
    }
  },

  /**
   * Submit task for approval (IN_PROGRESS | REASSIGNED → SUBMITTED)
   * PATCH /tasks/:id/submit
   */
  async submitTask(taskId: string, data?: { description?: string; submissionLinks?: string[]; overdueReason?: string }): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/submit`, data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to submit task' };
    }
  },

  /**
   * Propose a self-initiated task (EMPLOYEE only)
   * POST /tasks/propose
   */
  async proposeTask(data: { title: string; description: string }): Promise<ApiResponse<Task>> {
    try {
      const response = await api.post('/tasks/propose', data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to propose task' };
    }
  }
};

// ============================================
// LEAD APIs - "Mission Control"
// ============================================

export const leadTaskApi = {
  /**
   * Get team tasks for lead
   * GET /tasks/team
   */
  async getTeamTasks(filters?: TaskFilterDto): Promise<ApiResponse<PaginatedTasksResponse>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get(`/tasks/team${query}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch team tasks' };
    }
  },

  /**
   * Get pending approvals for lead
   * GET /tasks/pending-approvals
   */
  async getPendingApprovals(filters?: TaskFilterDto): Promise<ApiResponse<PaginatedTasksResponse>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get(`/tasks/pending-approvals${query}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch pending approvals' };
    }
  },

  /**
   * Create a new task
   * POST /tasks
   */
  async createTask(data: CreateTaskDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.post('/tasks', data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to create task' };
    }
  },

  /**
   * Approve a task (SUBMITTED → APPROVED + XP + Star)
   * PATCH /tasks/:id/approve
   */
  async approveTask(taskId: string, reward?: TaskRewardDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/approve`, reward ?? {});
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to approve task' };
    }
  },

  /**
   * Reject a task (SUBMITTED → REJECTED)
   * PATCH /tasks/:id/reject
   */
  async rejectTask(taskId: string, reason: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reject`, { rejectionReason: reason });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reject task' };
    }
  },

  /**
   * Reassign task (SUBMITTED → REASSIGNED)
   * PATCH /tasks/:id/reassign
   */
  async reassignTask(taskId: string, feedbackNote: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reassign`, { feedbackNote });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reassign task' };
    }
  },

  /**
   * Approve a self-initiated task proposal (PENDING_APPROVAL → APPROVED)
   * PATCH /tasks/:id/approve
   */
  async approveProposal(taskId: string, reward?: TaskRewardDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/approve`, reward ?? {});
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to approve proposal' };
    }
  },

  /**
   * Reject a self-initiated task proposal (PENDING_APPROVAL → REJECTED)
   * PATCH /tasks/:id/reject
   */
  async rejectProposal(taskId: string, rejectionReason: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reject`, { rejectionReason });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reject proposal' };
    }
  },

  /**
   * Request revision for a submitted task (SUBMITTED → REVISION)
   * PATCH /tasks/:id/revision
   */
  async requestRevision(taskId: string, feedbackNote: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/revision`, { feedbackNote });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to request revision' };
    }
  },

  /**
   * Update a task
   * PUT /tasks/:id
   */
  async updateTask(taskId: string, data: UpdateTaskDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.put(`/tasks/${taskId}`, data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to update task' };
    }
  },

  /**
   * Delete a task
   * DELETE /tasks/:id
   */
  async deleteTask(taskId: string): Promise<ApiResponse<void>> {
    try {
      await api.delete(`/tasks/${taskId}`);
      return { data: undefined, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to delete task' };
    }
  },

  /**
   * Bulk assign tasks to multiple users
   * POST /tasks/bulk-assign
   */
  async bulkAssignTasks(data: BulkAssignTaskDto): Promise<ApiResponse<{ tasks: Task[]; errors: string[] }>> {
    try {
      const response = await api.post('/tasks/bulk-assign', data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to bulk assign tasks' };
    }
  },

  /**
   * Bulk update task status
   * POST /tasks/bulk-update-status
   */
  async bulkUpdateStatus(data: BulkUpdateStatusDto): Promise<ApiResponse<{ updated: number; errors: string[] }>> {
    try {
      const response = await api.post('/tasks/bulk-update-status', data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to bulk update status' };
    }
  }
};

// ============================================
// HEAD APIs - "Strategic View"
// ============================================

export const headTaskApi = {
  /**
   * Create a new task (HEAD assigns to LEAD)
   * POST /tasks
   */
  async createTask(data: CreateTaskDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.post('/tasks', data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to create task' };
    }
  },

  /**
   * Get all tasks in org unit with filtering
   * GET /tasks
   */
  async getOrgTasks(filters?: TaskFilterDto): Promise<ApiResponse<PaginatedTasksResponse>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get(`/tasks${query}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch org tasks' };
    }
  },

  /**
   * Get task analytics
   * GET /analytics/tasks
   */
  async getTaskAnalytics(period?: string): Promise<ApiResponse<{
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
    averageCompletionTime: number;
    rejectionRate: number;
    trends: { date: string; created: number; completed: number }[];
  }>> {
    try {
      const params = period ? `?period=${period}` : '';
      const response = await api.get(`/analytics/tasks${params}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch analytics' };
    }
  },

  /**
   * Get pending approvals for org unit
   * GET /tasks/pending-approvals
   */
  async getPendingApprovals(filters?: TaskFilterDto): Promise<ApiResponse<PaginatedTasksResponse>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get(`/tasks/pending-approvals${query}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch pending approvals' };
    }
  },

  /**
   * Get delayed tasks
   * GET /tasks/overdue
   */
  async getDelayedTasks(): Promise<ApiResponse<Task[]>> {
    try {
      const response = await api.get('/tasks/overdue');
      const delayedTasks = response.data?.data?.delayedTasks || [];
      return { data: delayedTasks, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch delayed tasks' };
    }
  },

  /**
   * Approve task proposal
   * PATCH /tasks/:id/approve
   */
  async approveProposal(taskId: string, reward?: TaskRewardDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/approve`, reward ?? {});
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to approve proposal' };
    }
  },

  /**
   * Reject task proposal
   * PATCH /tasks/:id/reject
   */
  async rejectProposal(taskId: string, rejectionReason: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reject`, { rejectionReason });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reject proposal' };
    }
  },

  /**
   * Approve task
   * PATCH /tasks/:id/approve
   */
  async approveTask(taskId: string, reward?: TaskRewardDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/approve`, reward ?? {});
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to approve task' };
    }
  },

  /**
   * Reject task
   * PATCH /tasks/:id/reject
   */
  async rejectTask(taskId: string, reason: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reject`, { rejectionReason: reason });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reject task' };
    }
  },

  /**
   * Reassign task (SUBMITTED → REASSIGNED)
   * PATCH /tasks/:id/reassign
   */
  async reassignTask(taskId: string, feedbackNote: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reassign`, { feedbackNote });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reassign task' };
    }
  },

  /**
   * Request revision for a submitted task (SUBMITTED → REVISION)
   * PATCH /tasks/:id/revision
   */
  async requestRevision(taskId: string, feedbackNote: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/revision`, { feedbackNote });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to request revision' };
    }
  }
};

// ============================================
// ADMIN APIs - "System Control"
// ============================================

export const adminTaskApi = {
  /**
   * Get all tasks in tenant
   * GET /tasks
   */
  async getAllTasks(filters?: TaskFilterDto): Promise<ApiResponse<PaginatedTasksResponse>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get(`/tasks${query}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch all tasks' };
    }
  },

  /**
   * Get tenant-wide task analytics
   * GET /analytics/overview + /analytics/tasks
   */
  async getTenantAnalytics(): Promise<ApiResponse<{
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    rejectedTasks: number;
    overdueTasks: number;
    statusDistribution: { status: string; count: number; percentage: number }[];
  }>> {
    try {
      // Fetch both overview and task analytics in parallel
      const [overviewRes, tasksRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/analytics/tasks')
      ]);
      
      const overview = overviewRes.data;
      const tasks = tasksRes.data;
      
      const analytics = {
        totalTasks: overview.total_tasks || 0,
        completedTasks: overview.completed_tasks || 0,
        pendingTasks: overview.pending_tasks || 0,
        inProgressTasks: overview.in_progress_tasks || 0,
        rejectedTasks: tasks.rejectedTasks || 0,
        overdueTasks: tasks.overdueTasks || 0,
        statusDistribution: tasks.statusDistribution || []
      };
      
      return { data: analytics, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch tenant analytics' };
    }
  },

  /**
   * Create task for any user
   * POST /tasks
   */
  async createTask(data: CreateTaskDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.post('/tasks', data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to create task' };
    }
  },

  /**
   * Update any task
   * PUT /tasks/:id
   */
  async updateTask(taskId: string, data: UpdateTaskDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.put(`/tasks/${taskId}`, data);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to update task' };
    }
  },

  /**
   * Delete any task
   * DELETE /tasks/:id
   */
  async deleteTask(taskId: string): Promise<ApiResponse<void>> {
    try {
      await api.delete(`/tasks/${taskId}`);
      return { data: undefined, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to delete task' };
    }
  },

  /**
   * Get pending approvals across tenant
   * GET /tasks/pending-approvals
   */
  async getPendingApprovals(filters?: TaskFilterDto): Promise<ApiResponse<PaginatedTasksResponse>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            params.append(key, String(value));
          }
        });
      }
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get(`/tasks/pending-approvals${query}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch pending approvals' };
    }
  },

  /**
   * Approve any task proposal
   * PATCH /tasks/:id/approve
   */
  async approveProposal(taskId: string, reward?: TaskRewardDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/approve`, reward ?? {});
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to approve proposal' };
    }
  },

  /**
   * Reject any task proposal
   * PATCH /tasks/:id/reject
   */
  async rejectProposal(taskId: string, rejectionReason: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reject`, { rejectionReason });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reject proposal' };
    }
  },

  /**
   * Approve any task
   * PATCH /tasks/:id/approve
   */
  async approveTask(taskId: string, reward?: TaskRewardDto): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/approve`, reward ?? {});
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to approve task' };
    }
  },

  /**
   * Reject any task
   * PATCH /tasks/:id/reject
   */
  async rejectTask(taskId: string, reason: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reject`, { rejectionReason: reason });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reject task' };
    }
  },

  /**
   * Reassign task (SUBMITTED → REASSIGNED)
   * PATCH /tasks/:id/reassign
   */
  async reassignTask(taskId: string, feedbackNote: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${taskId}/reassign`, { feedbackNote });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to reassign task' };
    }
  }
};

// ============================================
// UNIFIED API EXPORT
// ============================================

export const taskService = {
  employee: employeeTaskApi,
  lead: leadTaskApi,
  head: headTaskApi,
  admin: adminTaskApi
};

export default taskService;
