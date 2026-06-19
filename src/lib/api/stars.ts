import api from './axios';
import type { ApiResponse, PaginatedResponse } from './types';
import type { StarAward, StarType } from '@/lib/types';

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

export interface AwardStarData {
  to_user_id: string;
  type: StarType;
  reason: string;
  task_id?: string;
  category?: string;
  achievement?: string;
}

export interface StarStats {
  total_received: number;
  total_given: number;
  by_type: {
    silver: number;
    gold: number;
    platinum: number;
  };
  recent_awards: StarAward[];
}

export interface MyStarStats {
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
    xpValue: number;
    category: string;
    awardedBy: string;
    reason?: string;
    createdAt: string;
  }>;
}

export interface StarCapacity {
  starLimit: number | null;
  starsUsed: number;
  starsRemaining: number | null;
}

export interface StarQuota {
  role: string;
  quota: Record<'SILVER' | 'GOLD' | 'PLATINUM', { used: number; limit: number; remaining: number }>;
}

export const starsApi = {
  /**
   * Get per-star-type quota for current user (HEAD/LEAD)
   * GET /stars/my-quota
   */
  async getMyQuota(): Promise<ApiResponse<StarQuota>> {
    try {
      const response = await api.get('/stars/my-quota');
      return { data: unwrapResponse<StarQuota>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my star capacity (HEAD/LEAD)
   * GET /stars/my-capacity
   */
  async getMyStarCapacity(): Promise<ApiResponse<StarCapacity>> {
    try {
      const response = await api.get('/stars/my-capacity');
      return { data: unwrapResponse<StarCapacity>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get all stars with pagination
   * GET /stars
   */
  async getStars(page = 1, limit = 10): Promise<ApiResponse<PaginatedResponse<StarAward>>> {
    try {
      const response = await api.get(`/stars?page=${page}&limit=${limit}`);
      return { data: unwrapResponse<PaginatedResponse<StarAward>>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my received stars
   * GET /stars/my-stats
   */
  async getMyStars(page = 1, limit = 10): Promise<ApiResponse<PaginatedResponse<StarAward>>> {
    try {
      const response = await api.get(`/stars/my-stats?page=${page}&limit=${limit}`);
      return { data: unwrapResponse<PaginatedResponse<StarAward>>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get my star statistics
   * GET /stars/my-stats
   */
  async getMyStarStats(): Promise<ApiResponse<MyStarStats>> {
    try {
      const response = await api.get('/stars/my-stats');
      return { data: unwrapResponse<MyStarStats>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Award a star to a user
   * POST /stars
   */
  async awardStar(data: AwardStarData): Promise<ApiResponse<StarAward>> {
    try {
      // Map frontend fields to backend DTO
      const payload = {
        awardedToId: data.to_user_id,
        type: data.type.toUpperCase(), // Ensure uppercase for backend enum
        note: data.reason,
        taskId: data.task_id,
        reason: data.achievement || data.reason
      };
      const response = await api.post('/stars', payload);
      return { data: unwrapResponse<StarAward>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get star statistics (admin/analytics)
   * GET /stars/stats
   */
  async getStarStats(): Promise<ApiResponse<StarStats>> {
    try {
      const response = await api.get('/stars/stats');
      return { data: unwrapResponse<StarStats>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get stars received by a specific user
   * GET /stars/user/:userId
   */
  async getUserStars(userId: string, page = 1, limit = 10): Promise<ApiResponse<PaginatedResponse<StarAward>>> {
    try {
      const response = await api.get(`/stars/user/${userId}?page=${page}&limit=${limit}`);
      return { data: unwrapResponse<PaginatedResponse<StarAward>>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
};

export default starsApi;
