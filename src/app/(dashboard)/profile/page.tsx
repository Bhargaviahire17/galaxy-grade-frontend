'use client';

import { useProfileOptimized } from '@/hooks/useProfileOptimized';
import { usePageHeader } from '@/hooks/use-page-header';
import { AdminProfile } from '@/components/profile/AdminProfile';
import { UserHeader } from '@/components/profile/UserHeader';
import { LevelProgressOptimized } from '@/components/profile/LevelProgressOptimized';
import { StatsGridOptimized } from '@/components/profile/StatsGridOptimized';
import EmployeeSectionOptimized from '@/components/profile/sections/EmployeeSectionOptimized';
import { LeadSection } from '@/components/profile/sections/LeadSection';
import { HeadSection } from '@/components/profile/sections/HeadSection';
import { SuperAdminProfile } from '@/components/super-admin/profile';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type { UserRole, GradeLevel } from '@/lib/types';

// HEAD profile — no gamification, unique personal data only
function HeadProfile({ user, stats, isLoading }: {
  user: ReturnType<typeof useProfileOptimized>['user'];
  stats: ReturnType<typeof useProfileOptimized>['stats'];
  isLoading: boolean;
}) {
  if (!user) return null;
  return (
    <>
      <UserHeader user={{ ...user, role: user.role as UserRole, isActive: user.isActive, isFirstLogin: user.isFirstLogin }} />
      <HeadSection profile={user} stats={stats} isLoading={isLoading} />
    </>
  );
}

// LEAD / EMPLOYEE profile — gamified
function UserProfile({ user, stats, isLoading }: {
  user: ReturnType<typeof useProfileOptimized>['user'];
  stats: ReturnType<typeof useProfileOptimized>['stats'];
  isLoading: boolean;
}) {
  if (!user) return null;
  return (
    <>
      <UserHeader
        user={{
          ...user,
          role: user.role as UserRole,
          isActive: user.isActive,
          isFirstLogin: user.isFirstLogin,
          xp: stats?.level?.xp ?? 0,
          level: stats?.level?.level ?? 1,
          grade: stats?.level?.grade as GradeLevel ?? 'Nebula',
        }}
      />
      <LevelProgressOptimized stats={stats} />
      <StatsGridOptimized stats={stats} isLoading={isLoading} />
      {user.role === 'LEAD' ? (
        <LeadSection />
      ) : (
        <EmployeeSectionOptimized stats={stats} />
      )}
    </>
  );
}

export default function ProfilePage() {
  const { user, stats, isLoading, error, refresh } = useProfileOptimized();
  usePageHeader({ title: 'Profile' });

  if (!user && !isLoading) {
    return (
      <div className="glass-card rounded-2xl border-[#314158]/30 p-8 text-center">
        <AlertCircle className="h-12 w-12 text-[#EF4444] mx-auto mb-4" />
        <h3 className="text-lg font-bold text-white mb-2 font-orbitron">Failed to Load Profile</h3>
        <p className="text-[#90A1B9] mb-4">{error?.message || 'Could not load user profile.'}</p>
        <button
          onClick={refresh}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366F1] hover:bg-[#5558E3] text-white rounded-lg transition-colors"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  if (isLoading && !user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 bg-[#1E293B]/60 rounded-2xl" />
        <Skeleton className="h-24 bg-[#1E293B]/60 rounded-2xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 bg-[#1E293B]/60 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (!user) return null;

  const role = user.role as UserRole;

  return (
    <div className="space-y-4">
      {role === 'SUPER_ADMIN' ? (
        <SuperAdminProfile />
      ) : role === 'ADMIN' ? (
        <AdminProfile />
      ) : role === 'HEAD' ? (
        <HeadProfile user={user} stats={stats} isLoading={isLoading} />
      ) : (
        <UserProfile user={user} stats={stats} isLoading={isLoading} />
      )}
    </div>
  );
}
