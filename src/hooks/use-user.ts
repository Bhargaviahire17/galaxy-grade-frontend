'use client';

import useSWR from 'swr';
import { usersApi } from '@/lib/api/users';
import type { User } from '@/lib/types';

export function useUser(userId?: string) {
  const cacheKey = userId ? `user-${userId}` : 'current-user';

  const {
    data: user,
    error,
    isLoading,
    mutate,
  } = useSWR<User | null>(
    cacheKey,
    async () => {
      if (userId) {
        const response = await usersApi.getUser(userId);
        if (response.error) throw new Error(response.error);
        return response.data ?? null;
      }
      const response = await usersApi.getMe();
      if (response.error) throw new Error(response.error);
      return response.data ?? null;
    },
    {
      revalidateOnFocus: false,
    }
  );

  return {
    user,
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

export function useMe() {
  return useUser();
}
