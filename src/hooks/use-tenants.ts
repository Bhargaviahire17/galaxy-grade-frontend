'use client';

import { useCallback } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import {
  tenantsApi,
  type Tenant,
  type AdminCredentials,
  type CreateTenantDto,
  type UpdateTenantDto,
  type TenantsListResponse,
} from '@/services/tenants.service';

export interface UseTenantsOptions {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface UseTenantsReturn {
  tenants: Tenant[];        // paginated + filtered slice
  allTenants: Tenant[];    // full unfiltered cache — for dashboard stats
  totalTenants: number;
  totalPages: number;
  currentPage: number;
  isLoading: boolean;
  error: string | null;
  createTenant: (data: CreateTenantDto) => Promise<{ success: boolean; error?: string; tenant?: Tenant; admin?: AdminCredentials }>;
  updateTenant: (id: string, data: UpdateTenantDto) => Promise<{ success: boolean; error?: string; tenant?: Tenant }>;
  deleteTenant: (id: string) => Promise<{ success: boolean; error?: string }>;
  suspendTenant: (id: string) => Promise<{ success: boolean; error?: string }>;
  activateTenant: (id: string) => Promise<{ success: boolean; error?: string }>;
  refresh: () => Promise<void>;
}

// Single stable cache key shared by ALL consumers (dashboard + tenants page)
export const TENANTS_KEY = 'tenants';

// Stable fetcher defined outside the hook — never recreated, no stale closure
async function fetchTenants(): Promise<TenantsListResponse> {
  const response = await tenantsApi.getTenants({ sortBy: 'createdAt', sortOrder: 'desc', limit: 100 });
  if (response.error) throw new Error(response.error);
  const tenants = Array.isArray(response.data?.tenants) ? response.data.tenants : [];
  const total = response.data?.total ?? tenants.length;
  console.log('[use-tenants] fetched:', tenants.length, '| sample:', tenants[0] ? { id: tenants[0].id, createdAt: tenants[0].createdAt } : null);
  return { tenants, total };
}

export function useTenants(options: UseTenantsOptions = {}): UseTenantsReturn {
  const { page = 1, limit = 10 } = options;

  const { data, error, isLoading, mutate } = useSWR<TenantsListResponse>(
    TENANTS_KEY,
    fetchTenants,
    {
      // revalidateOnMount is intentionally omitted — SWR default behaviour
      // fires only when cache is empty (first load), then dedupingInterval
      // prevents re-fetching for 30s on subsequent mounts (navigation).
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      refreshInterval: 0,
      dedupingInterval: 30000,
      shouldRetryOnError: false,
      keepPreviousData: true,
    }
  );

  // Client-side filter/paginate from the shared cache — zero extra API calls
  const allTenants = data?.tenants ?? [];

  const filtered = (() => {
    let result = allTenants;
    if (options.search) {
      const q = options.search.toLowerCase();
      result = result.filter(
        (t) => t.name.toLowerCase().includes(q) || t.domain.toLowerCase().includes(q)
      );
    }
    if (options.status && options.status !== 'ALL') {
      result = result.filter((t) => t.status === options.status);
    }
    return result;
  })();

  const totalFiltered = filtered.length;
  const totalPages = Math.ceil(totalFiltered / limit);
  const paginated = filtered.slice((page - 1) * limit, page * limit);

  const createTenant = useCallback(async (tenantData: CreateTenantDto) => {
    const response = await tenantsApi.createTenant(tenantData);
    if (response.error || !response.data) {
      return { success: false, error: response.error || 'Failed to create tenant' };
    }
    const { tenant: newTenant, admin } = response.data;
    await globalMutate(
      TENANTS_KEY,
      (current: TenantsListResponse | undefined): TenantsListResponse => ({
        tenants: [newTenant, ...(current?.tenants ?? [])],
        total: (current?.total ?? 0) + 1,
      }),
      { revalidate: true }
    );
    return { success: true, tenant: newTenant, admin };
  }, []);

  const updateTenant = useCallback(async (id: string, tenantData: UpdateTenantDto) => {
    const response = await tenantsApi.updateTenant(id, tenantData);
    if (response.error) return { success: false, error: response.error };
    await mutate();
    return { success: true, tenant: response.data! };
  }, [mutate]);

  const deleteTenant = useCallback(async (id: string) => {
    const response = await tenantsApi.deleteTenant(id);
    if (response.error) return { success: false, error: response.error };
    // Optimistically remove from cache
    await globalMutate(
      TENANTS_KEY,
      (current: TenantsListResponse | undefined): TenantsListResponse => ({
        tenants: (current?.tenants ?? []).filter((t) => t.id !== id),
        total: Math.max(0, (current?.total ?? 1) - 1),
      }),
      { revalidate: true }
    );
    return { success: true };
  }, []);

  const suspendTenant = useCallback(async (id: string) => {
    const response = await tenantsApi.updateTenantStatus(id, 'SUSPENDED');
    if (response.error) return { success: false, error: response.error };
    await mutate();
    return { success: true };
  }, [mutate]);

  const activateTenant = useCallback(async (id: string) => {
    const response = await tenantsApi.updateTenantStatus(id, 'ACTIVE');
    if (response.error) return { success: false, error: response.error };
    await mutate();
    return { success: true };
  }, [mutate]);

  const refresh = useCallback(async () => {
    await mutate();
  }, [mutate]);

  return {
    tenants: paginated,
    allTenants,
    totalTenants: data?.total ?? 0,
    totalPages,
    currentPage: page,
    isLoading,
    error: error?.message ?? null,
    createTenant,
    updateTenant,
    deleteTenant,
    suspendTenant,
    activateTenant,
    refresh,
  };
}

// Single-tenant hook
export function useTenant(id: string | null) {
  const { data: tenant, error, isLoading, mutate } = useSWR<Tenant>(
    id ? `tenant-${id}` : null,
    async () => {
      const response = await tenantsApi.getTenantById(id!);
      if (response.error) throw new Error(response.error);
      const t = response.data!;
      console.log('[use-tenants] useTenant:', { id: t.id, name: t.name, createdAt: t.createdAt, updatedAt: t.updatedAt });
      return t;
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
      dedupingInterval: 30000,
    }
  );

  return {
    tenant: tenant ?? null,
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

export default useTenants;
