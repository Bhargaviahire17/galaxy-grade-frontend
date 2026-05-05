import api from './axios';
import type { ApiResponse } from './types';
import type { User, LoginCredentials, RegisterData, FirstLoginResponse } from '@/lib/types';

export interface AuthResponse {
  user: User;
  access_token: string;
  message?: string;
}

export type LoginResult = AuthResponse | FirstLoginResponse;

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface FirstLoginPasswordData {
  userId?: string;
  newPassword: string;
}

// Helper to unwrap backend response structure
const unwrapResponse = <T>(response: any): T => {
  return response?.data ?? response;
};

export const authApi = {
  /**
   * Login user
   * POST /auth/login
   */
  async login(credentials: LoginCredentials): Promise<ApiResponse<LoginResult>> {
    try {
      const response = await api.post('/auth/login', credentials);
      return { data: unwrapResponse<LoginResult>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Register new user
   * POST /auth/register
   */
  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await api.post('/auth/register', data);
      return { data: unwrapResponse<AuthResponse>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Logout user
   * POST /auth/logout
   */
  async logout(): Promise<ApiResponse<void>> {
    try {
      const response = await api.post('/auth/logout');
      return { data: unwrapResponse<void>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Get current authenticated user
   * GET /auth/me
   */
  async getCurrentUser(): Promise<ApiResponse<User>> {
    try {
      const response = await api.get('/auth/me');
      return { data: unwrapResponse<User>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Change password
   * POST /auth/change-password
   */
  async changePassword(data: ChangePasswordData): Promise<ApiResponse<void>> {
    try {
      const response = await api.post('/auth/change-password', data);
      return { data: unwrapResponse<void>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * Refresh access token
   * POST /auth/refresh
   */
  async refreshToken(): Promise<ApiResponse<{ token: string }>> {
    try {
      const response = await api.post('/auth/refresh');
      return { data: unwrapResponse<{ token: string }>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },

  /**
   * First login password change
   * POST /users/first-login-password (public endpoint - no JWT required)
   */
  async firstLoginPasswordChange(data: FirstLoginPasswordData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await api.post('/users/first-login-password', data);
      return { data: unwrapResponse<AuthResponse>(response.data), error: null };
    } catch (error: any) {
      const message = error.response?.data?.data?.message || error.response?.data?.message || error.message;
      return { data: null, error: message };
    }
  },
};

export default authApi;
