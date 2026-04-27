'use client';

import { useCallback, useState } from 'react';
import useSWR from 'swr';
import { usersApi } from '@/lib/api/users';
import type { User } from '@/lib/types';

export function useUsers() {
  const {
    data: users,
    error,
    isLoading,
    mutate,
  } = useSWR<User[]>(
    'users',
    async () => {
      const response = await usersApi.getUsers({ page: 1, limit: 100 });
      if (response.error) throw new Error(response.error);
      return response.data?.data ?? [];
    },
    {
      revalidateOnFocus: false,
    }
  );

  return {
    users: users ?? [],
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

export function useTeamMembers(managerId: string) {
  const {
    data: members,
    error,
    isLoading,
    mutate,
  } = useSWR<User[]>(
    managerId ? ['team-members', managerId].join('-') : null,
    async () => {
      const response = await usersApi.getUsersByManager(managerId);
      if (response.error) throw new Error(response.error);
      return response.data ?? [];
    },
    {
      revalidateOnFocus: false,
    }
  );

  return {
    members: members ?? [],
    isLoading,
    error: error?.message ?? null,
    refresh: mutate,
  };
}

export function useSearchUsers() {
  const [isLoading, setIsLoading] = useState(false);

  const search = useCallback(async (query: string): Promise<User[]> => {
    setIsLoading(true);
    try {
      const response = await usersApi.getUsers({ search: query, limit: 20 });
      if (response.error) {
        throw new Error(response.error);
      }
      return response.data?.data ?? [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { search, isLoading };
}
