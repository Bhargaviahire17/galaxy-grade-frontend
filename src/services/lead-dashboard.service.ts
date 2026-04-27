import api from '@/lib/api/axios';
import type { ApiResponse, User } from '@/lib/types';

// ============================================
// TYPES
// ============================================

export interface TeamLeaderboardEntry {
  user: User;
  xp: number;
  tasksCompleted: number;
  stars: number;
}

// ============================================
// LEAD DASHBOARD SERVICE
// ============================================

export const leadDashboardService = {
  /**
   * Get team leaderboard - top performers
   * GET /analytics/team/overview (members array)
   */
  async getTeamLeaderboard(): Promise<ApiResponse<TeamLeaderboardEntry[]>> {
    try {
      const response = await api.get('/analytics/team/overview');
      const raw = response?.data ?? {};
      // Backend returns { members: [...], totalMembers, summary, ... }
      const members: any[] = Array.isArray(raw.members) ? raw.members
        : Array.isArray(raw.data?.members) ? raw.data.members
        : Array.isArray(raw) ? raw
        : [];

      const leaderboard: TeamLeaderboardEntry[] = members.map((entry: any) => ({
        user: {
          id: entry.userId || entry.user?.id || '',
          name: entry.userName || entry.user?.name || 'Unknown',
          email: entry.user?.email || '',
          role: entry.user?.role || 'EMPLOYEE',
          tenantId: entry.user?.tenantId || '',
          isActive: entry.user?.isActive ?? true,
          isFirstLogin: entry.user?.isFirstLogin ?? false,
          avatar_url: entry.user?.avatar_url,
          total_stars: entry.starsCount || entry.user?.total_stars || 0,
        },
        xp: entry.totalXP ?? entry.xp ?? 0,
        tasksCompleted: entry.tasksCount ?? entry.tasksCompleted ?? 0,
        stars: entry.starsCount ?? entry.stars ?? 0,
      }));

      return { data: leaderboard, error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: [], error: message };
    }
  },
};

export default leadDashboardService;
