'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { leadDashboardService, type TeamLeaderboardEntry } from '@/services/lead-dashboard.service';

export interface UseTeamLeaderboardReturn {
  data: TeamLeaderboardEntry[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useTeamLeaderboard(): UseTeamLeaderboardReturn {
  const token = useAuthStore((state) => state.token);
  const [data, setData] = useState<TeamLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await leadDashboardService.getTeamLeaderboard();

      if (response.error) {
        setError(response.error);
        setData([]);
      } else {
        setData(response.data || []);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch leaderboard';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch when token becomes available
  useEffect(() => {
    if (token) {
      fetchLeaderboard();
    } else {
      setLoading(false);
    }
  }, [token, fetchLeaderboard]);

  const refetch = useCallback(() => {
    if (token) {
      fetchLeaderboard();
    }
  }, [token, fetchLeaderboard]);

  return {
    data,
    loading,
    error,
    refetch,
  };
}

export default useTeamLeaderboard;
