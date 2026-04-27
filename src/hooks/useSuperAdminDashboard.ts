'use client';

import { useMemo } from 'react';
import { useTenants } from './use-tenants';
import type { Tenant } from '@/services/tenants.service';

export interface TenantStats {
  totalTenants: number;
  activeTenants: number;
  totalUsers: number;
  averageUsersPerTenant: number;
  newTenantsThisMonth: number;
}

export interface SuperAdminDashboardData {
  stats: TenantStats | null;
  tenants: Tenant[];
  totalTenants: number;
}

export interface UseSuperAdminDashboardReturn {
  data: SuperAdminDashboardData;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Derives all dashboard data from the shared SWR TENANTS_KEY cache.
 * When useTenants().createTenant() mutates the cache, this hook
 * automatically recomputes — no separate fetch, no stale state.
 */
export function useSuperAdminDashboard(): UseSuperAdminDashboardReturn {
  const { allTenants, totalTenants, isLoading, error, refresh } = useTenants({ limit: 1000 });

  const stats = useMemo<TenantStats | null>(() => {
    if (!allTenants.length && !totalTenants) return null;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const totalUsers = allTenants.reduce((sum, t) => sum + (t.userCount ?? 0), 0);
    return {
      totalTenants,
      activeTenants: allTenants.filter((t) => t.status === 'ACTIVE').length,
      totalUsers,
      averageUsersPerTenant: allTenants.length > 0 ? totalUsers / allTenants.length : 0,
      newTenantsThisMonth: allTenants.filter((t) => new Date(t.createdAt) >= startOfMonth).length,
    };
  }, [allTenants, totalTenants]);

  const recentTenants = useMemo(
    () =>
      allTenants
        .slice()
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [allTenants]
  );

  return {
    data: { stats, tenants: recentTenants, totalTenants },
    loading: isLoading,
    error,
    refetch: refresh,
  };
}

export default useSuperAdminDashboard;
