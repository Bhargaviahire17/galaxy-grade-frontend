import api from './axios';
import type { ApiResponse, PaginatedResponse } from './types';
import type { User } from '@/lib/types';

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: string;
  orgUnitId?: string;
  managerId?: string;
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  role?: string;
  orgUnitId?: string;
  managerId?: string;
  isActive?: boolean;
}

export interface UserFilters {
  page?: number;
  limit?: number;
  role?: string;
  orgUnitId?: string;
  managerId?: string;
  isActive?: boolean;
  search?: string;
}

export const usersApi = {
  /**
   * Get all users with filters
   * GET /users
   */
  async getUsers(filters?: UserFilters): Promise<ApiResponse<PaginatedResponse<User>>> {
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
      const response = await api.get(`/users${query}`);
      return { data: unwrapResponse<PaginatedResponse<User>>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get current user profile
   * GET /users/me
   */
  async getMe(): Promise<ApiResponse<User>> {
    try {
      const response = await api.get('/users/me');
      return { data: unwrapResponse<User>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get single user by ID
   * GET /users/:id
   */
  async getUser(id: string): Promise<ApiResponse<User>> {
    try {
      const response = await api.get(`/users/${id}`);
      return { data: unwrapResponse<User>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Create new user
   * POST /users
   */
  async createUser(data: CreateUserData): Promise<ApiResponse<User>> {
    try {
      const response = await api.post('/users', data);
      return { data: unwrapResponse<User>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Update user
   * PATCH /users/:id
   */
  async updateUser(id: string, data: UpdateUserData): Promise<ApiResponse<User>> {
    try {
      const response = await api.patch(`/users/${id}`, data);
      return { data: unwrapResponse<User>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Delete user
   * DELETE /users/:id
   */
  async deleteUser(id: string): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/users/${id}`);
      return { data: unwrapResponse<void>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get assignable users for task creation (role-scoped)
   * GET /users/assignable
   */
  async getAssignableUsers(): Promise<ApiResponse<User[]>> {
    try {
      const response = await api.get('/users/assignable');
      const payload = unwrapResponse<any>(response.data);
      const users: User[] = Array.isArray(payload) ? payload : payload?.data ?? [];
      return { data: users, error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get users by manager (team members)
   * GET /users/by-manager/:managerId
   */
  async getUsersByManager(managerId: string): Promise<ApiResponse<User[]>> {
    try {
      const response = await api.get(`/users/by-manager/${managerId}`);
      return { data: unwrapResponse<User[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Change password
   * POST /users/change-password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<ApiResponse<void>> {
    try {
      const response = await api.post('/users/change-password', {
        currentPassword,
        newPassword
      });
      return { data: unwrapResponse<void>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get organization tree based on manager relationships
   * GET /users/org-tree
   * Returns: HEAD → LEADS → EMPLOYEES hierarchy
   */
  async getOrgTree(): Promise<ApiResponse<User[]>> {
    try {
      const response = await api.get('/users/org-tree');
      return { data: unwrapResponse<User[]>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
};

export default usersApi;
