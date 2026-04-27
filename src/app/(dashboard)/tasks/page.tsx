'use client';

import { useAuth } from '@/stores/auth.store';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { EmployeeTasks } from './components/employee-tasks';
import { LeadTasks } from './components/lead-tasks';
import { HeadTasks } from './components/head-tasks';
import { AdminTasks } from './components/admin-tasks';
import { Skeleton } from '@/components/ui/skeleton';

export default function TasksPage() {
  const { user, hasHydrated } = useAuth();

  // Wait for auth store hydration to prevent role flashing
  if (!hasHydrated) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 bg-[#1E293B]" />
        <Skeleton className="h-24 w-full bg-[#1E293B]" />
        <Skeleton className="h-10 w-full bg-[#1E293B]" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 bg-[#1E293B]" />
          ))}
        </div>
      </div>
    );
  }

  // Role-based task views with consistent header layout
  const role = user?.role;

  const getPageTitle = (r: string | undefined) => {
    switch (r) {
      case 'ADMIN': return 'System Control';
      case 'HEAD': return 'Strategic View';
      case 'LEAD': return 'Mission Control';
      default: return 'My Missions';
    }
  };

  const renderTasks = () => {
    if (role === 'ADMIN') return <AdminTasks />;
    if (role === 'HEAD') return <HeadTasks />;
    if (role === 'LEAD') return <LeadTasks />;
    return <EmployeeTasks />;
  };

  return (
    <>
      <DashboardHeader pageTitle={getPageTitle(role)} />
      <div className="space-y-6">
        {renderTasks()}
      </div>
    </>
  );
}
