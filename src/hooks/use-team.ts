'use client';

import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { teamApi, type TeamResponse } from '@/lib/api/team';

const EMPTY: TeamResponse = { role: '', team: [], leads: [], me: null, manager: null, teammates: [] };

export function useTeam() {
  const { data, error, isLoading, mutate } = useSWR<TeamResponse>(
    'team',
    async () => {
      const res = await teamApi.getTeam();
      if (res.error) throw new Error(res.error);
      return res.data!;
    },
    { revalidateOnFocus: false },
  );

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');

  const filterMember = (m: { name: string; email: string; role: string }) => {
    const matchesSearch =
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'ALL' || m.role === roleFilter;
    return matchesSearch && matchesRole;
  };

  const team = useMemo(
    () => (data?.team ?? []).filter(filterMember),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data?.team, search, roleFilter],
  );

  const leads = useMemo(
    () =>
      (data?.leads ?? [])
        .filter((l) => filterMember(l))
        .map((l) => ({
          ...l,
          subordinates: Array.isArray(l.subordinates) ? l.subordinates.filter(filterMember) : [],
        })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data?.leads, search, roleFilter],
  );

  return {
    raw: data ?? EMPTY,
    team,
    leads,
    me: data?.me ?? null,
    manager: data?.manager ?? null,
    teammates: data?.teammates ?? [],
    role: data?.role ?? '',
    isLoading,
    error: error?.message ?? null,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    refresh: mutate,
  };
}
