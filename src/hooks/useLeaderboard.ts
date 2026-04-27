'use client';

import useSWR from 'swr';
import { useAuthStore } from '@/stores/auth.store';
import { leaderboardService, type LeaderboardEntry, type LeaderboardRange } from '@/services/leaderboard.service';
import { useState, useMemo } from 'react';

export interface UseLeaderboardReturn {
  data: LeaderboardEntry[];
  loading: boolean;
  error: string | null;
  range: LeaderboardRange;
  setRange: (range: LeaderboardRange) => void;
  refetch: () => void;
}

export interface UseLeaderboardOptions {
  range?: LeaderboardRange;
  autoRefresh?: boolean;
  refreshInterval?: number; // in milliseconds
}

const LEADERBOARD_KEY = 'leaderboard-data';

export function useLeaderboard(options?: UseLeaderboardOptions): UseLeaderboardReturn {
  const { range: initialRange = 'all', autoRefresh = true, refreshInterval = 30000 } = options || {};
  const [range, setRange] = useState<LeaderboardRange>(initialRange);
  const token = useAuthStore((state) => state.token);

  // SWR for leaderboard data
  const { data: response, error: swrError, isLoading, mutate } = useSWR(
    token ? [LEADERBOARD_KEY, range] : null,
    () => leaderboardService.getLeaderboardWithRange(range),
    {
      dedupingInterval: 30000,
      revalidateOnFocus: false,
      refreshInterval: autoRefresh ? refreshInterval : 0,
      shouldRetryOnError: false,
    }
  );

  const entries = useMemo(() => response?.data || [], [response]);
  const error = swrError?.message || response?.error || null;

  return {
    data: entries,
    loading: isLoading,
    error,
    range,
    setRange,
    refetch: mutate,
  };
}

export default useLeaderboard;
