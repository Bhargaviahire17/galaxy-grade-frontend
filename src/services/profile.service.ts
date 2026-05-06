import api from '@/lib/api/axios';
import type { User, Task } from '@/lib/types';

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

// ============================================
// API RESPONSE TYPES (Backend camelCase)
// ============================================

interface BackendXPStats {
  totalXP: number;
  thisMonth: number;
  thisQuarter: number;
  thisYear: number;
  bySource: Record<string, number>;
  recentTransactions: Array<{
    id: string;
    userId: string;
    tenantId: string;
    source: string;
    xpAmount: number;
    referenceId?: string;
    metadata?: Record<string, any>;
    createdAt: string;
  }>;
}

interface BackendStarStats {
  totalStars: number;
  totalXP: number;
  starsByType: {
    SILVER: number;
    GOLD: number;
    PLATINUM: number;
  };
  recentStars: Array<{
    id: string;
    type: string;
    awardedBy: { id: string; name: string };
    awardedTo: { id: string; name: string };
    reason: string;
    createdAt: string;
  }>;
}

interface BackendLevelInfo {
  currentLevel: number;
  currentGrade: string;
  totalXP: number;
  xpToNextLevel: number;
  progressPercentage: number;
  nextLevel: number;
}

// ============================================
// NORMALIZED TYPES (Frontend use)
// ============================================

export interface XPStats {
  totalXp: number;
  monthlyXp: number;
  quarterlyXp: number;
  yearlyXp: number;
  bySource: Record<string, number>;
  recentTransactions: BackendXPStats['recentTransactions'];
}

export interface StarStats {
  totalStars: number;
  totalXp: number;
  silverStars: number;
  goldStars: number;
  platinumStars: number;
  recentStars: BackendStarStats['recentStars'];
}

export interface LevelInfo {
  level: number;
  grade: string;
  xp: number;
  xpToNext: number;
  progress: number;
  nextLevel: number;
}

export interface TaskStats {
  total: number;
  pending: number;
  inProgress: number;
  submitted: number;
  completed: number;
}

export interface UserTasks {
  pending: Task[];
  in_progress: Task[];
  submitted: Task[];
  completed: Task[];
  all: Task[];
}

export interface ActivityItem {
  id: string;
  type: 'task_completed' | 'star_received' | 'level_up' | 'task_submitted' | 'task_assigned';
  title: string;
  description: string;
  xp_change?: number;
  timestamp: string;
  metadata?: {
    task_title?: string;
    star_type?: string;
    from_user_name?: string;
    previous_level?: number;
    new_level?: number;
  };
}

// ============================================
// ADMIN PROFILE SUMMARY TYPES
// ============================================

export interface AdminIdentity {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  tenantDomain?: string;
  tenantStatus?: string;
  lastLoginAt: string | null;
  accountStatus: 'Active' | 'Inactive';
  isFirstLogin: boolean;
  createdAt: string;
}

export interface AdminPermissions {
  canManageUsers: boolean;
  canManageTeams: boolean;
  canManageTasks: boolean;
  canAssignStars: boolean;
  canConfigureSystem: boolean;
  canViewAnalytics: boolean;
  canManageOrganization: boolean;
  canAccessCommandCenter: boolean;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface SecurityInfo {
  lastLoginAt: string | null;
  accountStatus: 'Active' | 'Inactive';
  forcePasswordChange: boolean;
}

export interface AdminProfileSummary {
  identity: AdminIdentity;
  recentActivity: AuditLogEntry[];
  permissions: AdminPermissions;
  security: SecurityInfo;
  lastUpdated: string;
}

export interface LeadProfileData {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    xp: number;
    level: number;
  };
  manager: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  teamMembers: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
  }>;
  tasks: Task[];
  stats: {
    totalTasks: number;
    completed: number;
    pending: number;
    active: number;
  };
}

// Generic API response wrapper
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}


// ============================================
// UNIFIED PROFILE RESPONSE TYPE (Optimized API)
// ============================================

export interface UnifiedProfileResponse {
  profile: {
    id: string;
    name: string;
    email: string;
    role: string;
    tenantId: string | null;
    managerId: string | null;
    orgUnitId: string | null;
    isActive: boolean;
    isFirstLogin: boolean;
    createdAt: string;
    manager?: {
      id: string;
      name: string;
      email: string;
    } | null;
    orgUnit?: {
      id: string;
      name: string;
      type: string;
    } | null;
  };
  stats: {
    tasks: {
      total: number;
      pending: number;
      inProgress: number;
      submitted: number;
      completed: number;
      rejected: number;
      revision: number;
    } | null;
    stars: {
      totalStars: number;
      totalXP: number;
      silverStars: number;
      goldStars: number;
      platinumStars: number;
    } | null;
    level: {
      level: number;
      grade: string;
      xp: number;
      xpToNext: number;
      progress: number;
      nextLevel: number;
    } | null;
    taskDetails?: {
      overdue: number;
      recentTasks: Array<{
        id: string;
        title: string;
        status: string;
        deadline: string | null;
      }>;
    } | null;
  } | null;
}

// ============================================
// PROFILE SERVICE
// ============================================

export const profileService = {
  /**
   * Get current user profile
   * GET /users/me
   */
  async getMe(): Promise<ApiResponse<User>> {
    try {
      const response = await api.get('/users/me');
      return { data: unwrapResponse<User>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch user profile';
      console.error('[ProfileService] getMe failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Get current user XP stats
   * GET /xp/me - Auto-creates XP record if missing
   */
  async getMyXP(): Promise<ApiResponse<XPStats>> {
    try {
      const response = await api.get('/xp/me');
      // Handle response format: { success: true, data: xp }
      const responseData = response.data;
      const xpData = responseData.data || responseData;

      // Map backend response to normalized frontend format
      const normalized: XPStats = {
        totalXp: xpData.totalXP || 0,
        monthlyXp: 0, // Calculated from recentTransactions if needed
        quarterlyXp: 0, // Calculated from recentTransactions if needed
        yearlyXp: 0, // Calculated from recentTransactions if needed
        bySource: {},
        recentTransactions: xpData.recentTransactions || [],
      };

      return { data: normalized, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch XP stats';
      console.error('[ProfileService] getMyXP failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Get current user stars stats
   * GET /stars/my-stats
   */
  async getMyStars(): Promise<ApiResponse<StarStats>> {
    try {
      const response = await api.get('/stars/my-stats');
      const backendData = unwrapResponse<BackendStarStats>(response.data);
      
      // Map backend camelCase to normalized frontend format
      const normalized: StarStats = {
        totalStars: backendData.totalStars || 0,
        totalXp: backendData.totalXP || 0,
        silverStars: backendData.starsByType?.SILVER || 0,
        goldStars: backendData.starsByType?.GOLD || 0,
        platinumStars: backendData.starsByType?.PLATINUM || 0,
        recentStars: backendData.recentStars || [],
      };
      
      return { data: normalized, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch star stats';
      console.error('[ProfileService] getMyStars failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Get current user level info
   * GET /levels/my-level
   */
  async getMyLevel(): Promise<ApiResponse<LevelInfo>> {
    try {
      const response = await api.get('/levels/my-level');
      const backendData = unwrapResponse<BackendLevelInfo>(response.data);
      
      // Map backend camelCase to normalized frontend format
      const normalized: LevelInfo = {
        level: backendData.currentLevel || 1,
        grade: backendData.currentGrade || 'Beginner',
        xp: backendData.totalXP || 0,
        xpToNext: backendData.xpToNextLevel || 0,
        progress: backendData.progressPercentage || 0,
        nextLevel: backendData.nextLevel || 2,
      };
      
      return { data: normalized, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch level info';
      console.error('[ProfileService] getMyLevel failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Get current user tasks
   * GET /tasks/my-tasks
   */
  async getMyTasks(): Promise<ApiResponse<UserTasks>> {
    try {
      const response = await api.get('/tasks/my-tasks');
      console.log('RAW TASK RESPONSE:', response);
      console.log('RAW TASK DATA:', response.data);

      const raw = response.data;
      let tasks: Task[];
      if (Array.isArray(raw)) {
        tasks = raw;
      } else if (Array.isArray(raw?.tasks)) {
        tasks = raw.tasks;
      } else if (Array.isArray(raw?.data?.tasks)) {
        tasks = raw.data.tasks;
      } else if (Array.isArray(raw?.data)) {
        tasks = raw.data;
      } else {
        tasks = [];
      }

      const safeFilter = (status: string) => (Array.isArray(tasks) ? tasks : []).filter(t => t.status === status);

      const userTasks: UserTasks = {
        pending: safeFilter('ASSIGNED'),
        in_progress: safeFilter('IN_PROGRESS'),
        submitted: safeFilter('SUBMITTED'),
        completed: safeFilter('APPROVED'),
        all: tasks,
      };
      
      return { data: userTasks, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch tasks';
      console.error('[ProfileService] getMyTasks failed:', message);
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
      const stats = unwrapResponse<{
        total: number;
        pending: number;
        inProgress: number;
        submitted: number;
        completed: number;
      }>(response.data);
      
      const normalized: TaskStats = {
        total: stats.total || 0,
        pending: stats.pending || 0,
        inProgress: stats.inProgress || 0,
        submitted: stats.submitted || 0,
        completed: stats.completed || 0,
      };
      
      return { data: normalized, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch task stats';
      console.error('[ProfileService] getTaskStats failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Get comprehensive admin profile summary
   * GET /profile/admin/summary
   * Returns system control overview for ADMIN users (non-gamified)
   */
  async getAdminProfileSummary(): Promise<ApiResponse<AdminProfileSummary>> {
    try {
      const response = await api.get('/profile/admin/summary');
      const data = unwrapResponse<AdminProfileSummary>(response.data);
      return { data, error: null };
    } catch (error: any) {
      if (error.response?.status === 403) {
        return { data: null, error: 'forbidden' };
      }
      const message = error.response?.data?.message || error.message || 'Failed to fetch admin profile summary';
      console.error('[ProfileService] getAdminProfileSummary failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Get lead profile summary
   * GET /profile/lead
   */
  async getLeadProfile(): Promise<ApiResponse<LeadProfileData>> {
    try {
      const response = await api.get('/profile/lead');
      const data = unwrapResponse<LeadProfileData>(response.data);
      return {
        data: {
          ...data,
          tasks: Array.isArray(data.tasks) ? data.tasks : [],
          teamMembers: Array.isArray(data.teamMembers) ? data.teamMembers : [],
        },
        error: null,
      };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch lead profile';
      console.error('[ProfileService] getLeadProfile failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * Change user password
   * PATCH /profile/change-password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await api.patch('/profile/change-password', {
        currentPassword,
        newPassword,
      });
      return { data: unwrapResponse<{ message: string }>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to change password';
      console.error('[ProfileService] changePassword failed:', message);
      return { data: null, error: message };
    }
  },

  /**
   * OPTIMIZED: Get complete user profile with all stats in ONE API call
   * GET /profile/me
   * Returns: user profile, XP, level, stars, task stats, overdue count
   * Eliminates "Too many requests" errors
   */
  async getMyProfileOptimized(): Promise<ApiResponse<UnifiedProfileResponse>> {
    try {
      const response = await api.get('/profile/me');
      const data = unwrapResponse<UnifiedProfileResponse>(response.data);
      return { data, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch profile';
      console.error('[ProfileService] getMyProfileOptimized failed:', message);
      return { data: null, error: message };
    }
  },

};

export default profileService;
