'use client';

import { useCallback, useState } from 'react';
import useSWR, { mutate as globalMutate } from 'swr';
import { starsApi, type AwardStarData } from '@/lib/api/stars';
import type { StarAward } from '@/lib/types';
import type { PaginatedResponse } from '@/lib/api/types';
import { mutateProfile } from '@/hooks/useProfileOptimized';
import { useConfigStore } from '@/stores/config.store';

/**
 * Get MY received stars (current logged-in user)
 * Uses valid endpoint: GET /stars/my-stats
 */
export function useMyStars(page = 1, limit = 10) {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<PaginatedResponse<StarAward>>(
    ['my-stars', page, limit].join('-'),
    async () => {
      const response = await starsApi.getMyStars(page, limit);
      if (response.error) throw new Error(response.error);
      return response.data!;
    },
    {
      revalidateOnFocus: false,
    }
  );

  return {
    stars: data?.data ?? [],
    total: data?.total ?? 0,
    totalPages: data?.totalPages ?? 0,
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

/**
 * Get MY star statistics (current logged-in user)
 * Uses valid endpoint: GET /stars/my-stats
 */
export function useMyStarStats() {
  const {
    data: stats,
    error,
    isLoading,
    mutate,
  } = useSWR(
    'my-star-stats',
    async () => {
      const response = await starsApi.getMyStarStats();
      if (response.error) throw new Error(response.error);
      return response.data!;
    },
    {
      revalidateOnFocus: false,
    }
  );

  return {
    stats: stats ?? {
      totalStars: 0,
      totalXP: 0,
      starsByType: {
        SILVER: 0,
        GOLD: 0,
        PLATINUM: 0,
      },
      recentStars: [],
    },
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

/**
 * Get star statistics for admin/analytics
 * Uses valid endpoint: GET /stars/stats
 */
export function useStarStats() {
  const {
    data: stats,
    error,
    isLoading,
    mutate,
  } = useSWR(
    'star-stats',
    async () => {
      const response = await starsApi.getStarStats();
      if (response.error) throw new Error(response.error);
      return response.data!;
    },
    {
      revalidateOnFocus: false,
    }
  );

  return {
    stats: stats ?? {
      total_received: 0,
      total_given: 0,
      by_type: {
        silver: 0,
        gold: 0,
        platinum: 0,
      },
      recent_awards: [],
    },
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

/**
 * Get stars for a specific user
 * Uses valid endpoint: GET /stars/stats/:userId
 */
export function useUserStars(userId: string, page = 1, limit = 10) {
  const {
    data,
    error,
    isLoading,
    mutate,
  } = useSWR<PaginatedResponse<StarAward>>(
    userId ? ['user-stars', userId, page, limit].join('-') : null,
    async () => {
      const response = await starsApi.getUserStars(userId, page, limit);
      if (response.error) throw new Error(response.error);
      return response.data!;
    },
    {
      revalidateOnFocus: false,
    }
  );

  return {
    stars: data?.data ?? [],
    total: data?.total ?? 0,
    totalPages: data?.totalPages ?? 0,
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

// Keep backwards compatibility exports
export const useReceivedStars = useMyStars;
export const useGivenStars = useMyStars;

export function useAwardStar() {
  const [isLoading, setIsLoading] = useState(false);

  const awardStar = useCallback(async (data: AwardStarData) => {
    setIsLoading(true);
    try {
      const response = await starsApi.awardStar(data);
      if (response.error) {
        return { success: false, error: response.error };
      }

      // Real-time UI updates: invalidate all related queries + profile
      await Promise.all([
        globalMutate('my-star-stats'),
        globalMutate('my-stars'),
        globalMutate('star-stats'),
        globalMutate('star-quota'),
        globalMutate((key) => typeof key === 'string' && key.startsWith('user-stars')),
        globalMutate('tasks'),
        globalMutate('my-tasks'),
        globalMutate('team-tasks'),
        globalMutate('pending-approvals'),
        globalMutate('lead-analytics'),
        globalMutate('team-leaderboard'),
        mutateProfile(), // Trigger profile refresh for stars/XP update
        useConfigStore.getState().fetchStarUsage(undefined, true), // Force-refresh usage counts
      ]);

      return { success: true, star: response.data };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { awardStar, isLoading };
}

export default useReceivedStars;
