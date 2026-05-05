'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckCircle2, XCircle, AlertCircle, Clock, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Task } from '@/lib/types';

interface PendingApprovalsProps {
  pendingTasks: Task[];
  isLoading: boolean;
  onApprove: (id: string) => Promise<{ success: boolean; error?: string }>;
  onReject: (id: string, reason: string) => Promise<{ success: boolean; error?: string }>;
}

export function PendingApprovals({
  pendingTasks,
  isLoading,
  onApprove,
  onReject,
}: PendingApprovalsProps) {
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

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
    if (!rejectReason.trim()) return;
    setProcessingIds(prev => new Set(prev).add(taskId));
    try {
      await onReject(taskId, rejectReason);
      setRejectingId(null);
      setRejectReason('');
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
    }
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
          <div>
            <CardTitle className="text-lg font-semibold text-white font-[family-name:var(--font-orbitron)]">
              Pending Approvals
            </CardTitle>
            <p className="text-sm text-[#90A1B9] mt-1">
              {pendingTasks.length} task{pendingTasks.length !== 1 ? 's' : ''} waiting for review
            </p>
          </div>
          {pendingTasks.length > 0 && (
            <Badge variant="secondary" className="bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30">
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
              <div className="w-16 h-16 rounded-full bg-[#6366F1]/10 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-8 w-8 text-[#6366F1]" />
              </div>
              <p className="text-white font-medium mb-1">All Caught Up!</p>
              <p className="text-sm text-[#90A1B9]">No tasks pending approval</p>
            </div>
          ) : (
            <div className="space-y-3 px-6 pb-6">
              {pendingTasks.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    'p-4 rounded-xl border border-[#314158]/30 bg-[#1E293B]/50',
                    'hover:border-[#6366F1]/30 transition-all duration-200'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="h-10 w-10 border-2 border-[#6366F1]/30">
                      <AvatarImage src={task.assigned_user?.avatar_url} />
                      <AvatarFallback className="bg-[#6366F1]/20 text-[#7C86FF] text-sm">
                        {task.assigned_user?.name?.charAt(0).toUpperCase() || '?'}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-white font-medium text-sm line-clamp-1">
                            {task.title}
                          </p>
                          <p className="text-[#90A1B9] text-xs mt-0.5">
                            {task.assigned_user?.name || 'Unknown'} • Submitted {new Date(task.updated_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant="outline" className="shrink-0 text-[#7C86FF] border-[#7C86FF]/30 text-xs">
                          <Zap className="h-3 w-3 mr-1" />
                          +{task.xp_reward} XP
                        </Badge>
                      </div>

                      {rejectingId === task.id ? (
                        <div className="mt-3 space-y-2">
                          <input
                            type="text"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Reason for rejection..."
                            className="w-full px-3 py-2 rounded-lg bg-[#0F172A] border border-[#314158]/50 text-white text-sm placeholder:text-[#90A1B9] focus:outline-none focus:border-[#6366F1]/50"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleReject(task.id)}
                              disabled={!rejectReason.trim() || processingIds.has(task.id)}
                              className="bg-red-500 hover:bg-red-600 text-white"
                            >
                              {processingIds.has(task.id) ? 'Rejecting...' : 'Confirm Reject'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRejectingId(null);
                                setRejectReason('');
                              }}
                              className="border-[#314158] text-white hover:bg-[#1E293B]"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2 mt-3">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(task.id)}
                            disabled={processingIds.has(task.id)}
                            className="bg-[#22C55E]/10 border border-[#22C55E]/30 text-[#22C55E] hover:bg-[#22C55E]/20 transition-all duration-200"
                          >
                            {processingIds.has(task.id) ? (
                              <Clock className="h-4 w-4 mr-1 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                            )}
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRejectingId(task.id)}
                            disabled={processingIds.has(task.id)}
                            className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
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
