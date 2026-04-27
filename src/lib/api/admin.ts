import api from './axios';
import type { ApiResponse } from './types';

export interface StarTierLimits {
  platinum: number;
  gold: number;
  silver: number;
}

export interface StarLimits {
  lead: StarTierLimits;
  member: StarTierLimits;
}

// Star usage per user
export interface UserStarUsage {
  user_id: string;
  name: string;
  email: string;
  role: string;
  platinum_used: number;
  platinum_total: number;
  gold_used: number;
  gold_total: number;
  silver_used: number;
  silver_total: number;
}

// Overall star usage structure
export interface StarUsage {
  lead: {
    used: StarTierLimits;
    limit: StarTierLimits;
    remaining: StarTierLimits;
  };
  member: {
    used: StarTierLimits;
    limit: StarTierLimits;
    remaining: StarTierLimits;
  };
  users?: UserStarUsage[];
}

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

// Helper to extract array from various API response structures
export const extractArray = (res: any): any[] => {
  return res?.data?.data || res?.data?.usage || res?.data || res || [];
};

export const adminApi = {
  /**
   * Get star limits configuration
   * GET /admin/star-limits
   */
  async getStarLimits(): Promise<ApiResponse<StarLimits>> {
    try {
      const response = await api.get('/admin/star-limits');
      return { data: unwrapResponse<StarLimits>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Update star limits configuration
   * PATCH /admin/star-limits
   */
  async updateStarLimits(newLimits: StarLimits): Promise<ApiResponse<StarLimits>> {
    try {
      const response = await api.patch('/admin/star-limits', newLimits);
      return { data: unwrapResponse<StarLimits>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get current star usage
   * GET /admin/star-usage
   */
  async getStarUsage(): Promise<ApiResponse<StarUsage>> {
    try {
      const response = await api.get('/admin/star-usage');
      const unwrapped = unwrapResponse<StarUsage>(response.data);
      console.log('Star Usage API Response:', unwrapped);
      return { data: unwrapped, error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
};

export default adminApi;
