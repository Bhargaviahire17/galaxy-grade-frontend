'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle2, XCircle, AlertCircle, Clock, Zap, RotateCcw, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

interface PendingApprovalsProps {
  pendingTasks: Task[];
  isLoading: boolean;
  onApprove: (id: string) => Promise<{ success: boolean; error?: string; task?: any }>;
  onReject: (id: string, reason: string) => Promise<{ success: boolean; error?: string }>;
  onRevise?: (id: string, feedback: string) => Promise<{ success: boolean; error?: string }>;
}

export function PendingApprovals({
  pendingTasks,
  isLoading,
  onApprove,
  onReject,
  onRevise,
}: PendingApprovalsProps) {
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [revisingId, setRevisingId] = useState<string | null>(null);
  const [feedbackReason, setFeedbackReason] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const handleApprove = async (taskId: string) => {
    setProcessingIds(prev => new Set(prev).add(taskId));
    try {
      await onApprove(taskId);
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const handleReject = async (taskId: string) => {
    if (!feedbackReason.trim()) return;
    setProcessingIds(prev => new Set(prev).add(taskId));
    setActionError(null);
    try {
      const result = await onReject(taskId, feedbackReason);
      if (result.success) {
        setRejectingId(null);
        setFeedbackReason('');
      } else {
        setActionError(result.error || 'Failed to reject task');
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to reject task');
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  const handleRevise = async (taskId: string) => {
    if (!feedbackReason.trim() || !onRevise) return;
    setProcessingIds(prev => new Set(prev).add(taskId));
    setActionError(null);
    try {
      const result = await onRevise(taskId, feedbackReason);
      if (result.success) {
        setRevisingId(null);
        setFeedbackReason('');
      } else {
        setActionError(result.error || 'Failed to request revision');
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to request revision');
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
  };

  // Format relative time (e.g., "2 hours ago")
  const getRelativeTime = (date: string | Date) => {
    const now = new Date();
    const submitted = new Date(date);
    const diffMs = now.getTime() - submitted.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return submitted.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader>
          <Skeleton className="h-6 w-48 bg-[#1E293B]" />
        <Skeleton className="h-4 w-32 bg-[#1E293B]" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full bg-[#1E293B]" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/30">
              <Inbox className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-white font-orbitron">
                Manager Inbox
              </CardTitle>
              <p className="text-sm text-[#90A1B9] mt-0.5">
                {pendingTasks.length > 0
                  ? `${pendingTasks.length} task${pendingTasks.length !== 1 ? 's' : ''} awaiting approval`
                  : 'No pending approvals'}
              </p>
            </div>
          </div>
          {pendingTasks.length > 0 && (
            <Badge variant="secondary" className="bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30 animate-pulse">
              <AlertCircle className="h-3 w-3 mr-1" />
              {pendingTasks.length} Pending
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px]">
          {pendingTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/30 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-[#22C55E]" />
              </div>
              <p className="text-white font-semibold mb-1">All Caught Up!</p>
              <p className="text-sm text-[#90A1B9]">No tasks pending approval</p>
            </div>
          ) : (
            <div className="space-y-3 px-6 pb-6">
              {actionError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {actionError}
                </div>
              )}
              {pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    'p-4 rounded-xl border border-[#314158]/50 bg-[#1E293B]/60',
                    'hover:border-[#6366F1]/40 hover:bg-[#1E293B]/80',
                    'transition-all duration-200'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10 border-2 border-[#6366F1]/30">
                      <AvatarImage src={task.assignedTo?.avatar_url} />
                      <AvatarFallback className="bg-[#6366F1]/20 text-[#7C86FF] text-sm font-medium">
                        {task.assignedTo?.name?.charAt(0).toUpperCase() || '?'}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      {/* Task Title & Reward */}
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h4 className="text-white font-medium text-sm line-clamp-1">
                          {task.title}
                        </h4>
                        <Badge variant="outline" className="shrink-0 text-[#22C55E] border-[#22C55E]/40 text-xs bg-[#22C55E]/10">
                          <Zap className="h-3 w-3 mr-1" />
                          +{task.xpReward} XP
                        </Badge>
                      </div>

                      {/* Submitter & Time */}
                      <p className="text-[#90A1B9] text-xs mt-0.5">
                        <span className="text-[#7C86FF]">{task.assignedTo?.name || 'Unknown'}</span>
                        {' • Submitted '}{getRelativeTime(task.updatedAt)}
                      </p>

                      {/* Action Mode: Reject/Revise Input */}
                      {(rejectingId === task.id || revisingId === task.id) ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={feedbackReason}
                            onChange={(e) => setFeedbackReason(e.target.value)}
                            placeholder={rejectingId === task.id ? 'Reason for rejection...' : 'Feedback for revision...'}
                            className="w-full px-3 py-2 rounded-lg bg-[#0B1120] border border-[#314158]/60 text-white text-sm placeholder:text-[#64748B] focus:outline-none focus:border-[#6366F1]/50 focus:ring-1 focus:ring-[#6366F1]/30"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => rejectingId === task.id ? handleReject(task.id) : handleRevise(task.id)}
                              disabled={!feedbackReason.trim() || processingIds.has(task.id)}
                              className={cn(
                                'text-white',
                                rejectingId === task.id
                                  ? 'bg-red-500 hover:bg-red-600'
                                  : 'bg-[#F59E0B] hover:bg-[#D97706] text-[#0B1120]'
                              )}
                            >
                              {processingIds.has(task.id) ? (
                                <Clock className="h-4 w-4 mr-1 animate-spin" />
                              ) : rejectingId === task.id ? (
                                <XCircle className="h-4 w-4 mr-1" />
                              ) : (
                                <RotateCcw className="h-4 w-4 mr-1" />
                              )}
                              {rejectingId === task.id ? 'Confirm Reject' : 'Request Revision'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRejectingId(null);
                                setRevisingId(null);
                                setFeedbackReason('');
                                setActionError(null);
                              }}
                              className="border-[#314158] text-white hover:bg-[#1E293B] hover:border-[#475569]"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        /* Action Buttons */
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(task.id)}
                            disabled={processingIds.has(task.id)}
                            className="bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#22C55E] hover:bg-[#22C55E]/25 hover:border-[#22C55E]/60 transition-all duration-200"
                          >
                            {processingIds.has(task.id) ? (
                              <Clock className="h-4 w-4 mr-1 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                            )}
                            Approve
                          </Button>
                          {onRevise && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setRevisingId(task.id)}
                              disabled={processingIds.has(task.id)}
                              className="border-[#F59E0B]/40 text-[#F59E0B] hover:bg-[#F59E0B]/10 hover:border-[#F59E0B]/60"
                            >
                              <RotateCcw className="h-4 w-4 mr-1" />
                              Revise
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRejectingId(task.id)}
                            disabled={processingIds.has(task.id)}
                            className="border-red-500/40 text-red-400 hover:bg-red-500/15 hover:text-red-300 hover:border-red-500/60"
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
