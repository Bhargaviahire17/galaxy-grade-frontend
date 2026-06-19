'use client';

import React, { useState } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { EmployeeTasks } from '../tasks/components/employee-tasks';
import { LeadTasks } from '../tasks/components/lead-tasks';
import { HeadTasks } from '../tasks/components/head-tasks';
import { AdminTasks } from '../tasks/components/admin-tasks';
import { CreateTaskModal } from '@/components/tasks/create-task-modal';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { mutate as globalMutate } from 'swr';

export default function QuestLogPage() {
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const role = user?.role;
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const canCreateTask = role === 'HEAD' || role === 'LEAD';

  const headerActions = canCreateTask ? (
    <Button
      onClick={() => setCreateModalOpen(true)}
      className="bg-linear-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E0] hover:to-[#7C3AED] text-white"
    >
      <Plus className="h-4 w-4 mr-2" />
      Create Task
    </Button>
  ) : undefined;

  if (!hasHydrated || isLoading) {
    return (
      <>
        <DashboardHeader pageTitle="Quest Log" />
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 bg-[#1E293B] rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-10 w-full bg-[#1E293B]" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 bg-[#1E293B] rounded-xl" />
            ))}
          </div>
        </div>
      </>
    );
  }

  if (!user || !role) {
    return (
      <>
        <DashboardHeader pageTitle="Quest Log" />
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Access Denied</h3>
          <p className="text-[#90A1B9] max-w-md">
            Unable to determine your role. Please log in again or contact support.
          </p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => window.location.href = '/login'} className="bg-[#6366F1] hover:bg-[#5558E0]">
              Go to Login
            </Button>
            <Button variant="outline" onClick={() => window.location.reload()} className="border-[#314158] text-[#90A1B9] hover:bg-[#1E293B]">
              Retry
            </Button>
          </div>
        </div>
      </>
    );
  }

  const roleComponents: Record<string, React.ReactNode> = {
    EMPLOYEE: <EmployeeTasks />,
    LEAD: <LeadTasks />,
    HEAD: <HeadTasks />,
    ADMIN: <AdminTasks />,
  };

  const content = roleComponents[role];

  if (!content) {
    return (
      <>
        <DashboardHeader pageTitle="Quest Log" />
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <AlertTriangle className="w-12 h-12 text-[#F59E0B] mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Invalid Role</h3>
          <p className="text-[#90A1B9]">Detected role: <code className="bg-[#1E293B] px-2 py-1 rounded">{role}</code></p>
          <Button onClick={() => window.location.href = '/login'} className="mt-4 bg-[#6366F1] hover:bg-[#5558E0]">
            Re-login
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <DashboardHeader pageTitle="Quest Log" actions={headerActions} />
      {content}
      {canCreateTask && (
        <CreateTaskModal
          open={createModalOpen}
          onOpenChange={setCreateModalOpen}
          onSuccess={async () => {
            await globalMutate((key: unknown) => {
              if (typeof key !== 'string') return false;
              return (
                key.startsWith('my-tasks') ||
                key.startsWith('team-tasks') ||
                key.startsWith('tasks') ||
                key.startsWith('lead-') ||
                key.startsWith('head-')
              );
            });
          }}
        />
      )}
    </>
  );
}
