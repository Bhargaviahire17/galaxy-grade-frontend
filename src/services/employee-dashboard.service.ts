import api from '@/lib/api/axios';
import type { ApiResponse, Task } from '@/lib/types';

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

// ============================================
// TYPES
// ============================================

export interface MyTaskStats {
  total: number;
  pending: number;
  in_progress: number;
  submitted: number;
  approved: number;
  rejected: number;
  overdue: number;
  due_today: number;
  high_priority: number;
}

export interface MyXPData {
  total_xp: number;
  current_level: number;
  xp_to_next_level: number;
  xp_progress_percentage: number;
  xp_in_current_level: number;
  weekly_xp: number;
  monthly_xp: number;
}

export interface MyStarsData {
  total_stars: number;
  silver_stars: number;
  gold_stars: number;
  platinum_stars: number;
  stars_received_this_month: number;
  recent_stars: {
    id: string;
    type: 'silver' | 'gold' | 'platinum';
    from_user_name: string;
    reason: string;
    created_at: string;
  }[];
}

export interface MyLevelData {
  current_level: number;
  grade: string;
  xp_in_current_level: number;
  xp_needed_for_next: number;
  total_xp: number;
  next_level: number;
  progress_percentage: number;
}

export interface ActivityItem {
  id: string;
  type: 'task_completed' | 'star_received' | 'level_up' | 'task_submitted' | 'task_assigned';
  title: string;
  description: string;
  xp_change?: number;
  created_at: string;
  metadata?: {
    task_title?: string;
    star_type?: string;
    from_user_name?: string;
    previous_level?: number;
    new_level?: number;
  };
}

// ============================================
// TYPES - Employee Dashboard Response
// ============================================

export interface EmployeeDashboardResponse {
  tasks: Task[];
  stats: {
    total: number;
    pending: number;
    inProgress: number;
    submitted: number;
    approved: number;
    rejected: number;
  };
  xp: {
    total: number;
    currentLevel: number;
    xpInCurrentLevel: number;
    xpToNextLevel: number;
    progressPercentage: number;
  };
  stars: {
    total: number;
    silver: number;
    gold: number;
    platinum: number;
  };
  level: {
    current: number;
    grade: string;
    nextLevel: number;
  };
  recentTasks: Task[];
}

// ============================================
// EMPLOYEE DASHBOARD SERVICE
// ============================================

export const employeeDashboardService = {
  /**
   * Get full employee dashboard data in a single API call
   * GET /analytics/dashboard/employee
   * Returns: tasks, stats, xp, stars, level, recentTasks
   */
  async getEmployeeDashboard(): Promise<ApiResponse<EmployeeDashboardResponse>> {
    try {
      const response = await api.get('/analytics/dashboard/employee');
      return { data: unwrapResponse<EmployeeDashboardResponse>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my tasks
   * GET /tasks/my-tasks
   */
  async getMyTasks(status?: string): Promise<ApiResponse<Task[]>> {
    try {
      const params = status ? { status } : undefined;
      const response = await api.get('/tasks/my-tasks', { params });
      // ResponseInterceptor: { success, data: { data: Task[], total, page, totalPages } }
      const envelope = unwrapResponse<any>(response.data); // peels interceptor → { data: Task[], ... }
      const tasks = Array.isArray(envelope) ? envelope : (envelope?.data ?? envelope);
      return { data: Array.isArray(tasks) ? tasks : [], error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my task statistics
   * GET /tasks/stats
   */
  async getMyTaskStats(): Promise<ApiResponse<MyTaskStats>> {
    try {
      const response = await api.get('/tasks/stats');
      const stats = unwrapResponse<any>(response.data);
      
      // Transform backend response to MyTaskStats structure
      const taskStats: MyTaskStats = {
        total: stats.total_tasks || stats.tasks_completed + stats.tasks_pending + stats.tasks_in_progress || 0,
        pending: stats.tasks_pending || stats.pending || 0,
        in_progress: stats.tasks_in_progress || stats.in_progress || 0,
        submitted: stats.tasks_submitted || stats.submitted || 0,
        approved: stats.tasks_completed || stats.completed || stats.approved || 0,
        rejected: stats.tasks_rejected || stats.rejected || 0,
        overdue: stats.overdue_tasks || stats.overdue || 0,
        due_today: stats.due_today || 0,
        high_priority: stats.high_priority || 0
      };
      
      return { data: taskStats, error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my XP stats
   * GET /xp/me - Auto-creates XP record if missing
   */
  async getMyXP(): Promise<ApiResponse<MyXPData>> {
    try {
      const response = await api.get('/xp/me');
      // Handle response format: { success: true, data: xp }
      const responseData = response.data;
      const stats = responseData.data || responseData;

      const totalXP = stats.totalXP || 0;
      const currentLevel = stats.level || 1;
      const xpPerLevel = 1000;
      const xpInCurrentLevel = totalXP % xpPerLevel;
      const xpToNext = xpPerLevel - xpInCurrentLevel;
      const progressPercentage = (xpInCurrentLevel / xpPerLevel) * 100;

      const xpData: MyXPData = {
        total_xp: totalXP,
        current_level: currentLevel,
        xp_to_next_level: xpToNext,
        xp_progress_percentage: progressPercentage,
        xp_in_current_level: xpInCurrentLevel,
        weekly_xp: 0,
        monthly_xp: 0
      };

      return { data: xpData, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch XP data';
      console.error('[EmployeeDashboardService] getMyXP failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Get my stars stats
   * GET /stars/my-stats
   */
  async getMyStars(): Promise<ApiResponse<MyStarsData>> {
    try {
      const response = await api.get('/stars/my-stats');
      const stats = unwrapResponse<any>(response.data);
      
      const starsData: MyStarsData = {
        total_stars: stats.total_stars || (stats.silver_stars || 0) + (stats.gold_stars || 0) + (stats.platinum_stars || 0),
        silver_stars: stats.silver_stars || 0,
        gold_stars: stats.gold_stars || 0,
        platinum_stars: stats.platinum_stars || 0,
        stars_received_this_month: stats.stars_received_this_month || 0,
        recent_stars: stats.recent_stars || []
      };
      
      return { data: starsData, error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my level data
   * GET /levels/my-level
   */
  async getMyLevel(): Promise<ApiResponse<MyLevelData>> {
    try {
      const response = await api.get('/levels/my-level');
      const stats = unwrapResponse<any>(response.data);
      
      const currentLevel = stats.current_level || stats.level || 1;
      const totalXP = stats.total_xp || stats.xp || 0;
      const xpPerLevel = 1000;
      const xpInCurrentLevel = totalXP % xpPerLevel;
      const xpNeededForNext = stats.xp_to_next_level || xpPerLevel - xpInCurrentLevel;
      const progressPercentage = (xpInCurrentLevel / xpPerLevel) * 100;
      
      const levelData: MyLevelData = {
        current_level: currentLevel,
        grade: stats.grade || stats.current_grade || 'Nebula',
        xp_in_current_level: xpInCurrentLevel,
        xp_needed_for_next: xpNeededForNext,
        total_xp: totalXP,
        next_level: currentLevel + 1,
        progress_percentage: progressPercentage
      };
      
      return { data: levelData, error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get recent activity
   * GET /analytics/my-activity (or fallback to constructing from other data)
   */
  async getMyActivity(limit: number = 10): Promise<ApiResponse<ActivityItem[]>> {
    try {
      // Try to get activity from a dedicated endpoint first
      const response = await api.get('/analytics/my-activity', { params: { limit } });
      return { data: unwrapResponse<ActivityItem[]>(response.data), error: null };
    } catch (error: any) {
      // If endpoint doesn't exist, return empty array - the component will handle this
      return { data: [], error: null };
    }
  },

  /**
   * Get tasks due today
   * GET /tasks/my-tasks?dueToday=true
   */
  async getTasksDueToday(): Promise<ApiResponse<Task[]>> {
    try {
      const response = await api.get('/tasks/my-tasks', { 
        params: { dueToday: true } 
      });
      return { data: unwrapResponse<Task[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get overdue tasks
   * GET /tasks/my-tasks?overdue=true
   */
  async getOverdueTasks(): Promise<ApiResponse<Task[]>> {
    try {
      const response = await api.get('/tasks/my-tasks', {
        params: { overdue: true }
      });
      return { data: unwrapResponse<Task[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get high priority tasks
   * GET /tasks/my-tasks?priority=high
   */
  async getHighPriorityTasks(): Promise<ApiResponse<Task[]>> {
    try {
      const response = await api.get('/tasks/my-tasks', { 
        params: { priority: 'high' } 
      });
      return { data: unwrapResponse<Task[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Propose a self-initiated task (EMPLOYEE only)
   * POST /tasks/propose
   */
  async proposeTask(data: {
    title: string;
    description: string;
  }): Promise<ApiResponse<Task>> {
    try {
      const response = await api.post('/tasks/propose', data);
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  }
};

export default employeeDashboardService;
