import api from '@/lib/api/axios';
import type { ApiResponse, User, UserRole } from '@/lib/types';

// ============================================
// TYPES - Aligned with Backend DTOs
// ============================================

export interface CreateUserDto {
  name: string;
  email: string;
  role: UserRole;
  managerId?: string;
  orgUnitId?: string;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  role?: UserRole;
  managerId?: string;
  orgUnitId?: string;
  isActive?: boolean;
}

export interface UserFilters {
  role?: UserRole;
  status?: 'active' | 'inactive' | 'all';
  search?: string;
  managerId?: string;
  orgUnitId?: string;
}

export interface UserWithManager extends Omit<User, 'progress'> {
  manager?: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
  } | null;
  orgUnit?: {
    id: string;
    name: string;
    type: string;
  } | null;
  progress?: {
    totalXP: number;
    level: number;
    grade: string;
  } | null;
  starLimit?: number | null;
  starsUsed?: number;
  starsRemaining?: number | null;
}

export interface CreateUserResponse {
  user: UserWithManager;
  tempPassword: string;
}

export interface BulkUploadUser {
  name: string;
  email: string;
  role: UserRole;
  managerId?: string;
  orgUnitId?: string;
}

export interface BulkUploadResult {
  results: CreateUserResponse[];
  errors: string[];
}

// ============================================
// USER APIs
// ============================================

export const userApi = {
  /**
   * Get all users in tenant (ADMIN only)
   * GET /users
   */
  async getAllUsers(): Promise<ApiResponse<UserWithManager[]>> {
    try {
      const response = await api.get('/users');
      // Unwrap ResponseInterceptor envelope
      const payload = response.data?.data ?? response.data;
      const users: UserWithManager[] = Array.isArray(payload) ? payload : [];
      return { data: users, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch users' };
    }
  },

  /**
   * Get user by ID (ADMIN only)
   * GET /users/:id
   */
  async getUserById(id: string): Promise<ApiResponse<UserWithManager>> {
    try {
      const response = await api.get(`/users/${id}`);
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch user' };
    }
  },

  /**
   * Create a new user (ADMIN only)
   * POST /users
   * Backend response is wrapped by ResponseInterceptor: { success, data: { user, tempPassword }, ... }
   */
  async createUser(data: CreateUserDto): Promise<ApiResponse<CreateUserResponse>> {
    try {
      const response = await api.post('/users', data);
      // Unwrap ResponseInterceptor envelope: { success, data: T, ... } → T
      const payload = response.data?.data ?? response.data;
      return { data: payload, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string; error?: string } }; message?: string };
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to create user';
      return { data: null, error: msg };
    }
  },

  /**
   * Update a user (ADMIN only)
   * PUT /users/:id
   */
  async updateUser(id: string, data: UpdateUserDto): Promise<ApiResponse<UserWithManager>> {
    try {
      const response = await api.put(`/users/${id}`, data);
      const payload = response.data?.data ?? response.data;
      return { data: payload, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to update user' };
    }
  },

  /**
   * Toggle user active status (ADMIN only)
   * PUT /users/:id/toggle-status
   */
  async toggleUserStatus(id: string, isActive: boolean): Promise<ApiResponse<UserWithManager>> {
    try {
      const response = await api.put(`/users/${id}/toggle-status`, { isActive });
      const payload = response.data?.data ?? response.data;
      return { data: payload, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to update user status' };
    }
  },

  /**
   * Delete/deactivate a user (ADMIN only)
   * Note: Backend uses toggle-status, this is a convenience method
   */
  async deactivateUser(id: string): Promise<ApiResponse<UserWithManager>> {
    return this.toggleUserStatus(id, false);
  },

  /**
   * Activate a user (ADMIN only)
   */
  async activateUser(id: string): Promise<ApiResponse<UserWithManager>> {
    return this.toggleUserStatus(id, true);
  },


  /**
   * Assign manager to user (ADMIN only)
   * PATCH /users/:id/assign-manager
   */
  async assignManager(userId: string, managerId: string | null): Promise<ApiResponse<UserWithManager>> {
    try {
      const response = await api.patch(`/users/${userId}/assign-manager`, { managerId });
      const payload = response.data?.data ?? response.data;
      return { data: payload, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to assign manager' };
    }
  },

  /**
   * Get users by manager ID (ADMIN, HEAD, LEAD)
   * GET /users/by-manager/:managerId
   */
  async getUsersByManager(managerId: string): Promise<ApiResponse<UserWithManager[]>> {
    try {
      const response = await api.get(`/users/by-manager/${managerId}`);
      const payload = response.data?.data ?? response.data;
      const users: UserWithManager[] = Array.isArray(payload) ? payload : [];
      return { data: users, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to fetch subordinates' };
    }
  },

  /**
   * Bulk upload users via JSON (ADMIN only)
   * POST /users/bulk-upload
   */
  async bulkUploadUsers(users: BulkUploadUser[]): Promise<ApiResponse<BulkUploadResult>> {
    try {
      const response = await api.post('/users/bulk-upload', { users });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to bulk upload users' };
    }
  },

  /**
   * Export all users as CSV (ADMIN only)
   * GET /users/export
   */
  async exportUsers(): Promise<{ error: string | null }> {
    try {
      const response = await api.get('/users/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      return { error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { error: err.response?.data?.message || err.message || 'Failed to export users' };
    }
  },

  /**
   * Upload users via CSV (ADMIN only)
   * POST /users/csv-upload
   */
  async uploadCsv(file: File): Promise<ApiResponse<BulkUploadResult>> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await api.post('/users/csv-upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { data: response.data, error: null };
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; message?: string };
      return { data: null, error: err.response?.data?.message || err.message || 'Failed to upload CSV' };
    }
  },
};

// ============================================
// FILTER UTILITIES
// ============================================

export const filterUsers = (users: UserWithManager[], filters: UserFilters): UserWithManager[] => {
  // Defensive check: ensure users is an array
  if (!Array.isArray(users)) {
    console.warn('filterUsers received non-array:', users);
    return [];
  }
  return users.filter(user => {
    // Role filter
    if (filters.role && user.role !== filters.role) {
      return false;
    }

    // Status filter
    if (filters.status && filters.status !== 'all') {
      const isActive = filters.status === 'active';
      if (user.isActive !== isActive) {
        return false;
      }
    }

    // Manager filter
    if (filters.managerId && user.managerId !== filters.managerId) {
      return false;
    }

    // Org unit filter
    if (filters.orgUnitId && user.orgUnitId !== filters.orgUnitId) {
      return false;
    }

    // Search filter (name or email)
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = user.name.toLowerCase().includes(searchLower);
      const matchesEmail = user.email.toLowerCase().includes(searchLower);
      if (!matchesName && !matchesEmail) {
        return false;
      }
    }

    return true;
  });
};

// ============================================
// SORT UTILITIES
// ============================================

export type SortField = 'name' | 'email' | 'role' | 'createdAt' | 'isActive';
export type SortOrder = 'asc' | 'desc';

export const sortUsers = (
  users: UserWithManager[],
  field: SortField,
  order: SortOrder
): UserWithManager[] => {
  // Defensive check: ensure users is an array
  if (!Array.isArray(users)) {
    console.warn('sortUsers received non-array:', users);
    return [];
  }
  return [...users].sort((a, b) => {
    let comparison = 0;

    switch (field) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'email':
        comparison = a.email.localeCompare(b.email);
        break;
      case 'role':
        comparison = a.role.localeCompare(b.role);
        break;
      case 'createdAt':
        comparison = new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
        break;
      case 'isActive':
        comparison = (a.isActive === b.isActive) ? 0 : a.isActive ? -1 : 1;
        break;
      default:
        comparison = 0;
    }

    return order === 'asc' ? comparison : -comparison;
  });
};

// ============================================
// ROLE UTILITIES
// ============================================

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  'SUPER_ADMIN': 5,
  'ADMIN': 4,
  'HEAD': 3,
  'LEAD': 2,
  'EMPLOYEE': 1,
};

export const ROLE_DISPLAY: Record<UserRole, { label: string; color: string; badge: string }> = {
  'SUPER_ADMIN': { label: 'Super Admin', color: '#EF4444', badge: 'bg-red-500/20 text-red-300' },
  'ADMIN': { label: 'Admin', color: '#8B5CF6', badge: 'bg-purple-500/20 text-purple-300' },
  'HEAD': { label: 'Head', color: '#3B82F6', badge: 'bg-blue-500/20 text-blue-300' },
  'LEAD': { label: 'Lead', color: '#10B981', badge: 'bg-emerald-500/20 text-emerald-300' },
  'EMPLOYEE': { label: 'Employee', color: '#6B7280', badge: 'bg-gray-500/20 text-gray-300' },
};

export const canManageRole = (managerRole: UserRole, targetRole: UserRole): boolean => {
  return ROLE_HIERARCHY[managerRole] > ROLE_HIERARCHY[targetRole];
};

export const getAvailableRoles = (currentRole: UserRole): UserRole[] => {
  const allRoles: UserRole[] = ['ADMIN', 'HEAD', 'LEAD', 'EMPLOYEE'];
  return allRoles.filter(role => ROLE_HIERARCHY[role] <= ROLE_HIERARCHY[currentRole]);
};

// ============================================
// EXPORT
// ============================================

export const userService = {
  api: userApi,
  filter: filterUsers,
  sort: sortUsers,
  roleHierarchy: ROLE_HIERARCHY,
  roleDisplay: ROLE_DISPLAY,
  canManageRole,
  getAvailableRoles,
};

export default userService;
