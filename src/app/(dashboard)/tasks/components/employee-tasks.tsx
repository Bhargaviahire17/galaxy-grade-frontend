'use client';

import { useState } from 'react';
import { mutate as globalMutate } from 'swr';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { TaskCard } from '@/components/tasks/task-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Rocket, CheckSquare, Clock, PlayCircle, CheckCircle2, XCircle, Zap, Search } from 'lucide-react';
import { useMyTasks } from '@/hooks/use-tasks';
import { useTaskSocket } from '@/hooks/use-task-socket';
import { employeeTaskApi } from '@/services/task.service';
import { toast } from 'sonner';
import type { TaskStatus } from '@/lib/types';

const statusTabs = [
  { value: 'all', label: 'All', icon: CheckSquare },
  { value: 'ASSIGNED', label: 'Pending', icon: Clock },
  { value: 'IN_PROGRESS', label: 'In Progress', icon: PlayCircle },
  { value: 'SUBMITTED', label: 'Submitted', icon: CheckCircle2 },
  { value: 'APPROVED', label: 'Approved', icon: CheckCircle2 },
  { value: 'REJECTED', label: 'Rejected', icon: XCircle },
] as const;

export function EmployeeTasks() {
  const { tasks, isLoading, refresh } = useMyTasks();
  useTaskSocket(); // real-time updates

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actionTaskId, setActionTaskId] = useState<string | null>(null);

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

  const handleSubmit = async (taskId: string) => {
    setActionTaskId(taskId);
    const result = await employeeTaskApi.submitTask(taskId, 'Task completed and submitted for review');
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task submitted for review!');
      await refresh();
      // Invalidate related caches for real-time updates
      await globalMutate('dashboard');
      await globalMutate('profile');
      await globalMutate((key: unknown) => {
        if (typeof key !== 'string') return false;
        return key.startsWith('my-tasks') || key.startsWith('tasks');
      });
    }
    setActionTaskId(null);
  };

  const totalXPEarned = tasks
    .filter((t) => t.status === 'APPROVED')
    .reduce((sum, t) => sum + (t.xpReward || 0), 0);
  const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const pendingApproval = tasks.filter((t) => t.status === 'SUBMITTED').length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full bg-[#1E293B]" />
        <Skeleton className="h-10 w-full bg-[#1E293B]" />
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 bg-[#1E293B]" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#6366F1]/20 p-2 rounded-lg">
              <Zap className="h-5 w-5 text-[#6366F1]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{totalXPEarned}</p>
              <p className="text-xs text-[#90A1B9]">XP Earned</p>
            </div>
          </div>
        </Card>
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#3B82F6]/20 p-2 rounded-lg">
              <PlayCircle className="h-5 w-5 text-[#3B82F6]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{inProgressCount}</p>
              <p className="text-xs text-[#90A1B9]">In Progress</p>
            </div>
          </div>
        </Card>
        <Card className="bg-[#0B1120]/60 border-[#314158]/50 p-4">
          <div className="flex items-center gap-3">
            <div className="bg-[#F59E0B]/20 p-2 rounded-lg">
              <Clock className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{pendingApproval}</p>
              <p className="text-xs text-[#90A1B9]">Pending Approval</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
        <Input
          type="search"
          placeholder="Search your quests..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-[#0B1120]/50 border-[#314158]/50 text-white placeholder:text-[#62748E]"
        />
      </div>

      {/* Status Tabs */}
      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList className="w-full flex-wrap h-auto bg-[#0B1120]/50 p-1 border border-[#314158]/50">
          {statusTabs.map((tab) => {
            const Icon = tab.icon;
            const count = tasks.filter((t) =>
              tab.value === 'all' ? true : t.status === (tab.value as TaskStatus)
            ).length;
            return (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={cn(
                  'flex-1 min-w-20 data-[state=active]:bg-[#6366F1] data-[state=active]:text-white text-[#62748E]'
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
              <Rocket className="h-12 w-12 text-[#62748E]/50 mb-4" />
              <p className="text-white font-medium">No quests found</p>
              <p className="text-sm text-[#90A1B9]">New tasks will appear here when assigned</p>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                showAssignee={false}
                showActions={task.status === 'ASSIGNED' || task.status === 'IN_PROGRESS'}
                onSubmit={task.status === 'ASSIGNED' ? handleStart : task.status === 'IN_PROGRESS' ? handleSubmit : undefined}
                isSubmitting={actionTaskId === task.id}
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
