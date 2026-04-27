import api from '@/lib/api/axios';
import type { ApiResponse, Task, User } from '@/lib/types';

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

// ============================================
// TYPES
// ============================================

export interface OverviewStats {
  total_users: number;
  active_users: number;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  xp_awarded_total: number;
  stars_awarded_total: number;
}

export interface TaskTrendData {
  date: string;
  created: number;
  completed: number;
}

export interface LevelDistributionData {
  level: number;
  count: number;
  percentage: number;
}

export interface StarDistributionData {
  type: 'silver' | 'gold' | 'platinum';
  count: number;
  percentage: number;
}

export interface OrgNode {
  id: string;
  name: string;
  type: 'company' | 'division' | 'department' | 'team';
  parentId: string | null;
  children: OrgNode[];
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar_url?: string;
  }[];
}

export interface PerformerData {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
  xp: number;
  level: number;
  tasks_completed: number;
  stars_received: number;
  // Backend may return progress.totalXP instead of xp directly
  progress?: {
    totalXP?: number;
  };
}

export interface TeamPerformanceData {
  team_id: string;
  team_name: string;
  lead_name: string;
  members_count: number;
  total_xp: number;
  tasks_completed: number;
  average_xp_per_member: number;
}

export interface TeamTaskStats {
  total: number;
  pending: number;
  in_progress: number;
  submitted: number;
  approved: number;
  rejected: number;
  overdue: number;
}

export interface TeamOverview {
  team_id: string;
  team_name: string;
  lead_id: string;
  lead_name: string;
  members_count: number;
  total_xp: number;
  tasks_completed: number;
  pending_approvals: number;
  active_tasks: number;
}

export interface MyTaskStats {
  total: number;
  pending: number;
  in_progress: number;
  submitted: number;
  approved: number;
  rejected: number;
}

export interface MyXPData {
  total_xp: number;
  current_level: number;
  xp_to_next_level: number;
  xp_progress_percentage: number;
  weekly_xp: number;
  monthly_xp: number;
}

export interface MyStarsData {
  total_stars: number;
  silver_stars: number;
  gold_stars: number;
  platinum_stars: number;
  stars_received_this_month: number;
}

export interface MyLevelData {
  current_level: number;
  grade: string;
  xp_in_current_level: number;
  xp_needed_for_next: number;
  total_xp: number;
}

// ============================================
// ADMIN DASHBOARD AGGREGATE
// ============================================

export interface RoleBreakdown {
  admin: number;
  head: number;
  lead: number;
  employee: number;
}

export interface StarLimitConfig {
  starType: string;
  limitPerQuarter: number;
}

export interface UserStarUsage {
  id: string;
  name: string;
  email: string;
  used: number;
  limit: number;
  percentage: number;
  isOverLimit: boolean;
  isNearLimit: boolean;
}

export interface StarLimitStatus {
  role: string;
  userCount: number;
  used: number;
  total: number;
  percentage: number;
  isNearLimit: boolean;
  isOverLimit: boolean;
  limits: StarLimitConfig[];
  userUsage: UserStarUsage[];
}

export interface OverdueTask {
  id: string;
  title: string;
  deadline: string;
  status: string;
  priority: string;
  assignedTo: {
    id: string;
    name: string;
    email: string;
  };
  daysOverdue: number;
}

export interface LimitAlert {
  id: string;
  name: string;
  email: string;
  used: number;
  limit: number;
  percentage: number;
  alertType: 'exceeded' | 'warning';
}

export interface Alerts {
  usersExceedingLimits: LimitAlert[];
  usersNearLimits: LimitAlert[];
  overdueTasksCount: number;
  overdueTasks: OverdueTask[];
  inactiveUsersCount: number;
}

export interface TopPerformer {
  rank: number;
  id: string;
  name: string;
  email: string;
  role: string;
  xp: number;
  level: number;
  orgUnitName: string | null;
}

export interface LowActivityUser {
  id: string;
  name: string;
  email: string;
  role: string;
  xp: number;
  hasNoTasks: boolean;
  hasNoRecentXP: boolean;
  lastLoginAt: string | null;
  orgUnitName: string | null;
}

export interface OrgStats {
  teams: number;
  heads: number;
  leads: number;
  employees: number;
}

export interface QuarterInfo {
  id: string;
  startDate: string;
  endDate: string;
}

export interface AdminDashboardPayload {
  // KPI Cards
  totalUsers: number;
  roleBreakdown: RoleBreakdown;
  activeUsers24h: number;
  inactiveUsers7d: number;
  inactiveUsers30d: number;
  starsGivenThisQuarter: number;
  totalStarsAllowed: number;
  overdueTasksCount: number;
  tasksCompleted: number;

  // Organization Snapshot
  orgStats: OrgStats;

  // Star Limit Status
  starLimits: StarLimitStatus[];

  // Alerts Panel
  alerts: Alerts;

  // Top Performers (Top 3)
  topPerformers: TopPerformer[];

  // Low Activity Users
  lowActivityUsers: LowActivityUser[];

  // Recent Activity
  recentActivity: {
    id: string;
    action: string;
    entity: string;
    message: string;
    userEmail?: string;
    createdAt: string;
  }[];

  // Metadata
  lastUpdated: string;
  quarterInfo: QuarterInfo | null;
}

// ============================================
// ADMIN APIs
// ============================================

export const adminDashboardApi = {
  /**
   * Get complete admin dashboard data in one call
   * GET /analytics/admin/dashboard
   */
  async getDashboard(): Promise<ApiResponse<AdminDashboardPayload>> {
    try {
      const response = await api.get('/analytics/admin/dashboard');
      return { data: unwrapResponse<AdminDashboardPayload>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
  /**
   * Get admin overview stats
   * GET /analytics/overview
   */
  async getAdminOverview(): Promise<ApiResponse<OverviewStats>> {
    try {
      const response = await api.get('/analytics/overview');
      return { data: unwrapResponse<OverviewStats>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get task trends over time
   * GET /analytics/tenant/task-trends
   */
  async getTaskTrends(days: number = 30): Promise<ApiResponse<TaskTrendData[]>> {
    try {
      const response = await api.get('/analytics/tenant/task-trends', {
        params: { days }
      });
      return { data: unwrapResponse<TaskTrendData[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get level distribution across all users
   * GET /analytics/company/level-distribution
   */
  async getLevelDistribution(): Promise<ApiResponse<LevelDistributionData[]>> {
    try {
      const response = await api.get('/analytics/company/level-distribution');
      return { data: unwrapResponse<LevelDistributionData[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get star distribution (Silver/Gold/Platinum)
   * GET /analytics/tenant/star-distribution
   */
  async getStarDistribution(): Promise<ApiResponse<StarDistributionData[]>> {
    try {
      const response = await api.get('/analytics/tenant/star-distribution');
      return { data: unwrapResponse<StarDistributionData[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get organization hierarchy tree
   * GET /org/hierarchy
   */
  async getOrgTree(): Promise<ApiResponse<OrgNode>> {
    try {
      const response = await api.get('/org/tree');
      return { data: unwrapResponse<OrgNode>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  }
};

// ============================================
// HEAD APIs
// ============================================

export const headDashboardApi = {
  /**
   * Get company performance trends
   * GET /analytics/company/performance-trends
   */
  async getPerformanceTrends(days: number = 30): Promise<ApiResponse<{ date: string; xp: number; tasks: number }[]>> {
    try {
      const response = await api.get('/analytics/company/performance-trends', {
        params: { days }
      });
      return { data: unwrapResponse<{ date: string; xp: number; tasks: number }[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get top performers in company
   * GET /analytics/company/top-performers
   */
  async getTopPerformers(limit: number = 10): Promise<ApiResponse<PerformerData[]>> {
    try {
      const response = await api.get('/analytics/company/top-performers', {
        params: { limit }
      });
      return { data: unwrapResponse<PerformerData[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get low performers in company
   * GET /analytics/company/low-performers
   */
  async getLowPerformers(limit: number = 10): Promise<ApiResponse<PerformerData[]>> {
    try {
      const response = await api.get('/analytics/company/low-performers', {
        params: { limit }
      });
      return { data: unwrapResponse<PerformerData[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get team performance breakdown
   * GET /analytics/company/team-performance
   */
  async getTeamPerformance(): Promise<ApiResponse<TeamPerformanceData[]>> {
    try {
      const response = await api.get('/analytics/company/team-performance');
      return { data: unwrapResponse<TeamPerformanceData[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get level distribution across company
   * GET /analytics/company/level-distribution
   */
  async getLevelDistribution(): Promise<ApiResponse<LevelDistributionData[]>> {
    try {
      const response = await api.get('/analytics/company/level-distribution');
      return { data: unwrapResponse<LevelDistributionData[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get star distribution across company
   * GET /analytics/company/star-distribution
   */
  async getStarDistribution(): Promise<ApiResponse<StarDistributionData[]>> {
    try {
      const response = await api.get('/analytics/company/star-distribution');
      return { data: unwrapResponse<StarDistributionData[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  }
};

// ============================================
// LEAD APIs
// ============================================

export const leadDashboardApi = {
  /**
   * Get team tasks
   * GET /tasks/team
   */
  async getTeamTasks(): Promise<ApiResponse<Task[]>> {
    try {
      const response = await api.get('/tasks/team');
      return { data: unwrapResponse<Task[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get pending approvals (submitted tasks)
   * GET /tasks/team?status=submitted
   */
  async getPendingApprovals(): Promise<ApiResponse<Task[]>> {
    try {
      const response = await api.get('/tasks/team', {
        params: { status: 'submitted' }
      });
      return { data: unwrapResponse<Task[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get team overview
   * GET /analytics/team/overview
   */
  async getTeamOverview(): Promise<ApiResponse<TeamOverview>> {
    try {
      const response = await api.get('/analytics/team/overview');
      return { data: unwrapResponse<TeamOverview>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get team task statistics
   * GET /analytics/team/task-stats
   */
  async getTeamTaskStats(): Promise<ApiResponse<TeamTaskStats>> {
    try {
      const response = await api.get('/analytics/team/task-stats');
      return { data: unwrapResponse<TeamTaskStats>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Approve a submitted task
   * POST /tasks/:id/approve
   */
  async approveTask(taskId: string, feedback?: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.post(`/tasks/${taskId}/approve`, { feedback });
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Reject a submitted task
   * POST /tasks/:id/reject
   */
  async rejectTask(taskId: string, feedback: string): Promise<ApiResponse<Task>> {
    try {
      const response = await api.post(`/tasks/${taskId}/reject`, { feedback });
      return { data: unwrapResponse<Task>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  }
};

// ============================================
// EMPLOYEE APIs
// ============================================

export const employeeDashboardApi = {
  /**
   * Get my tasks
   * GET /tasks/my-tasks
   */
  async getMyTasks(status?: string): Promise<ApiResponse<Task[]>> {
    try {
      const params = status ? { status } : undefined;
      const response = await api.get('/tasks/my-tasks', { params });
      return { data: unwrapResponse<Task[]>(response.data), error: null };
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
        rejected: stats.tasks_rejected || stats.rejected || 0
      };
      return { data: taskStats, error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my XP data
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
        weekly_xp: 0,
        monthly_xp: 0
      };
      return { data: xpData, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch XP data';
      console.error('[DashboardService] getMyXP failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Get my stars data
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
        stars_received_this_month: stats.stars_received_this_month || 0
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

      const levelData: MyLevelData = {
        current_level: currentLevel,
        grade: stats.grade || stats.current_grade || 'Nebula',
        xp_in_current_level: xpInCurrentLevel,
        xp_needed_for_next: xpNeededForNext,
        total_xp: totalXP
      };
      return { data: levelData, error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  }
};

// ============================================
// EXPORT ALL
// ============================================

export const dashboardService = {
  admin: adminDashboardApi,
  head: headDashboardApi,
  lead: leadDashboardApi,
  employee: employeeDashboardApi
};

export default dashboardService;
