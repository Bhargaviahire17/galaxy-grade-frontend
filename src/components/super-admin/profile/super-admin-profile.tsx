'use client';

import useSWR from 'swr';
import api from '@/lib/api/axios';
import { ProfileHeaderCard } from './profile-header-card';
import { ChangePasswordCard } from '@/components/profile/shared/ChangePasswordCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Lock } from 'lucide-react';


const fetcher = (url: string) => api.get(url).then(r => r.data?.data ?? r.data);

export function SuperAdminProfile() {
  const { data: profile, isLoading, mutate } = useSWR('/profile/me', fetcher);

  const user = profile?.profile ?? profile;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <DashboardHeader pageTitle="Profile" />

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <div className="max-w-5xl mx-auto space-y-6">
          {/* 1 — Profile header */}
          <ProfileHeaderCard user={user} mutate={mutate} />

          {/* 3 — Change Password */}
          <Card className="glass-card rounded-2xl border-[#314158]/30">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                <Lock className="h-5 w-5 text-[#6366F1]" />
                Security Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                <ChangePasswordCard />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Profile header skeleton */}
      <Skeleton className="h-44 bg-[#1E293B]/60 rounded-2xl" />
      
      {/* Security card skeleton */}
      <Skeleton className="h-32 bg-[#1E293B]/60 rounded-2xl" />
    </div>
  );
}
