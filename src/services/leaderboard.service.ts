import api from '@/lib/api/axios';
import type { ApiResponse, User, UserRole, GradeLevel } from '@/lib/types';

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

// ============================================
// TYPES
// ============================================

export interface LeaderboardRanking {
  rank: number;
  userId: string;
  userName: string;
  role: string;
  value: number; // XP value
  level: number;
  grade: string;
  change: number; // rank change from previous period
  orgUnitName?: string;
  stars?: {
    silver: number;
    gold: number;
    platinum: number;
    total: number;
  };
}

export interface LeaderboardData {
  period: string;
  category: 'xp' | 'stars' | 'tasks' | 'level';
  rankings: LeaderboardRanking[];
  lastUpdated: string;
}

export interface LeaderboardEntry {
  rank: number;
  user: User;
  xp: number;
  level: number;
  grade?: GradeLevel;
  orgUnitName?: string;
  stars?: {
    silver: number;
    gold: number;
    platinum: number;
    total: number;
  };
}

export interface LeaderboardFilters {
  limit?: number;
  dateFrom?: string;
  dateTo?: string;
  period?: 'all_time' | 'quarter' | 'month';
}

// ============================================
// TYPES - NEW LEADERBOARD API RESPONSE
// ============================================

export interface LeaderboardRangeEntry {
  rank: number;
  id: string;
  name: string;
  xp: number;
  level: number;
  grade: string;
  orgUnitName: string | null;
  role: string;
}

export type LeaderboardRange = 'all' | 'month' | 'quarter';

// ============================================
// LEADERBOARD SERVICE
// ============================================

export const leaderboardService = {
  /**
   * Get dynamic leaderboard with range filter - NEW API
   * GET /analytics/leaderboard/range?range=all|month|quarter
   * Returns top 10 users sorted by XP for the given time period
   */
  async getLeaderboardWithRange(
    range: LeaderboardRange = 'all'
  ): Promise<ApiResponse<LeaderboardEntry[]>> {
    try {
      const response = await api.get(`/analytics/leaderboard/range?range=${range}`);
      const data = unwrapResponse<LeaderboardRangeEntry[]>(response.data);

      if (!Array.isArray(data)) {
        return { data: [], error: null };
      }

      // Transform to LeaderboardEntry structure
      const leaderboard: LeaderboardEntry[] = data.map((entry) => ({
        rank: entry.rank,
        user: {
          id: entry.id,
          name: entry.name,
          email: '', // Not provided by leaderboard API
          role: (entry.role as UserRole) || 'EMPLOYEE',
          tenantId: '', // Not provided
          isActive: true,
          isFirstLogin: false,
          xp: entry.xp ?? 0,
          level: entry.level ?? calculateLevel(entry.xp ?? 0),
          grade: (entry.grade as GradeLevel) || calculateGrade(entry.level ?? 1),
        },
        xp: entry.xp ?? 0,
        level: entry.level ?? calculateLevel(entry.xp ?? 0),
        grade: (entry.grade as GradeLevel) || calculateGrade(entry.level ?? 1),
        orgUnitName: entry.orgUnitName || undefined,
      }));

      return { data: leaderboard, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get constellation leaderboard - ranked by XP (legacy method)
   * GET /analytics/leaderboard
   */
  async getLeaderboard(filters?: LeaderboardFilters): Promise<ApiResponse<LeaderboardEntry[]>> {
    try {
      const params = new URLSearchParams();
      if (filters?.limit) {
        params.append('limit', String(filters.limit));
      }
      if (filters?.dateFrom) {
        params.append('dateFrom', filters.dateFrom);
      }
      if (filters?.dateTo) {
        params.append('dateTo', filters.dateTo);
      }

      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get(`/analytics/leaderboard${query}`);
      const data = unwrapResponse<LeaderboardData>(response.data);

      // Transform backend response to LeaderboardEntry structure
      const leaderboard: LeaderboardEntry[] = data.rankings.map((ranking) => ({
        rank: ranking.rank,
        user: {
          id: ranking.userId,
          name: ranking.userName,
          email: '', // Not provided by leaderboard API
          role: (ranking.role as UserRole) || 'EMPLOYEE',
          tenantId: '', // Not provided
          isActive: true,
          isFirstLogin: false,
          xp: ranking.value ?? 0,
          level: ranking.level ?? calculateLevel(ranking.value ?? 0),
          grade: (ranking.grade as GradeLevel) || calculateGrade(ranking.level ?? 1),
          // Add stars data if available
          total_stars: ranking.stars?.total ?? 0,
          gold_stars: ranking.stars?.gold ?? 0,
          silver_stars: ranking.stars?.silver ?? 0,
          platinum_stars: ranking.stars?.platinum ?? 0,
        },
        xp: ranking.value ?? 0,
        level: ranking.level ?? calculateLevel(ranking.value ?? 0),
        grade: (ranking.grade as GradeLevel) || calculateGrade(ranking.level ?? 1),
        orgUnitName: ranking.orgUnitName,
        // Add stars at entry level too
        stars: ranking.stars,
      }));

      return { data: leaderboard, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get XP stats for a specific user (to enrich leaderboard data)
   * GET /xp/:userId/stats
   */
  async getUserXPStats(userId: string): Promise<ApiResponse<{ totalXP: number; level: number }>> {
    try {
      const response = await api.get(`/xp/${userId}/stats`);
      const data = unwrapResponse<{ totalXP: number; level: number }>(response.data);
      return { data, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

};

// Helper functions for XP/level calculations
function calculateLevel(xp: number): number {
  const XP_PER_LEVEL = 1000;
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

function calculateGrade(level: number): GradeLevel {
  if (level >= 50) return 'Universe';
  if (level >= 35) return 'Galaxy';
  if (level >= 20) return 'Supernova';
  if (level >= 10) return 'Star';
  if (level >= 5) return 'Comet';
  return 'Nebula';
}

export default leaderboardService;
