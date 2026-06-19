'use client';

import { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Clock, PlayCircle, CheckCircle2, AlertCircle, Zap, Calendar, Tag, Star } from 'lucide-react';
import type { Task } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  onStart?: (id: string) => void;
  onSubmit?: (id: string, note?: string) => void;
  isLoading?: boolean;
}

const statusConfig = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
    border: 'border-[#F59E0B]/30',
    buttonLabel: 'Start Quest',
    buttonColor: 'bg-[#3B82F6] hover:bg-[#2563EB] text-white',
  },
  in_progress: {
    label: 'In Progress',
    icon: PlayCircle,
    color: 'text-[#3B82F6]',
    bg: 'bg-[#3B82F6]/10',
    border: 'border-[#3B82F6]/30',
    buttonLabel: 'Complete Quest',
    buttonColor: 'bg-[#10B981] hover:bg-[#059669] text-white',
  },
  submitted: {
    label: 'Submitted',
    icon: CheckCircle2,
    color: 'text-[#8B5CF6]',
    bg: 'bg-[#8B5CF6]/10',
    border: 'border-[#8B5CF6]/30',
    buttonLabel: 'Pending Review',
    buttonColor: 'bg-[#1E293B] text-[#90A1B9] cursor-not-allowed',
  },
  approved: {
    label: 'Completed',
    icon: CheckCircle2,
    color: 'text-[#10B981]',
    bg: 'bg-[#10B981]/10',
    border: 'border-[#10B981]/30',
    buttonLabel: 'Completed',
    buttonColor: 'bg-[#10B981]/20 text-[#10B981] cursor-not-allowed',
  },
  rejected: {
    label: 'Rejected',
    icon: AlertCircle,
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    buttonLabel: 'Resubmit',
    buttonColor: 'bg-[#3B82F6] hover:bg-[#2563EB] text-white',
  },
};

const priorityColors: Record<string, string> = {
  low: 'text-[#62748E] bg-[#1E293B]',
  medium: 'text-[#90A1B9] bg-[#1E293B]',
  high: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/30',
  urgent: 'text-red-500 bg-red-500/10 border-red-500/30',
};

const starTypeConfig = {
  gold: { label: 'Gold Star', color: 'text-[#FFD700]', bg: 'bg-[#FFD700]/10' },
  silver: { label: 'Silver Star', color: 'text-[#C0C0C0]', bg: 'bg-[#C0C0C0]/10' },
  platinum: { label: 'Platinum Star', color: 'text-[#E5E4E2]', bg: 'bg-[#E5E4E2]/10' },
};

export function QuestTaskCard({ task, onStart, onSubmit, isLoading }: TaskCardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const status = statusConfig[task.status];
  const StatusIcon = status.icon;

  const dueDate = task.deadline ? new Date(task.deadline) : null;
  const isOverdue = dueDate !== null && dueDate < new Date() && !['approved', 'submitted'].includes(task.status);

  const handleAction = async () => {
    if (task.status === 'pending') {
      setIsSubmitting(true);
      await onStart?.(task.id);
      setIsSubmitting(false);
    } else if (task.status === 'in_progress') {
      setIsSubmitting(true);
      await onSubmit?.(task.id);
      setIsSubmitting(false);
    } else if (task.status === 'rejected') {
      setIsSubmitting(true);
      await onSubmit?.(task.id, task.submission_note);
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={cn(
        'relative rounded-2xl p-5 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border border-[#314158]/50',
        'hover:border-[#6366F1]/30 hover:shadow-[0_0_30px_rgba(99,102,241,0.1)]'
      )}
    >
      <div className="flex flex-col lg:flex-row lg:items-start gap-4">
        {/* Left Content */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Title Row */}
          <div className="flex items-start gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                status.bg
              )}
            >
              <StatusIcon className={cn('h-5 w-5', status.color)} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/tasks/${task.id}`}
                  className="text-lg font-semibold text-white font-orbitron hover:text-[#6366F1] transition-colors line-clamp-1"
                >
                  {task.title}
                </Link>
                {isOverdue && (
                  <Badge className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs">
                    Overdue
                  </Badge>
                )}
              </div>
              <p className="text-sm text-[#90A1B9] font-space-grotesk line-clamp-1 mt-1">
                {task.description}
              </p>
            </div>
          </div>

          {/* Tags Row */}
          <div className="flex items-center gap-2 flex-wrap pl-13">
            {/* Category Tag - placeholder based on task */}
            <Badge
              variant="outline"
              className="bg-[#1E293B] text-[#90A1B9] border-[#314158] text-xs px-2 py-1"
            >
              <Tag className="h-3 w-3 mr-1" />
              {task.xp_reward >= 200 ? 'Upskilling' : 'Client Interviews'}
            </Badge>

            {/* Priority Badge */}
            <Badge
              variant="outline"
              className={cn(
                'text-xs px-2 py-1',
                priorityColors[task.priority] || 'text-[#62748E] bg-[#1E293B]'
              )}
            >
              {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
            </Badge>

            {/* Due Date */}
            <span
              className={cn(
                'flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-[#1E293B]',
                isOverdue ? 'text-red-400' : 'text-[#62748E]'
              )}
            >
              <Calendar className="h-3 w-3" />
              {dueDate
                ? `Due ${dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                : 'No due date'}
            </span>
          </div>

          {/* Reward Row */}
          <div className="flex items-center gap-3 pl-13">
            {/* XP Reward */}
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-[#FFD700]" />
              <span className="text-sm text-[#FFD700] font-semibold">+{task.xp_reward} XP</span>
              <span className="text-xs text-[#62748E]">on completion</span>
            </div>
          </div>

          {/* Rejection Reason */}
          {task.status === 'rejected' && task.rejection_reason && (
            <div className="pl-13 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-sm text-red-400">
                <AlertCircle className="h-4 w-4 inline mr-1" />
                {task.rejection_reason}
              </p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="shrink-0 lg:pt-1">
          <Button
            onClick={handleAction}
            disabled={
              isSubmitting ||
              isLoading ||
              task.status === 'submitted' ||
              task.status === 'approved'
            }
            className={cn(
              'px-6 py-2 rounded-lg font-semibold text-sm transition-all',
              status.buttonColor
            )}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              status.buttonLabel
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
