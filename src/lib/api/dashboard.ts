import api from './axios';
import type { ApiResponse, PaginatedResponse } from './types';

// Dashboard data types
export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalTasks: number;
  completedTasks: number;
  totalStars: number;
  totalXP: number;
  averageXP: number;
  averageLevel: number;
  period: string;
  percentageChange: {
    users: number;
    tasks: number;
    stars: number;
    xp: number;
  };
}

export interface TeamStats {
  totalMembers: number;
  summary: {
    totalXP: number;
    averageXP: number;
    averageLevel: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    completionRate: number;
    totalStars: number;
    averageStars: number;
  };
  topPerformer: {
    userId: string;
    userName: string;
    totalXP: number;
    level: number;
  };
  members: Array<{
    userId: string;
    userName: string;
    totalXP: number;
    level: number;
    grade?: string;
    tasksCount: number;
    starsCount: number;
  }>;
}

export interface StarCategory {
  type: 'SILVER' | 'GOLD' | 'PLATINUM';
  count: number;
  totalXP: number;
}

export interface StarDistribution {
  period: string;
  distribution: Record<string, { count: number; totalXP: number }>;
  summary: {
    silver: number;
    gold: number;
    platinum: number;
    total: number;
  };
  trendsOverTime: Array<{
    type: string;
    period: string;
    count: number;
  }>;
}

export interface TaskTrends {
  period: string;
  granularity: string;
  trends: Array<{
    date: string;
    created: number;
    completed: number;
  }>;
}

export interface PerformanceTrends {
  period: string;
  granularity: string;
  trends: Array<{
    date: string;
    totalXP: number;
    avgXP: number;
    starsAwarded: number;
    totalXPFromStars: number;
    completedTasks: number;
  }>;
  summary: {
    totalXP: number;
    totalStars: number;
    totalCompletedTasks: number;
  };
}

export interface TopPerformer {
  userId: string;
  userName: string;
  email: string;
  role: string;
  orgUnitName?: string;
  totalXP: number;
  level: number;
  grade?: string;
}

export interface TeamPerformance {
  orgUnitId: string;
  orgUnitName: string;
  orgUnitType: string;
  totalUsers: number;
  metrics: {
    totalXP: number;
    averageXP: number;
    averageLevel: number;
    totalStars: number;
    averageStars: number;
    totalTasks: number;
    completedTasks: number;
    completionRate: number;
  } | null;
}

export interface LevelDistribution {
  totalUsers: number;
  distribution: Array<{
    level: number;
    userCount: number;
    totalXP: number;
    averageXP: number;
  }>;
  summary: {
    averageLevel: number;
    maxLevel: number;
  };
}

export interface TeamTaskStats {
  leadId: string;
  period: string;
  teamSize: number;
  summary: {
    totalTasks: number;
    completedTasks: number;
    completionRate: number;
    overdueTasks: number;
  };
  byStatus: Record<string, number>;
  byPriority: Record<string, number>;
  recentTasks: Array<{
    taskId: string;
    title: string;
    status: string;
    priority: string;
    assignedTo: string;
    deadline: string;
    createdAt: string;
  }>;
}

export interface LeadRosterMember {
  userId: string;
  userName: string;
  email: string;
  role: string;
  totalXP: number;
  level: number;
  tasksCompleted: number;
  stars: number;
}

export interface LeadDashboardData {
  summary: {
    teamMembers: number;
    teamXP: number;
    pendingReviews: number;
    myPendingTasks: number;
  };
  myTasks: {
    active: number;
    pendingReview: number;
    due: number;
    completed: number;
    total: number;
  };
  teamManagement: {
    pendingSubmissions: number;
    pendingProposals: number;
    activeTasks: number;
    completedTasks: number;
    totalTasks: number;
  };
  roster: LeadRosterMember[];
}

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

export interface DashboardSummary {
  starsGivenThisMonth: number;
  starsGivenLastMonth: number;
  activeMembers: number;
  activeMembersLastMonth: number;
  starsRemaining: number;
  starsTotal: number;
  pendingApprovalsCount: number;
}

export interface RecentActivityItem {
  id: string;
  type: 'star_given' | 'star_received' | 'task_completed' | 'level_up' | 'user_joined' | 'achievement';
  message: string;
  time: string;
  userId?: string;
}

export const dashboardApi = {
  /**
   * Get dashboard summary KPIs (HEAD)
   * GET /analytics/head-summary
   */
  async getDashboardSummary(): Promise<ApiResponse<DashboardSummary>> {
    try {
      const response = await api.get('/analytics/head-summary');
      return { data: unwrapResponse<DashboardSummary>(response.data), error: null };
    } catch (error: any) {
      if (error.response?.status === 403 || error.response?.status === 404) {
        console.warn('GET /analytics/head-summary not implemented yet');
        return { data: null, error: null };
      }
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get recent activity feed (HEAD)
   * GET /activity/head-recent
   */
  async getRecentActivity(limit = 10): Promise<ApiResponse<RecentActivityItem[]>> {
    try {
      const response = await api.get('/analytics/head-recent-activity', { params: { limit } });
      return { data: unwrapResponse<RecentActivityItem[]>(response.data), error: null };
    } catch (error: any) {
      if (error.response?.status === 403 || error.response?.status === 404) {
        console.warn('GET /analytics/head-recent-activity not implemented yet');
        return { data: [], error: null };
      }
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get admin overview stats
   * GET /analytics/overview
   */
  async getAdminStats(): Promise<ApiResponse<AdminStats>> {
    try {
      const response = await api.get('/analytics/overview');
      return { data: unwrapResponse<AdminStats>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get task trends for admin
   * GET /analytics/tenant/task-trends
   */
  async getTaskTrends(dateFrom?: string, dateTo?: string): Promise<ApiResponse<TaskTrends>> {
    try {
      const params = dateFrom && dateTo ? `?dateFrom=${dateFrom}&dateTo=${dateTo}` : '';
      const response = await api.get(`/analytics/tenant/task-trends${params}`);
      return { data: unwrapResponse<TaskTrends>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get star distribution for admin
   * GET /analytics/tenant/star-distribution
   */
  async getStarDistribution(dateFrom?: string, dateTo?: string): Promise<ApiResponse<StarDistribution>> {
    try {
      const params = dateFrom && dateTo ? `?dateFrom=${dateFrom}&dateTo=${dateTo}` : '';
      const response = await api.get(`/analytics/tenant/star-distribution${params}`);
      return { data: unwrapResponse<StarDistribution>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get company performance trends (for Head)
   * GET /analytics/company/performance-trends
   */
  async getPerformanceTrends(dateFrom?: string, dateTo?: string): Promise<ApiResponse<PerformanceTrends>> {
    try {
      const params = dateFrom && dateTo ? `?dateFrom=${dateFrom}&dateTo=${dateTo}` : '';
      const response = await api.get(`/analytics/company/performance-trends${params}`);
      return { data: unwrapResponse<PerformanceTrends>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get top performers
   * GET /analytics/company/top-performers
   */
  async getTopPerformers(limit: number = 10): Promise<ApiResponse<TopPerformer[]>> {
    try {
      const response = await api.get(`/analytics/company/top-performers?limit=${limit}`);
      return { data: unwrapResponse<TopPerformer[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get low performers
   * GET /analytics/company/low-performers
   */
  async getLowPerformers(limit: number = 10): Promise<ApiResponse<TopPerformer[]>> {
    try {
      const response = await api.get(`/analytics/company/low-performers?limit=${limit}`);
      return { data: unwrapResponse<TopPerformer[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get team performance breakdown
   * GET /analytics/company/team-performance
   */
  async getTeamPerformance(dateFrom?: string, dateTo?: string): Promise<ApiResponse<TeamPerformance[]>> {
    try {
      const params = dateFrom && dateTo ? `?dateFrom=${dateFrom}&dateTo=${dateTo}` : '';
      const response = await api.get(`/analytics/company/team-performance${params}`);
      return { data: unwrapResponse<TeamPerformance[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get level distribution
   * GET /analytics/company/level-distribution
   */
  async getLevelDistribution(): Promise<ApiResponse<LevelDistribution>> {
    try {
      const response = await api.get('/analytics/company/level-distribution');
      return { data: unwrapResponse<LevelDistribution>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get company star distribution (for Head)
   * GET /analytics/company/star-distribution
   */
  async getCompanyStarDistribution(dateFrom?: string, dateTo?: string): Promise<ApiResponse<StarDistribution>> {
    try {
      const params = dateFrom && dateTo ? `?dateFrom=${dateFrom}&dateTo=${dateTo}` : '';
      const response = await api.get(`/analytics/company/star-distribution${params}`);
      return { data: unwrapResponse<StarDistribution>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get team overview for lead
   * GET /analytics/team/overview
   */
  async getTeamOverview(): Promise<ApiResponse<TeamStats>> {
    try {
      const response = await api.get('/analytics/team/overview');
      return { data: unwrapResponse<TeamStats>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get team task stats for lead
   * GET /analytics/team/task-stats
   */
  async getTeamTaskStats(dateFrom?: string, dateTo?: string): Promise<ApiResponse<TeamTaskStats>> {
    try {
      const params = dateFrom && dateTo ? `?dateFrom=${dateFrom}&dateTo=${dateTo}` : '';
      const response = await api.get(`/analytics/team/task-stats${params}`);
      return { data: unwrapResponse<TeamTaskStats>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get lead dashboard aggregate data
   * GET /analytics/lead/dashboard
   */
  async getLeadDashboard(): Promise<ApiResponse<LeadDashboardData>> {
    try {
      const response = await api.get('/analytics/lead/dashboard');
      return { data: unwrapResponse<LeadDashboardData>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
};

export default dashboardApi;
