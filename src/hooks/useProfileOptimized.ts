'use client';

import useSWR, { mutate } from 'swr';
import { profileService, UnifiedProfileResponse } from '@/services/profile.service';
import { useAuthStore } from '@/stores/auth.store';

// Cache key for profile data
const PROFILE_CACHE_KEY = '/profile/me';

// SWR fetcher function
const profileFetcher = async (): Promise<UnifiedProfileResponse> => {
  const result = await profileService.getMyProfileOptimized();
  if (result.error || !result.data) {
    throw new Error(result.error || 'Failed to fetch profile');
  }
  return result.data;
};

export interface UseProfileOptimizedReturn {
  // Data
  data: UnifiedProfileResponse | null;
  user: UnifiedProfileResponse['profile'] | null;
  stats: UnifiedProfileResponse['stats'] | null;
  
  // Status
  isLoading: boolean;
  isValidating: boolean;
  error: Error | null;
  
  // Actions
  mutate: () => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * OPTIMIZED Profile Hook using SWR
 * 
 * Features:
 * - Single API call gets ALL profile data (user, XP, level, stars, tasks)
 * - Intelligent caching prevents "Too many requests" errors
 * - Automatic revalidation on focus (disabled by default)
 * - Deduping prevents duplicate requests
 * - Manual refresh/mutate for real-time updates
 * 
 * Usage:
 * ```tsx
 * const { user, stats, isLoading, mutate } = useProfileOptimized();
 * 
 * // After task approval:
 * mutate();
 * 
 * // After star reward:
 * mutate();
 * ```
 */
export function useProfileOptimized(): UseProfileOptimizedReturn {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const token = useAuthStore((state) => state.token);

  const { data, error, isLoading, isValidating } = useSWR<UnifiedProfileResponse>(
    // Only fetch when authenticated
    isAuthenticated && token ? PROFILE_CACHE_KEY : null,
    profileFetcher,
    {
      // Prevent "Too many requests" - optimized settings
      revalidateOnFocus: false,      // Don't refetch on window focus
      revalidateOnReconnect: false,    // Don't refetch on reconnect
      revalidateIfStale: false,        // Don't auto-refetch stale data
      dedupingInterval: 10000,         // 10s deduping window
      refreshInterval: 0,              // No auto-refresh (manual only)
      errorRetryCount: 2,              // Retry failed requests twice
      errorRetryInterval: 3000,        // Wait 3s between retries
      
      // Keep previous data while loading new data
      keepPreviousData: true,
      
      // Suspense mode off for better error handling
      suspense: false,
    }
  );

  const handleMutate = async () => {
    await mutate(PROFILE_CACHE_KEY);
  };

  const handleRefresh = async () => {
    await mutate(PROFILE_CACHE_KEY, undefined, { revalidate: true });
  };

  return {
    data: data ?? null,
    user: data?.profile ?? null,
    stats: data?.stats ?? null,
    isLoading,
    isValidating,
    error: error ?? null,
    mutate: handleMutate,
    refresh: handleRefresh,
  };
}

/**
 * Global profile mutation function
 * Call this after task approval, star reward, etc. to update profile data
 * 
 * Usage:
 * ```tsx
 * import { mutateProfile } from '@/hooks/useProfileOptimized';
 * 
 * // After task approval:
 * await approveTask(taskId);
 * mutateProfile();
 * 
 * // After star reward:
 * await awardStar(data);
 * mutateProfile();
 * ```
 */
export function mutateProfile(): Promise<void> {
  return mutate(PROFILE_CACHE_KEY);
}

export default useProfileOptimized;
