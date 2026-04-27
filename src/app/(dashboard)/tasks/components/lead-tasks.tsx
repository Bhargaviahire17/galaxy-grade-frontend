'use client';

import { useState } from 'react';
import { mutate as globalMutate } from 'swr';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TaskCard } from '@/components/tasks/task-card';
import { RejectTaskModal } from '@/components/tasks/reject-task-modal';
import { useTeamTasks } from '@/hooks/use-tasks';
import { useTaskSocket } from '@/hooks/use-task-socket';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, CheckSquare, Clock, PlayCircle, CheckCircle2, XCircle } from 'lucide-react';
import { leadTaskApi } from '@/services/task.service';
import { toast } from 'sonner';
import type { Task, TaskStatus } from '@/lib/types';

const statusTabs: { value: TaskStatus | 'all'; label: string; icon: typeof CheckSquare }[] = [
  { value: 'all', label: 'All Tasks', icon: CheckSquare },
  { value: 'ASSIGNED', label: 'Pending', icon: Clock },
  { value: 'IN_PROGRESS', label: 'In Progress', icon: PlayCircle },
  { value: 'SUBMITTED', label: 'Submitted', icon: CheckCircle2 },
  { value: 'APPROVED', label: 'Approved', icon: CheckCircle2 },
  { value: 'REJECTED', label: 'Rejected', icon: XCircle },
];

export function LeadTasks() {
  const { tasks, isLoading, refresh } = useTeamTasks();
  useTaskSocket(); // real-time updates

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const filteredTasks = tasks.filter((task) => {
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;
    return true;
  });

  const handleApprove = async (taskId: string) => {
    const result = await leadTaskApi.approveTask(taskId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task approved! XP awarded.');
      await refresh();
      // Invalidate employee's my-tasks and profile caches
      await globalMutate('profile');
      await globalMutate((key: unknown) => {
        if (typeof key !== 'string') return false;
        return key.startsWith('my-tasks') || key.startsWith('dashboard');
      });
    }
  };

  const handleReject = async (taskId: string, reason: string) => {
    const result = await leadTaskApi.rejectTask(taskId, reason);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task rejected.');
      await refresh();
      // Invalidate employee's my-tasks cache
      await globalMutate((key: unknown) => {
        if (typeof key !== 'string') return false;
        return key.startsWith('my-tasks');
      });
      setRejectModalOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full bg-[#1E293B]" />
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1 bg-[#1E293B]" />
          <Skeleton className="h-10 w-40 bg-[#1E293B]" />
        </div>
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 bg-[#1E293B]" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
        <Input
          type="search"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-[#0B1120]/50 border-[#314158]/50 text-white placeholder:text-[#62748E]"
        />
      </div>

      {/* Status Tabs */}
      <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
        <TabsList className="w-full flex-wrap h-auto bg-[#0B1120]/50 p-1 border border-[#314158]/50">
          {statusTabs.map((tab) => {
            const Icon = tab.icon;
            const count = tasks.filter((t) => tab.value === 'all' ? true : t.status === tab.value).length;
            return (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={cn(
                  'flex-1 min-w-[100px] data-[state=active]:bg-[#6366F1] data-[state=active]:text-white text-[#62748E]'
                )}
              >
                <Icon className="h-4 w-4 mr-1.5" />
                <span className="hidden sm:inline">{tab.label}</span>
                <Badge
                  variant="secondary"
                  className={cn(
                    'ml-1.5 h-5 px-1.5 text-xs',
                    statusFilter === tab.value ? 'bg-white/20 text-white' : 'bg-[#1E293B] text-[#90A1B9]'
                  )}
                >
                  {count}
                </Badge>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value={statusFilter} className="mt-6 space-y-4">
          {filteredTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckSquare className="h-12 w-12 text-[#62748E]/50 mb-4" />
              <p className="text-[#90A1B9]">No tasks found</p>
              <p className="text-sm text-[#62748E]">Create a new task to get started</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                showActions={task.status === 'SUBMITTED'}
                onApprove={handleApprove}
                onReject={() => { setSelectedTask(task); setRejectModalOpen(true); }}
              />
            ))
          )}
        </TabsContent>
      </Tabs>

      <RejectTaskModal
        open={rejectModalOpen}
        onOpenChange={setRejectModalOpen}
        task={selectedTask}
        onReject={handleReject}
      />
    </div>
  );
}
