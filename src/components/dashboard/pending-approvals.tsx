'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle2, AlertCircle, Zap, Inbox, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';
import { ApprovalModal } from '@/components/tasks/approval-modal';
import { RewardTaskModal, type RewardData } from '@/components/tasks/reward-task-modal';
import { leadTaskApi } from '@/services/task.service';
import { toast } from 'sonner';
import { mutate } from 'swr';
import { LEAD_DASHBOARD_KEY, PENDING_APPROVALS_KEY, TEAM_TASKS_KEY } from '@/hooks/useLeadDashboard';

interface PendingApprovalsProps {
  pendingTasks: Task[];
  isLoading: boolean;
  onApprove: (id: string) => Promise<{ success: boolean; error?: string; task?: any }>;
  onReject: (id: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  onRevise?: (id: string, feedback: string) => Promise<{ success: boolean; error?: string }>;
}

const getRelativeTime = (date: string | Date) => {
  const diffMs = Date.now() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(date).toLocaleDateString();
};

export function PendingApprovals({ pendingTasks, isLoading }: PendingApprovalsProps) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [approvalOpen, setApprovalOpen] = useState(false);
  const [rewardOpen, setRewardOpen] = useState(false);

  const invalidate = () => {
    mutate(PENDING_APPROVALS_KEY);
    mutate(LEAD_DASHBOARD_KEY);
    mutate(TEAM_TASKS_KEY);
  };

  const handleViewSubmission = (task: Task) => {
    setSelectedTask(task);
    setApprovalOpen(true);
  };

  const handleRewardApprove = async (taskId: string, reward: RewardData) => {
    const task = pendingTasks.find(t => t.id === taskId);
    const isProposal = task?.status === 'PENDING_APPROVAL';
    const result = isProposal
      ? await leadTaskApi.approveProposal(taskId, reward)
      : await leadTaskApi.approveTask(taskId, reward);
    if (result.error) { toast.error(result.error); throw new Error(result.error); }
    toast.success('Task approved!');
    setSelectedTask(null);
    invalidate();
  };

  const handleReject = async (reason: string) => {
    if (!selectedTask) return;
    const isProposal = selectedTask.status === 'PENDING_APPROVAL';
    const result = isProposal
      ? await leadTaskApi.rejectProposal(selectedTask.id, reason)
      : await leadTaskApi.rejectTask(selectedTask.id, reason);
    if (result.error) { toast.error(result.error); return; }
    toast.success('Task rejected.');
    setApprovalOpen(false);
    setSelectedTask(null);
    invalidate();
  };

  const handleRequestRevision = async (data: { feedbackNote: string }) => {
    if (!selectedTask) return;
    const result = await leadTaskApi.requestRevision(selectedTask.id, data.feedbackNote);
    if (result.error) { toast.error(result.error); return; }
    toast.success('Revision requested.');
    setApprovalOpen(false);
    setSelectedTask(null);
    invalidate();
  };

  if (isLoading) {
    return (
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader><Skeleton className="h-6 w-48 bg-[#1E293B]" /></CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full bg-[#1E293B]" />)}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/30">
                <Inbox className="h-5 w-5 text-[#F59E0B]" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold text-white font-orbitron">
                  Team Approvals
                </CardTitle>
                <p className="text-xs text-[#90A1B9] mt-0.5">
                  {pendingTasks.length > 0
                    ? `${pendingTasks.length} submission${pendingTasks.length !== 1 ? 's' : ''} awaiting review`
                    : 'No pending submissions'}
                </p>
              </div>
            </div>
            {pendingTasks.length > 0 && (
              <Badge variant="secondary" className="bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30 animate-pulse text-xs">
                <AlertCircle className="h-3 w-3 mr-1" />
                {pendingTasks.length}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[380px]">
            {pendingTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <div className="w-14 h-14 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/30 flex items-center justify-center mb-3">
                  <CheckCircle2 className="h-7 w-7 text-[#22C55E]" />
                </div>
                <p className="text-white font-medium text-sm mb-1">All Caught Up!</p>
                <p className="text-xs text-[#90A1B9]">No submissions pending review</p>
              </div>
            ) : (
              <div className="space-y-2 px-5 pb-5">
                {pendingTasks.map(task => (
                  <div
                    key={task.id}
                    className={cn(
                      'p-3.5 rounded-xl border border-[#314158]/50 bg-[#1E293B]/60',
                      'hover:border-[#F59E0B]/30 hover:bg-[#1E293B]/80 transition-all duration-200'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border-2 border-[#F59E0B]/30 shrink-0">
                        <AvatarImage src={task.assignedTo?.avatar_url} />
                        <AvatarFallback className="bg-[#F59E0B]/20 text-[#F59E0B] text-xs font-semibold">
                          {task.assignedTo?.name?.charAt(0).toUpperCase() || '?'}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-white font-medium text-sm truncate">{task.title}</p>
                            <p className="text-[#90A1B9] text-xs mt-0.5">
                              <span className="text-[#F59E0B]">{task.assignedTo?.name || 'Unknown'}</span>
                              {' · '}{getRelativeTime(task.updatedAt)}
                            </p>
                          </div>
                          <Badge variant="outline" className="shrink-0 text-[#22C55E] border-[#22C55E]/40 text-xs bg-[#22C55E]/10">
                            <Zap className="h-3 w-3 mr-1" />
                            +{task.xpReward} XP
                          </Badge>
                        </div>

                        <div className="mt-2.5">
                          <Button
                            size="sm"
                            onClick={() => handleViewSubmission(task)}
                            className="h-7 px-3 text-xs bg-[#6366F1]/15 border border-[#6366F1]/40 text-[#7C86FF] hover:bg-[#6366F1]/25 hover:border-[#6366F1]/60 transition-all"
                          >
                            <ExternalLink className="h-3 w-3 mr-1.5" />
                            View Submission
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {selectedTask && (
        <>
          <ApprovalModal
            open={approvalOpen}
            onOpenChange={setApprovalOpen}
            task={selectedTask}
            onOpenRewardModal={(task) => {
              setSelectedTask(task);
              setRewardOpen(true);
              setApprovalOpen(false);
            }}
            onReject={handleReject}
            onExtendDueDate={async () => {}}
            onRequestRevision={handleRequestRevision}
          />
          <RewardTaskModal
            open={rewardOpen}
            onOpenChange={setRewardOpen}
            task={selectedTask}
            onApprove={handleRewardApprove}
          />
        </>
      )}
    </>
  );
}
