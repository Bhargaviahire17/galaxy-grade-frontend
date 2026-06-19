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
import { ApprovalModal } from '@/components/tasks/approval-modal';
import { useTeamTasks } from '@/hooks/use-tasks';
import { useTaskSocket } from '@/hooks/use-task-socket';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, CheckSquare, Clock, PlayCircle, CheckCircle2, XCircle, Hourglass, User, Users } from 'lucide-react';
import { leadTaskApi, headTaskApi } from '@/services/task.service';
import { tasksApi } from '@/lib/api/tasks';
import { employeeTaskApi } from '@/services/task.service';
import { SubmitTaskModal } from '@/components/tasks/submit-task-modal';
import { toast } from 'sonner';
import type { Task, TaskStatus, TaskSubmissionData } from '@/lib/types';

const statusTabs: { value: TaskStatus | 'all' | 'PENDING_APPROVAL'; label: string; icon: typeof CheckSquare }[] = [
  { value: 'all', label: 'All', icon: CheckSquare },
  { value: 'PENDING_APPROVAL', label: 'Proposals', icon: Hourglass },
  { value: 'ASSIGNED', label: 'Assigned', icon: Clock },
  { value: 'IN_PROGRESS', label: 'In Progress', icon: PlayCircle },
  { value: 'SUBMITTED', label: 'Submitted', icon: CheckCircle2 },
  { value: 'REASSIGNED', label: 'Revision', icon: XCircle },
  { value: 'APPROVED', label: 'Approved', icon: CheckCircle2 },
  { value: 'REJECTED', label: 'Rejected', icon: XCircle },
];

function TaskSection({
  tasks,
  isLoading,
  onApproveProposal,
  onApproveSubmitted,
  onReject,
  onReassign,
  onViewSubmission,
  onStartTask,
  onSubmitTask,
  showManagerActions,
  showEmployeeActions,
}: {
  tasks: Task[];
  isLoading: boolean;
  onApproveProposal?: (id: string) => void;
  onApproveSubmitted?: (id: string) => void;
  onReject?: (task: Task) => void;
  onReassign?: (task: Task) => void;
  onViewSubmission?: (id: string) => void;
  onStartTask?: (id: string) => void;
  onSubmitTask?: (task: Task) => void;
  showManagerActions: boolean;
  showEmployeeActions: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = tasks.filter((task) => {
    if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 bg-[#1E293B]" />)}
      </div>
    );
  }

  return (
    <div className="space-y-4">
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

      <Tabs value={statusFilter} onValueChange={setStatusFilter}>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-2">
          <TabsList className="flex flex-wrap items-center gap-2 h-auto bg-transparent p-0 border-0 w-full">
            {statusTabs.map((tab) => {
              const Icon = tab.icon;
              const count = tasks.filter((t) => tab.value === 'all' ? true : t.status === tab.value).length;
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
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckSquare className="h-12 w-12 text-[#62748E]/50 mb-4" />
              <p className="text-[#90A1B9]">No tasks found</p>
            </div>
          ) : (
            filtered.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                showActions={
                  showManagerActions
                    ? (task.status === 'SUBMITTED' || task.status === 'PENDING_APPROVAL')
                    : showEmployeeActions
                    ? (task.status === 'ASSIGNED' || task.status === 'IN_PROGRESS' || task.status === 'REASSIGNED' || task.status === 'REVISION')
                    : false
                }
                onApprove={
                  showManagerActions
                    ? (task.status === 'PENDING_APPROVAL' ? onApproveProposal : onApproveSubmitted)
                    : undefined
                }
                onReject={showManagerActions && onReject ? () => onReject(task) : undefined}
                onReassign={showManagerActions && task.status === 'SUBMITTED' && onReassign ? () => onReassign(task) : undefined}
                onViewSubmission={showManagerActions && (task.status === 'SUBMITTED' || task.status === 'PENDING_APPROVAL') ? onViewSubmission : undefined}
                onSubmit={
                  showEmployeeActions
                    ? (task.status === 'ASSIGNED' ? onStartTask
                      : (task.status === 'IN_PROGRESS' || task.status === 'REASSIGNED' || task.status === 'REVISION') ? () => onSubmitTask?.(task)
                      : undefined)
                    : undefined
                }
              />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function LeadTasks({ isHead = false }: { isHead?: boolean } = {}) {
  const taskApi = isHead ? headTaskApi : leadTaskApi;
  const myTasksKey = isHead ? 'head-my-tasks' : 'lead-my-tasks';
  const pendingKey = isHead ? 'head-pending-approvals' : 'lead-pending-approvals';

  const { tasks: teamTasks, isLoading: teamLoading, refresh: refreshTeam } = useTeamTasks();
  useTaskSocket();

  // My personal tasks (assigned TO the lead/head)
  const { data: myTasksData, mutate: refreshMyTasks } = useSWR(
    myTasksKey,
    async () => {
      const res = await tasksApi.getMyTasks();
      if (res.error) throw new Error(res.error);
      // Unwrap interceptor double-envelope: { data: { data: Task[], ... } }
      const envelope = res.data as any;
      const paginated = envelope?.data ?? envelope;
      const tasks = Array.isArray(paginated) ? paginated : (paginated?.data ?? paginated);
      const all: Task[] = Array.isArray(tasks) ? tasks : [];
      console.log('[LeadTasks] tasks array:', all);
      all.forEach((task: any) => {
        console.log({
          title: task.title,
          deadline: task.deadline,
          extendedDueDate: task.extendedDueDate,
          status: task.status,
        });
      });
      return all;
    },
    { revalidateOnFocus: true, refreshInterval: 30000 }
  );
  const myTasks: Task[] = Array.isArray(myTasksData) ? myTasksData : [];

  // Pending approvals from team members
  const { data: pendingData, mutate: refreshPending } = useSWR(
    pendingKey,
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

  // Team tasks: proposals + team tasks, deduplicated
  const allTeamTasks = [
    ...pendingProposals,
    ...safeTeamTasks.filter(t => !pendingProposals.some(p => p.id === t.id)),
  ];

  const [activeSection, setActiveSection] = useState<'my-work' | 'my-team'>('my-work');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [myWorkSubmitTask, setMyWorkSubmitTask] = useState<Task | null>(null);

  const invalidateCaches = async () => {
    await refreshTeam();
    await refreshPending();
    await refreshMyTasks();
    await globalMutate((key: unknown) => {
      if (typeof key !== 'string') return false;
      return (
        key.startsWith('my-tasks') ||
        key.startsWith('dashboard') ||
        key.startsWith('lead-') ||
        key.startsWith('head-')
      );
    });
  };


  // Lead's own task actions (same as employee flow)
  const handleMyTaskStart = async (taskId: string) => {
    const result = await employeeTaskApi.startTask(taskId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task started!');
      await refreshMyTasks();
    }
  };

  const handleMyTaskSubmit = (task: Task) => {
    setMyWorkSubmitTask(task);
    setSubmitModalOpen(true);
  };

  const handleMyTaskModalSubmit = async (taskId: string, data: TaskSubmissionData) => {
    const result = await employeeTaskApi.submitTask(taskId, data);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task submitted for review!');
      setSubmitModalOpen(false);
      await refreshMyTasks();
    }
  };

  const handleApproveProposal = (taskId: string) => {
    const task = allTeamTasks.find(t => t.id === taskId);
    setSelectedTask(task ?? null);
    setRewardModalOpen(true);
  };

  const handleApproveSubmitted = (taskId: string) => {
    const task = allTeamTasks.find(t => t.id === taskId);
    setSelectedTask(task ?? null);
    setRewardModalOpen(true);
  };

  const handleRewardApprove = async (taskId: string, reward: RewardData) => {
    const task = allTeamTasks.find(t => t.id === taskId);
    const isProposal = task?.status === 'PENDING_APPROVAL';
    const result = isProposal
      ? await taskApi.approveProposal(taskId, reward)
      : await taskApi.approveTask(taskId, reward);
    if (result.error) {
      toast.error(result.error);
      throw new Error(result.error);
    }
    const rewardData = result.data;
    if (rewardData && 'star' in rewardData && 'xp' in rewardData) {
      const starLabel = (rewardData as any).star.charAt(0) + (rewardData as any).star.slice(1).toLowerCase();
      toast.success(`⭐ ${starLabel} star + ${(rewardData as any).xp} XP granted!`);
    } else {
      const starLabel = reward.starType.charAt(0) + reward.starType.slice(1).toLowerCase();
      toast.success(`⭐ ${starLabel} star granted!`);
    }
    setSelectedTask(null);
    await invalidateCaches();
  };

  const handleReject = async (taskId: string, reason: string) => {
    const task = allTeamTasks.find(t => t.id === taskId);
    const isProposal = task?.status === 'PENDING_APPROVAL';
    const result = isProposal
      ? await taskApi.rejectProposal(taskId, reason)
      : await taskApi.rejectTask(taskId, reason);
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
    const result = await taskApi.reassignTask(taskId, feedbackNote);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success('Task sent back for revision.');
      await invalidateCaches();
      setReassignModalOpen(false);
      setSelectedTask(null);
    }
  };

  const handleViewSubmission = (taskId: string) => {
    const task = allTeamTasks.find(t => t.id === taskId);
    if (task) {
      setSelectedTask(task);
      setApprovalModalOpen(true);
    }
  };

  const handleRequestRevision = async (revisionData: { feedbackNote: string }) => {
    if (!selectedTask) return;
    try {
      const result = await taskApi.requestRevision(selectedTask.id, revisionData.feedbackNote);
      if (result.error) throw new Error(result.error);
      toast.success('Revision request sent successfully');
      setApprovalModalOpen(false);
      await invalidateCaches();
    } catch (error) {
      toast.error('Failed to request revision');
    }
  };

  return (
    <div className="space-y-6">
      {isHead ? (
        // HEAD: no tabs, show team tasks directly
        <TaskSection
          tasks={allTeamTasks}
          isLoading={teamLoading}
          onApproveProposal={handleApproveProposal}
          onApproveSubmitted={handleApproveSubmitted}
          onReject={(task) => { setSelectedTask(task); setRejectModalOpen(true); }}
          onReassign={(task) => { setSelectedTask(task); setReassignModalOpen(true); }}
          onViewSubmission={handleViewSubmission}
          showManagerActions={true}
          showEmployeeActions={false}
        />
      ) : (
        <>
          {/* Section Toggle */}
          <div className="flex gap-2 p-1 rounded-2xl bg-[#0B1120]/60 border border-[#314158]/40 w-fit">
            <button
              onClick={() => setActiveSection('my-work')}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                activeSection === 'my-work'
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-lg shadow-[#8B5CF6]/20'
                  : 'text-[#90A1B9] hover:text-white hover:bg-white/5'
              )}
            >
              <User className="h-4 w-4" />
              My Task
              <span className={cn(
                'min-w-[20px] h-5 px-1 rounded-full text-[11px] font-semibold flex items-center justify-center',
                activeSection === 'my-work' ? 'bg-black/20 text-white' : 'bg-white/10 text-slate-300'
              )}>
                {myTasks.length}
              </span>
            </button>
            <button
              onClick={() => setActiveSection('my-team')}
              className={cn(
                'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                activeSection === 'my-team'
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-lg shadow-[#8B5CF6]/20'
                  : 'text-[#90A1B9] hover:text-white hover:bg-white/5'
              )}
            >
              <Users className="h-4 w-4" />
              My Team
              <span className={cn(
                'min-w-[20px] h-5 px-1 rounded-full text-[11px] font-semibold flex items-center justify-center',
                activeSection === 'my-team' ? 'bg-black/20 text-white' : 'bg-white/10 text-slate-300'
              )}>
                {allTeamTasks.length}
              </span>
            </button>
          </div>

          {/* Section Label */}
          <div className="px-4 py-2 rounded-xl border text-sm font-medium w-fit bg-[#6366F1]/10 border-[#6366F1]/30 text-[#7C86FF]">
            {activeSection === 'my-work'
              ? '👤 Tasks assigned to you — your personal work'
              : '👥 Tasks from your team members — review & manage'}
          </div>

          {/* My Work Section */}
          {activeSection === 'my-work' && (
            <TaskSection
              tasks={myTasks}
              isLoading={false}
              showManagerActions={false}
              showEmployeeActions={true}
              onStartTask={handleMyTaskStart}
              onSubmitTask={handleMyTaskSubmit}
            />
          )}

          {/* My Team Section */}
          {activeSection === 'my-team' && (
            <TaskSection
              tasks={allTeamTasks}
              isLoading={teamLoading}
              onApproveProposal={handleApproveProposal}
              onApproveSubmitted={handleApproveSubmitted}
              onReject={(task) => { setSelectedTask(task); setRejectModalOpen(true); }}
              onReassign={(task) => { setSelectedTask(task); setReassignModalOpen(true); }}
              onViewSubmission={handleViewSubmission}
              showManagerActions={true}
              showEmployeeActions={false}
            />
          )}
        </>
      )}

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

      {selectedTask && (
        <ApprovalModal
          open={approvalModalOpen}
          onOpenChange={setApprovalModalOpen}
          task={selectedTask}
          onOpenRewardModal={(task) => {
            setSelectedTask(task);
            setRewardModalOpen(true);
            setApprovalModalOpen(false);
          }}
          onReject={async (reason) => {
            await handleReject(selectedTask.id, reason);
            setApprovalModalOpen(false);
          }}
          onExtendDueDate={async () => {}}
          onRequestRevision={handleRequestRevision}
        />
      )}

      <SubmitTaskModal
        open={submitModalOpen}
        onOpenChange={setSubmitModalOpen}
        task={myWorkSubmitTask}
        onSubmit={handleMyTaskModalSubmit}
      />
    </div>
  );
}
