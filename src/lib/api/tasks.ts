import api from './axios';
import type { ApiResponse, PaginatedResponse } from './types';
import type { Task, TaskFilters, TaskStatus } from '@/lib/types';

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

export interface CreateTaskData {
  title: string;
  description: string;
  assigned_to: string;
  due_date: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  xp_reward?: number;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  submission_note?: string;
  rejection_reason?: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  in_progress: number;
  pending: number;
  overdue: number;
}

export const tasksApi = {
  /**
   * Get all tasks with filters
   * GET /tasks
   */
  async getTasks(filters?: TaskFilters): Promise<ApiResponse<PaginatedResponse<Task>>> {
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
      return { data: unwrapResponse<PaginatedResponse<Task>>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my tasks (assigned to current user)
   * GET /tasks/my-tasks
   */
  async getMyTasks(filters?: TaskFilters): Promise<ApiResponse<PaginatedResponse<Task>>> {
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
      // Backend returns { data: tasks[], total, page, totalPages }
      // Return the full paginated structure, not unwrapped
      return { data: response.data as PaginatedResponse<Task>, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get task statistics
   * GET /tasks/stats
   */
  async getTaskStats(): Promise<ApiResponse<TaskStats>> {
    try {
      const response = await api.get('/tasks/stats');
      return { data: unwrapResponse<TaskStats>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get team tasks (for leads)
   * GET /tasks/team
   */
  async getTeamTasks(filters?: TaskFilters): Promise<ApiResponse<PaginatedResponse<Task>>> {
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
      return { data: unwrapResponse<PaginatedResponse<Task>>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get pending approvals (for leads/managers)
   * GET /tasks/pending-approvals
   */
  async getPendingApprovals(filters?: TaskFilters): Promise<ApiResponse<PaginatedResponse<Task>>> {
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
      return { data: unwrapResponse<PaginatedResponse<Task>>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get single task by ID
   * GET /tasks/:id
   */
  async getTask(id: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.get(`/tasks/${id}`);
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Create new task
   * POST /tasks
   */
  async createTask(data: CreateTaskData): Promise<ApiResponse<Task>> {
    try {
      const response = await api.post('/tasks', data);
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Update task
   * PATCH /tasks/:id
   */
  async updateTask(id: string, data: UpdateTaskData): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${id}`, data);
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Delete task
   * DELETE /tasks/:id
   */
  async deleteTask(id: string): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/tasks/${id}`);
      return { data: unwrapResponse<void>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Submit task for approval
   * PATCH /tasks/:id/submit
   */
  async submitTask(id: string, submissionNote?: string): Promise<ApiResponse<Task>> {
    try {
      const payload: any = {};
      if (submissionNote) {
        payload.description = submissionNote;
      }
      const response = await api.patch(`/tasks/${id}/submit`, payload);
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Approve task
   * PATCH /tasks/:id/approve
   */
  async approveTask(id: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${id}/approve`);
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Reject task
   * PATCH /tasks/:id/reject
   */
  async rejectTask(id: string, reason: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${id}/reject`, { rejectionReason: reason });
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Reassign task (SUBMITTED → REASSIGNED)
   * PATCH /tasks/:id/reassign
   */
  async reassignTask(id: string, feedbackNote: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${id}/reassign`, { feedbackNote });
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Approve a self-initiated task proposal
   * PATCH /tasks/:id/approve
   */
  async approveProposal(id: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${id}/approve`);
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Reject a self-initiated task proposal
   * PATCH /tasks/:id/reject
   */
  async rejectProposal(id: string, rejectionReason: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.patch(`/tasks/${id}/reject`, { rejectionReason });
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
};

export default tasksApi;
