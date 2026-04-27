import api from '@/lib/api/axios';

// Helper to unwrap backend response
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

// ============================================
// TYPES
// ============================================

export interface AdminIdentity {
  id: string;
  name: string;
  email: string;
  role: string;
  organization: string;
  tenantDomain?: string;
  tenantStatus?: string;
  lastLoginAt?: string;
  accountStatus: 'Active' | 'Inactive';
  isFirstLogin: boolean;
  memberSince: string;
}

export interface SystemSnapshot {
  totalUsers: number;
  totalTeams: number;
  totalTasks: number;
  totalStarsDistributed: number;
}

export interface RecentAction {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface AdminActivity {
  usersCreated: number;
  tasksCreated: number;
  starsAssigned: number;
  recentActions: RecentAction[];
}

export interface UserManagementSummary {
  totalUsers: number;
  byRole: Record<string, number>;
}

export interface StarLimitsConfig {
  [role: string]: {
    [starType: string]: number;
  };
}

export interface XPSystemStatus {
  isConfigured: boolean;
  levelConfigs: number;
}

export interface ActiveQuarter {
  id: string;
  name: string;
  year: number;
  quarter: number;
  startDate: string;
  endDate: string;
}

export interface SystemOverview {
  userManagement: UserManagementSummary;
  starLimits: StarLimitsConfig;
  xpSystem: XPSystemStatus;
  activeQuarter: ActiveQuarter | null;
}

export interface SecurityInfo {
  lastLoginAt?: string;
  accountStatus: 'Active' | 'Inactive';
  forcePasswordChange: boolean;
}

export interface AdminProfileData {
  identity: AdminIdentity;
  systemSnapshot: SystemSnapshot;
  adminActivity: AdminActivity;
  systemOverview: SystemOverview;
  security: SecurityInfo;
  lastUpdated: string;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

// ============================================
// ADMIN PROFILE SERVICE
// ============================================

export const adminProfileService = {
  /**
   * Get admin profile summary
   * GET /profile/admin/summary
   */
  async getAdminProfileSummary(): Promise<ApiResponse<AdminProfileData>> {
    try {
      const response = await api.get('/profile/admin/summary');
      return { data: unwrapResponse<AdminProfileData>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch admin profile';
      console.error('[AdminProfileService] getAdminProfileSummary failed:', message);
      return { data: null, error: message };
    }
  },
};

export default adminProfileService;
