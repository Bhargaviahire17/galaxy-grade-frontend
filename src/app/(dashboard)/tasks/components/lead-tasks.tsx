'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { mutate as globalMutate } from 'swr';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TaskCard } from '@/components/tasks/task-card';
import { RejectTaskModal } from '@/components/tasks/reject-task-modal';
import { ReassignTaskModal } from '@/components/tasks/reassign-task-modal';
import { RewardTaskModal, type RewardData } from '@/components/tasks/reward-task-modal';
import { useTeamTasks } from '@/hooks/use-tasks';
import { useTaskSocket } from '@/hooks/use-task-socket';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, CheckSquare, Clock, PlayCircle, CheckCircle2, XCircle, Hourglass } from 'lucide-react';
import { leadTaskApi } from '@/services/task.service';
import { tasksApi } from '@/lib/api/tasks';
import { toast } from 'sonner';
import type { Task, TaskStatus } from '@/lib/types';

const statusTabs: { value: TaskStatus | 'all' | 'PENDING_APPROVAL'; label: string; icon: typeof CheckSquare }[] = [
  { value: 'all', label: 'All Tasks', icon: CheckSquare },
  { value: 'PENDING_APPROVAL', label: 'Proposals', icon: Hourglass },
  { value: 'ASSIGNED', label: 'Assigned', icon: Clock },
  { value: 'IN_PROGRESS', label: 'In Progress', icon: PlayCircle },
  { value: 'SUBMITTED', label: 'Submitted', icon: CheckCircle2 },
  { value: 'REASSIGNED', label: 'Revision', icon: XCircle },
  { value: 'APPROVED', label: 'Approved', icon: CheckCircle2 },
  { value: 'REJECTED', label: 'Rejected', icon: XCircle },
];

export function LeadTasks() {
  const { tasks: teamTasks, isLoading: teamLoading, refresh: refreshTeam } = useTeamTasks();
  useTaskSocket();

  // Fetch pending proposals (PENDING_APPROVAL from team members)
  const { data: pendingData, mutate: refreshPending } = useSWR(
    'lead-pending-approvals',
    async () => {
      const res = await tasksApi.getPendingApprovals();
      if (res.error) throw new Error(res.error);
      const raw = res.data as any;
      return (raw?.tasks ?? raw?.data ?? []) as Task[];
    },
    { revalidateOnFocus: false }
  );
  const pendingProposals: Task[] = Array.isArray(pendingData) ? pendingData : [];
  const safeTeamTasks: Task[] = Array.isArray(teamTasks) ? teamTasks : [];

  // Merge: proposals + team tasks, deduplicated by id
  const allTasks = [
    ...pendingProposals,
    ...safeTeamTasks.filter(t => !pendingProposals.some(p => p.id === t.id))
  ];

  const isLoading = teamLoading;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const filteredTasks = allTasks.filter((task) => {
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;
    return true;
  });

  const invalidateCaches = async () => {
    await refreshTeam();
    await refreshPending();
    await globalMutate((key: unknown) => {
      if (typeof key !== 'string') return false;
      return key.startsWith('my-tasks') || key.startsWith('dashboard');
    });
  };

  const handleApproveProposal = async (taskId: string) => {
    const task = allTasks.find(t => t.id === taskId);
    setSelectedTask(task ?? null);
    setRewardModalOpen(true);
  };

  const handleApproveSubmitted = async (taskId: string) => {
    const task = allTasks.find(t => t.id === taskId);
    setSelectedTask(task ?? null);
    setRewardModalOpen(true);
  };

  const handleRewardApprove = async (taskId: string, reward: RewardData) => {
    const task = allTasks.find(t => t.id === taskId);
    const isProposal = task?.status === 'PENDING_APPROVAL';
    const result = isProposal
      ? await leadTaskApi.approveProposal(taskId, reward)
      : await leadTaskApi.approveTask(taskId, reward);
    if (result.error) {
      toast.error(result.error);
      throw new Error(result.error);
    }
    toast.success(`⭐ ${reward.starType} star + ${reward.xpValue} XP granted!`);
    setSelectedTask(null);
    await invalidateCaches();
  };

  const handleReject = async (taskId: string, reason: string) => {
    const task = allTasks.find(t => t.id === taskId);
    const isProposal = task?.status === 'PENDING_APPROVAL';
    const result = isProposal
      ? await leadTaskApi.rejectProposal(taskId, reason)
      : await leadTaskApi.rejectTask(taskId, reason);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.error(isProposal ? 'Proposal rejected.' : 'Task rejected.');
      await invalidateCaches();
      setRejectModalOpen(false);
      setSelectedTask(null);
    }
  };

  const handleReassign = async (taskId: string, feedbackNote: string) => {
    const result = await leadTaskApi.reassignTask(taskId, feedbackNote);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task sent back for revision.');
      await invalidateCaches();
      setReassignModalOpen(false);
      setSelectedTask(null);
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
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-2">
          <TabsList className="flex flex-wrap items-center gap-2 h-auto bg-transparent p-0 border-0 w-full">
            {statusTabs.map((tab) => {
              const Icon = tab.icon;
              const count = allTasks.filter((t) => tab.value === 'all' ? true : t.status === tab.value).length;
              const isActive = statusFilter === tab.value;
              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className={cn(
                    'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                    'data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#6366F1] data-[state=active]:to-[#8B5CF6]',
                    'data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-[#8B5CF6]/20',
                    'text-slate-400 hover:text-white hover:bg-white/[0.04] data-[state=inactive]:bg-transparent'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline text-sm font-medium">{tab.label}</span>
                  <span
                    className={cn(
                      'min-w-[22px] h-[22px] px-1.5 rounded-full flex items-center justify-center text-[11px] font-semibold',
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
                showActions={task.status === 'SUBMITTED' || task.status === 'PENDING_APPROVAL'}
                onApprove={task.status === 'PENDING_APPROVAL' ? handleApproveProposal : handleApproveSubmitted}
                onReject={() => { setSelectedTask(task); setRejectModalOpen(true); }}
                onReassign={task.status === 'SUBMITTED' ? () => { setSelectedTask(task); setReassignModalOpen(true); } : undefined}
              />
            ))
          )}
        </TabsContent>
      </Tabs>

      <RewardTaskModal
        open={rewardModalOpen}
        onOpenChange={setRewardModalOpen}
        task={selectedTask}
        onApprove={handleRewardApprove}
      />

      <RejectTaskModal
        open={rejectModalOpen}
        onOpenChange={setRejectModalOpen}
        task={selectedTask}
        onReject={handleReject}
      />

      <ReassignTaskModal
        open={reassignModalOpen}
        onOpenChange={setReassignModalOpen}
        task={selectedTask}
        onReassign={handleReassign}
      />
    </div>
  );
}
