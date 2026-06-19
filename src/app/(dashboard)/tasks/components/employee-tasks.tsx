'use client';

import { useState } from 'react';
import { mutate as globalMutate } from 'swr';
import { cn } from '@/lib/utils';
import { TaskCard } from '@/components/tasks/task-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Rocket, CheckSquare, Clock, PlayCircle, CheckCircle2, XCircle, Search, Hourglass } from 'lucide-react';
import { useMyTasks } from '@/hooks/use-tasks';
import { useTaskSocket } from '@/hooks/use-task-socket';
import { employeeTaskApi } from '@/services/task.service';
import { SuggestiveTasks } from '@/components/dashboard/employee/suggestive-tasks';
import { SubmitTaskModal } from '@/components/tasks/submit-task-modal';
import { toast } from 'sonner';
import type { TaskStatus, TaskSubmissionData } from '@/lib/types';

const statusTabs = [
  { value: 'all', label: 'All', icon: CheckSquare },
  { value: 'PENDING_APPROVAL', label: 'Pending Approval', icon: Hourglass },
  { value: 'ASSIGNED', label: 'Assigned', icon: Clock },
  { value: 'IN_PROGRESS', label: 'In Progress', icon: PlayCircle },
  { value: 'REASSIGNED', label: 'Needs Revision', icon: XCircle },
  { value: 'SUBMITTED', label: 'Submitted', icon: CheckCircle2 },
  { value: 'APPROVED', label: 'Approved', icon: CheckCircle2 },
  { value: 'REJECTED', label: 'Rejected', icon: XCircle },
] as const;

export function EmployeeTasks() {
  const { tasks, isLoading, error, refresh } = useMyTasks();
  useTaskSocket();

  const handleTaskSubmitted = async () => {
    await globalMutate((key: unknown) => {
      if (typeof key !== 'string') return false;
      return key.startsWith('my-tasks') || key.startsWith('tasks');
    });
    await refresh();
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionTaskId, setActionTaskId] = useState<string | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);

  const filteredTasks = tasks.filter((task) => {
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;
    return true;
  });

  const handleStart = async (taskId: string) => {
    setActionTaskId(taskId);
    const result = await employeeTaskApi.startTask(taskId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task started!');
      await refresh();
    }
    setActionTaskId(null);
  };

  const handleSubmit = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      setSelectedTask(task);
      setSubmitModalOpen(true);
    }
  };

  const handleModalSubmit = async (taskId: string, data: TaskSubmissionData) => {
    setActionTaskId(taskId);
    const result = await employeeTaskApi.submitTask(taskId, data);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task submitted for review!');
      await refresh();
      await globalMutate('dashboard');
      await globalMutate('profile');
      await globalMutate((key: unknown) => {
        if (typeof key !== 'string') return false;
        return (
          key.startsWith('my-tasks') ||
          key.startsWith('tasks') ||
          key.startsWith('lead-') ||
          key.startsWith('head-')
        );
      });
    }
    setActionTaskId(null);
  };

  const reassignedCount = tasks.filter((t) => t.status === 'REASSIGNED').length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full bg-[#1E293B]" />
        <Skeleton className="h-10 w-full bg-[#1E293B]" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 bg-[#1E293B]" />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-red-400 font-medium">Failed to load tasks</p>
        <p className="text-sm text-[#90A1B9] mt-1">{error}</p>
        <button onClick={() => refresh()} className="mt-4 text-sm text-[#6366F1] hover:underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-3 w-full max-w-full overflow-x-hidden">
      {/* Suggest a Task */}
      <SuggestiveTasks onTaskSubmitted={handleTaskSubmitted} />

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
        <Input
          type="search"
          placeholder="Search your quests..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-9 bg-white/[0.02] border-white/10 text-white placeholder:text-[#62748E] text-sm"
        />
      </div>

      {/* Filter Pills */}
      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <div className="w-full">
          <TabsList className="flex flex-wrap items-center gap-2 h-auto bg-transparent p-0 border-0 w-full">
            {statusTabs.map((tab) => {
              const Icon = tab.icon;
              const count = tasks.filter((t) =>
                tab.value === 'all' ? true : t.status === (tab.value as TaskStatus)
              ).length;
              const isActive = statusFilter === tab.value;
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={cn(
                    'h-9 px-4 rounded-xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap text-sm font-medium',
                    'data-[state=active]:bg-[#8B5CF6] data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                    'data-[state=inactive]:bg-white/[0.03] data-[state=inactive]:text-slate-400',
                    'hover:bg-white/[0.06] hover:text-white data-[state=active]:hover:bg-[#8B5CF6]'
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span
                    className={cn(
                      'min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-semibold',
                      isActive ? 'bg-black/20 text-white' : 'bg-white/10 text-slate-300'
                    )}
                  >
                    {count}
                  </span>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        <TabsContent value={statusFilter} className="mt-3 space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Rocket className="h-10 w-10 text-[#62748E]/50 mb-3" />
              <p className="text-white font-medium text-sm">No quests found</p>
              <p className="text-xs text-[#90A1B9]">New tasks will appear here when assigned</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                showAssignee={false}
                showActions={['ASSIGNED', 'IN_PROGRESS', 'REASSIGNED'].includes(task.status)}
                onSubmit={
                  task.status === 'ASSIGNED' ? handleStart
                  : task.status === 'IN_PROGRESS' ? handleSubmit
                  : task.status === 'REASSIGNED' ? handleSubmit
                  : undefined
                }
                isSubmitting={actionTaskId === task.id}
              />
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Submit Task Modal */}
      <SubmitTaskModal
        open={submitModalOpen}
        onOpenChange={setSubmitModalOpen}
        task={selectedTask}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
}
