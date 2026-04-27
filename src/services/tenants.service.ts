import api from '@/lib/api/axios';
import type { ApiResponse } from '@/lib/types';

export enum TenantStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export interface Tenant {
  id: string;
  name: string;
  domain: string;
  status: TenantStatus;
  isActive: boolean;
  userCount?: number;
  taskCount?: number;
  orgUnitCount?: number;
  createdAt: string | null;
  updatedAt: string | null;
  deletedAt?: string | null;
  createdBy?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface AdminCredentials {
  name: string;
  email: string;
  tempPassword: string;
}

export interface CreateTenantDto {
  name: string;
  domain: string;
  adminName: string;
  adminEmail: string;
}

export interface UpdateTenantDto {
  name?: string;
  domain?: string;
  status?: 'ACTIVE' | 'SUSPENDED';
}

export interface TenantsListResponse {
  tenants: Tenant[];
  total: number;
}

export interface TenantStats {
  totalTenants: number;
  activeTenants: number;
  totalUsers: number;
  averageUsersPerTenant: number;
  newTenantsThisMonth: number;
}

// Normalize raw API tenant shape — handles snake_case fields and Date objects
function normalizeTenant(raw: any): Tenant {
  const createdAt = raw.createdAt ?? raw.created_at ?? null;
  const updatedAt = raw.updatedAt ?? raw.updated_at ?? null;
  console.log('[normalizeTenant] tenant:', { id: raw.id, name: raw.name, createdAt, updatedAt });
  return {
    ...raw,
    createdAt: createdAt instanceof Date ? createdAt.toISOString() : (createdAt ?? null),
    updatedAt: updatedAt instanceof Date ? updatedAt.toISOString() : (updatedAt ?? null),
  };
}

export const tenantsApi = {
  /**
   * Get all tenants (Super Admin only)
   * GET /super-admin/tenants
   * Normalizes API response to always return { tenants: Tenant[], total: number }
   */
  async getTenants(params?: any): Promise<ApiResponse<TenantsListResponse>> {
    try {
      const response = await api.get('/super-admin/tenants', { params });
      // ResponseInterceptor wraps: { success, data: PaginatedTenantsResponseDto, ... }
      // PaginatedTenantsResponseDto: { data: Tenant[], meta: { total, ... } }
      const envelope = response.data;
      const paginated = envelope?.data ?? envelope;
      const possibleArray = Array.isArray(paginated)
        ? paginated
        : (paginated?.data ?? paginated?.items ?? paginated?.tenants ?? []);
      const tenantsArray: Tenant[] = Array.isArray(possibleArray)
        ? possibleArray.map(normalizeTenant)
        : [];
      const total: number =
        paginated?.meta?.total ?? paginated?.total ?? tenantsArray.length;

      console.log('[tenants.service] getTenants → count:', tenantsArray.length, '| sample createdAt:', tenantsArray[0]?.createdAt);
      return { data: { tenants: tenantsArray, total }, error: null };
    } catch (error: any) {
      console.error('❌ [tenants.service] getTenants ERROR:', error);
      return { data: null, error: error.response?.data?.message || error.message || 'Failed to fetch tenants' };
    }
  },

  /**
   * Get tenant by ID (Super Admin only)
   * GET /super-admin/tenants/:id
   */
  async getTenantById(id: string): Promise<ApiResponse<Tenant>> {
    try {
      const response = await api.get(`/super-admin/tenants/${id}`);
      // ResponseInterceptor wraps: { success, data: TenantDetailResponseDto, ... }
      const envelope = response.data;
      const raw = envelope?.data ?? envelope;
      const tenant: Tenant = normalizeTenant(raw);
      console.log('[tenants.service] getTenantById → id:', tenant.id, '| createdAt:', tenant.createdAt);
      return { data: tenant, error: null };
    } catch (error: any) {
      return { data: null, error: error.response?.data?.message || error.message || 'Failed to fetch tenant' };
    }
  },

  /**
   * Create new tenant (Super Admin only)
   * POST /super-admin/tenants
   *
   * Creates a new tenant with:
   * - Normalized domain (lowercase)
   * - Unique domain validation
   * - Default ADMIN user with hashed password
   */
  async createTenant(data: CreateTenantDto): Promise<ApiResponse<{ tenant: Tenant; admin: AdminCredentials }>> {
    try {
      const response = await api.post('/super-admin/tenants', data);
      const envelope = response.data;
      const raw = envelope?.data ?? envelope;
      if (!raw?.id) {
        return { data: null, error: 'Invalid response from server: tenant data missing' };
      }
      return {
        data: {
          tenant: normalizeTenant(raw),
          admin: raw.admin ?? null,
        },
        error: null,
      };
    } catch (error: any) {
      console.error('❌ [tenants.service] createTenant ERROR:', error);
      return { data: null, error: error.response?.data?.message || error.message || 'Failed to create tenant' };
    }
  },

  /**
   * Update tenant (Super Admin only)
   * PATCH /super-admin/tenants/:id
   */
  async updateTenant(id: string, data: UpdateTenantDto): Promise<ApiResponse<Tenant>> {
    try {
      const response = await api.patch(`/super-admin/tenants/${id}`, data);
      const raw = response.data;
      const tenant: Tenant = normalizeTenant(raw?.data ?? raw);
      return { data: tenant, error: null };
    } catch (error: any) {
      return { data: null, error: error.response?.data?.message || error.message || 'Failed to update tenant' };
    }
  },

  /**
   * Update tenant status (Activate / Suspend)
   * PATCH /super-admin/tenants/:id/status
   */
  async updateTenantStatus(id: string, status: 'ACTIVE' | 'SUSPENDED'): Promise<ApiResponse<Tenant>> {
    try {
      const response = await api.patch(`/super-admin/tenants/${id}/status`, { status });
      const raw = response.data;
      const tenant: Tenant = normalizeTenant(raw?.data ?? raw);
      return { data: tenant, error: null };
    } catch (error: any) {
      return { data: null, error: error.response?.data?.message || error.message || 'Failed to update status' };
    }
  },

  /**
   * Hard delete tenant
   * DELETE /super-admin/tenants/:id
   */
  async deleteTenant(id: string): Promise<ApiResponse<void>> {
    try {
      await api.delete(`/super-admin/tenants/${id}`);
      return { data: undefined, error: null };
    } catch (error: any) {
      return { data: null, error: error.response?.data?.message || error.message || 'Failed to delete tenant' };
    }
  },

  /**
   * Compute stats from tenants list — no extra API call
   */
  async getStats(): Promise<ApiResponse<TenantStats>> {
    const res = await tenantsApi.getTenants({ limit: 1000, sortBy: 'createdAt', sortOrder: 'desc' });
    if (res.error || !res.data) return { data: null, error: res.error };
    const tenants = res.data.tenants;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const totalUsers = tenants.reduce((sum, t) => sum + (t.userCount ?? 0), 0);
    return {
      data: {
        totalTenants: res.data.total,
        activeTenants: tenants.filter((t) => t.status === TenantStatus.ACTIVE).length,
        totalUsers,
        averageUsersPerTenant: tenants.length > 0 ? totalUsers / tenants.length : 0,
        newTenantsThisMonth: tenants.filter((t) => t.createdAt && new Date(t.createdAt) >= startOfMonth).length,
      },
      error: null,
    };
  },

};

export default tenantsApi;
