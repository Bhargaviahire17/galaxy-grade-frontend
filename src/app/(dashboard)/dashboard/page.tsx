'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth.store';
import { SuperAdminDashboard } from './components/super-admin-dashboard';
import { AdminDashboard } from './components/admin-dashboard';
import { HeadDashboard } from './components/head-dashboard';
import { LeadDashboard } from './components/lead-dashboard';
import { EmployeeDashboard } from './components/employee-dashboard';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { user, isLoading, isAuthenticated, hasHydrated } = useAuth();
  const router = useRouter();

  // Auth guard - redirect to login if not authenticated
  // Wait for hasHydrated to prevent premature redirects during auth initialization
  useEffect(() => {
    if (hasHydrated && !isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [hasHydrated, isLoading, isAuthenticated, router]);

  // Show loading state while hydrating or loading
  if (!hasHydrated || isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-16 w-full bg-[#1E293B]" />
        <div className="grid grid-cols-4 gap-4">
          <Skeleton className="h-32 bg-[#1E293B]" />
          <Skeleton className="h-32 bg-[#1E293B]" />
          <Skeleton className="h-32 bg-[#1E293B]" />
          <Skeleton className="h-32 bg-[#1E293B]" />
        </div>
      </div>
    );
  }

  // Guard - no user (after hydration)
  if (!user) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-16 w-full bg-[#1E293B]" />
        <div className="grid grid-cols-4 gap-4">
          <Skeleton className="h-32 bg-[#1E293B]" />
          <Skeleton className="h-32 bg-[#1E293B]" />
          <Skeleton className="h-32 bg-[#1E293B]" />
          <Skeleton className="h-32 bg-[#1E293B]" />
        </div>
      </div>
    );
  }

  // Role-based rendering with explicit role checks
  switch (user.role) {
    case 'SUPER_ADMIN':
      return <SuperAdminDashboard />;
    case 'ADMIN':
      return <AdminDashboard />;
    case 'HEAD':
      return <HeadDashboard />;
    case 'LEAD':
      return <LeadDashboard />;
    case 'EMPLOYEE':
    default:
      return <EmployeeDashboard />;
  }
}
