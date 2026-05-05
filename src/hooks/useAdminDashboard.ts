'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { adminDashboardApi } from '@/services/dashboard.service';
import type { AdminDashboardPayload } from '@/services/dashboard.service';

const AUTO_REFRESH_INTERVAL_MS = 45_000;

export interface UseAdminDashboardReturn {
  data: AdminDashboardPayload | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  lastUpdated: string | null;
  isAutoRefreshEnabled: boolean;
  toggleAutoRefresh: () => void;
}

export function useAdminDashboard(): UseAdminDashboardReturn {
  const token = useAuthStore((state) => state.token);
  const [data, setData] = useState<AdminDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isAutoRefreshEnabled, setIsAutoRefreshEnabled] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const result = await adminDashboardApi.getDashboard();

    if (result.error) {
      setError(result.error);
    } else if (result.data) {
      setData(result.data);
      setLastUpdated(new Date().toISOString());
    }

    setLoading(false);
  }, [token]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh
  useEffect(() => {
    if (isAutoRefreshEnabled) {
      intervalRef.current = setInterval(fetchData, AUTO_REFRESH_INTERVAL_MS);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isAutoRefreshEnabled, fetchData]);

  const refetch = useCallback(() => fetchData(), [fetchData]);

  const toggleAutoRefresh = useCallback(
    () => setIsAutoRefreshEnabled((prev) => !prev),
    []
  );

  return { data, loading, error, refetch, lastUpdated, isAutoRefreshEnabled, toggleAutoRefresh };
}

export default useAdminDashboard;
