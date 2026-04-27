'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { profileService, type LeadProfileData } from '@/services/profile.service';

export interface UseLeadProfileReturn {
  data: LeadProfileData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useLeadProfile(): UseLeadProfileReturn {
  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const [data, setData] = useState<LeadProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeadProfile = useCallback(async () => {
    if (!token || !isAuthenticated || user?.role !== 'LEAD') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await profileService.getLeadProfile();
      
      if (result.error || !result.data) {
        setError(result.error || 'Failed to load lead profile');
        setData(null);
      } else {
        setData(result.data);
      }
    } catch (err: any) {
      setError(err.message || 'Unexpected error');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [token, isAuthenticated, user?.role]);

  useEffect(() => {
    if (token && isAuthenticated && user?.role === 'LEAD') {
      fetchLeadProfile();
    } else {
      setLoading(false);
    }
  }, [token, isAuthenticated, user?.role, fetchLeadProfile]);

  const refresh = useCallback(() => {
    if (token && isAuthenticated) {
      fetchLeadProfile();
    }
  }, [fetchLeadProfile, token, isAuthenticated]);

  return { data, loading, error, refresh };
}

export default useLeadProfile;
