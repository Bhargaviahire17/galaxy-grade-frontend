'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { profileService, type AdminProfileSummary } from '@/services/profile.service';

export interface UseAdminProfileReturn {
  data: AdminProfileSummary | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useAdminProfile(): UseAdminProfileReturn {
  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [data, setData] = useState<AdminProfileSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminProfile = useCallback(async () => {
    if (!token || !isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await profileService.getAdminProfileSummary();

      if (result.data) {
        setData(result.data);
      } else if (result.error === 'forbidden') {
        setError('You do not have permission to access this resource.');
      } else {
        setError(result.error || 'Failed to load admin profile');
      }
    } catch (err) {
      setError('Unexpected error occurred while fetching admin profile');
    } finally {
      setLoading(false);
    }
  }, [token, isAuthenticated]);

  useEffect(() => {
    if (token && isAuthenticated) {
      fetchAdminProfile();
    } else {
      setLoading(false);
    }
  }, [token, isAuthenticated, fetchAdminProfile]);

  const refresh = useCallback(() => {
    if (token && isAuthenticated) {
      fetchAdminProfile();
    }
  }, [fetchAdminProfile, token, isAuthenticated]);

  return {
    data,
    loading,
    error,
    refresh,
  };
}

export default useAdminProfile;
