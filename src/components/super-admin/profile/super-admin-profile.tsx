'use client';

import useSWR from 'swr';
import api from '@/lib/api/axios';
import { ProfileHeaderCard } from './profile-header-card';
import { QuickStatsRow } from './quick-stats-row';
import { SecurityCard } from './security-card';
import { SystemInfoCard } from './system-info-card';
import { ActivityHistoryCard } from './activity-history-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles } from 'lucide-react';

const fetcher = (url: string) => api.get(url).then(r => r.data?.data ?? r.data);

export function SuperAdminProfile() {
  const { data: profile, isLoading, mutate } = useSWR('/profile/me', fetcher);
  const { data: logsRes } = useSWR('/super-admin/logs?limit=8', fetcher);

  const user = profile?.profile ?? profile;
  const logs = logsRes?.data ?? [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Page title */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/30">
          <Sparkles className="h-5 w-5 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">System Profile</h1>
          <p className="text-sm text-[#90A1B9]">Manage your account and security settings</p>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <div className="max-w-5xl mx-auto space-y-6">
          {/* 1 — Profile header */}
          <ProfileHeaderCard user={user} mutate={mutate} />

          {/* 2 — Quick stats */}
          <QuickStatsRow user={user} logsTotal={logsRes?.total} />

          {/* 3 — Security */}
          <SecurityCard lastLoginAt={user?.lastLoginAt} />

          {/* 4 — Activity timeline */}
          <ActivityHistoryCard logs={logs} />

          {/* 5 — System info */}
          <SystemInfoCard user={user} />
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Skeleton className="h-44 bg-[#1E293B]/60 rounded-2xl" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map(i => <Skeleton key={i} className="h-24 bg-[#1E293B]/60 rounded-2xl" />)}
      </div>
      <Skeleton className="h-80 bg-[#1E293B]/60 rounded-2xl" />
      <Skeleton className="h-64 bg-[#1E293B]/60 rounded-2xl" />
      <Skeleton className="h-56 bg-[#1E293B]/60 rounded-2xl" />
    </div>
  );
}
