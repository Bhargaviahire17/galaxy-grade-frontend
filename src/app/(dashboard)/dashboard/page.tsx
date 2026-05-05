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

const DashboardSkeleton = () => (
  <div className="space-y-6">
    <Skeleton className="h-16 w-full bg-[#1E293B]" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Skeleton className="h-32 bg-[#1E293B]" />
      <Skeleton className="h-32 bg-[#1E293B]" />
      <Skeleton className="h-32 bg-[#1E293B]" />
      <Skeleton className="h-32 bg-[#1E293B]" />
    </div>
  </div>
);

export default function DashboardPage() {
  const { user, isLoading, isAuthenticated, hasHydrated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (hasHydrated && !isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [hasHydrated, isLoading, isAuthenticated, router]);

  if (!hasHydrated || isLoading) return <DashboardSkeleton />;
  if (!user) return <DashboardSkeleton />;

  switch (user.role) {
    case 'SUPER_ADMIN': return <SuperAdminDashboard />;
    case 'ADMIN':       return <AdminDashboard />;
    case 'HEAD':        return <HeadDashboard />;
    case 'LEAD':        return <LeadDashboard />;
    case 'EMPLOYEE':
    default:            return <EmployeeDashboard />;
  }
}
