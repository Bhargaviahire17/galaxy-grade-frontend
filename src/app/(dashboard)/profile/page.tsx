'use client';

import { useProfileOptimized } from '@/hooks/useProfileOptimized';
import { usePageHeader } from '@/hooks/use-page-header';
import { AdminProfile } from '@/components/profile/AdminProfile';
import { UserHeader } from '@/components/profile/UserHeader';
import { StatsGridOptimized } from '@/components/profile/StatsGridOptimized';
import EmployeeSectionOptimized from '@/components/profile/sections/EmployeeSectionOptimized';
import { LeadSection } from '@/components/profile/sections/LeadSection';
import { AdminSection } from '@/components/profile/sections/AdminSection';
import { ChangePasswordCard } from '@/components/profile/shared/ChangePasswordCard';
import { HeadSection } from '@/components/profile/sections/HeadSection';
import { SuperAdminProfile } from '@/components/super-admin/profile';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type { UserRole, GradeLevel } from '@/lib/types';

// HEAD profile — no gamification
function HeadProfile({ user, isLoading }: {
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
          orgUnit: user.orgUnit,
          createdAt: user.createdAt,
        }}
      />
      <HeadSection profile={user} isLoading={isLoading} />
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
    </>
  );
}

// LEAD / EMPLOYEE profile — gamified with real progression
function UserProfile({ user, stats, isLoading }: {
  user: ReturnType<typeof useProfileOptimized>['user'];
  stats: ReturnType<typeof useProfileOptimized>['stats'];
  isLoading: boolean;
}) {
  if (!user) return null;

  const level = stats?.level;
  const isEmployee = user.role === 'EMPLOYEE';

  return (
    <>
      {/* 1. PROFILE HEADER — avatar, name, email, role, level, XP progress */}
      <UserHeader
        user={{
          ...user,
          role: user.role as UserRole,
          isActive: user.isActive,
          isFirstLogin: user.isFirstLogin,
          orgUnit: user.orgUnit,
          createdAt: user.createdAt,
          xp: level?.xp ?? 0,
          level: level?.level ?? 1,
          grade: (level?.grade as GradeLevel) ?? 'Nebula',
          xpToNext: level?.xpToNext ?? 0,
          progress: level?.progress ?? 0,
        }}
      />

      {/* 2. STAR REWARDS SECTION — only for employees */}
      {isEmployee && <StatsGridOptimized stats={stats} isLoading={isLoading} />}

      {/* 3. ROLE-SPECIFIC SECTIONS */}
      {user.role === 'LEAD' ? (
        <LeadSection />
      ) : user.role === 'EMPLOYEE' ? (
        <EmployeeSectionOptimized stats={stats} />
      ) : null}
      
      {/* 4. CHANGE PASSWORD SECTION - All roles */}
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
        <Skeleton className="h-36 bg-[#1E293B]/60 rounded-2xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 bg-[#1E293B]/60 rounded-2xl" />)}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 bg-[#1E293B]/60 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  if (!user) return null;

  const role = user.role as UserRole;

  return (
    <div className="space-y-6">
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
