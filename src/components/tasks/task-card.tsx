'use client';

import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  Zap,
  Calendar,
  Hourglass,
  Lightbulb,
  RefreshCw,
  User,
  Send,
  Eye,
} from 'lucide-react';
import type { Task } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  showAssignee?: boolean;
  showActions?: boolean;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onReassign?: (id: string) => void;
  onSubmit?: (id: string) => void;
  onViewSubmission?: (id: string) => void;
  isSubmitting?: boolean;
  className?: string;
}

const statusConfig: Record<
  string,
  {
    label: string;
    icon: typeof Clock;
    color: string;
    textColor: string;
    glowColor: string;
    badgeGradient: string;
    iconBg: string;
  }
> = {
  ASSIGNED: {
    label: 'Assigned',
    icon: Clock,
    color: '#64748B',
    textColor: 'text-slate-400',
    glowColor: 'shadow-slate-500/20',
    badgeGradient: 'from-slate-500/20 to-slate-600/20 border-slate-500/30 text-slate-300',
    iconBg: 'bg-slate-500/15 border border-slate-500/20',
  },
  PENDING_APPROVAL: {
    label: 'Pending Approval',
    icon: Hourglass,
    color: '#EAB308',
    textColor: 'text-yellow-400',
    glowColor: 'shadow-yellow-500/20',
    badgeGradient: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30 text-yellow-300',
    iconBg: 'bg-yellow-500/15 border border-yellow-500/20',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    icon: PlayCircle,
    color: '#3B82F6',
    textColor: 'text-blue-400',
    glowColor: 'shadow-blue-500/20',
    badgeGradient: 'from-blue-500/20 to-blue-600/20 border-blue-500/30 text-blue-300',
    iconBg: 'bg-blue-500/15 border border-blue-500/20',
  },
  SUBMITTED: {
    label: 'Submitted',
    icon: Send,
    color: '#F59E0B',
    textColor: 'text-amber-400',
    glowColor: 'shadow-amber-500/20',
    badgeGradient: 'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-300',
    iconBg: 'bg-amber-500/15 border border-amber-500/20',
  },
  APPROVED: {
    label: 'Approved',
    icon: CheckCircle2,
    color: '#22C55E',
    textColor: 'text-emerald-400',
    glowColor: 'shadow-emerald-500/20',
    badgeGradient: 'from-emerald-500/20 to-green-500/20 border-emerald-500/30 text-emerald-300',
    iconBg: 'bg-emerald-500/15 border border-emerald-500/20',
  },
  REJECTED: {
    label: 'Rejected',
    icon: AlertCircle,
    color: '#EF4444',
    textColor: 'text-red-400',
    glowColor: 'shadow-red-500/20',
    badgeGradient: 'from-red-500/20 to-red-600/20 border-red-500/30 text-red-300',
    iconBg: 'bg-red-500/15 border border-red-500/20',
  },
  REASSIGNED: {
    label: 'Needs Revision',
    icon: RefreshCw,
    color: '#F97316',
    textColor: 'text-orange-400',
    glowColor: 'shadow-orange-500/20',
    badgeGradient: 'from-orange-500/20 to-orange-600/20 border-orange-500/30 text-orange-300',
    iconBg: 'bg-orange-500/15 border border-orange-500/20',
  },
};

const starBadge: Record<string, { label: string; color: string; bg: string }> = {
  GOLD: { label: '★ Gold', color: 'text-[#FFD700]', bg: 'bg-[#FFD700]/10 border-[#FFD700]/20' },
  SILVER: { label: '★ Silver', color: 'text-[#C0C0C0]', bg: 'bg-[#C0C0C0]/10 border-[#C0C0C0]/20' },
  PLATINUM: { label: '★ Platinum', color: 'text-[#E5E4E2]', bg: 'bg-[#E5E4E2]/10 border-[#E5E4E2]/20' },
};

export function TaskCard({
  task,
  showAssignee = true,
  showActions = false,
  onApprove,
  onReject,
  onReassign,
  onSubmit,
  onViewSubmission,
  isSubmitting = false,
  className,
}: TaskCardProps) {
  const status = statusConfig[task.status] ?? statusConfig.ASSIGNED;
  const StatusIcon = status.icon;

  const parseValidDate = (value: string | null | undefined): Date | null => {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  };

  const deadline = parseValidDate(task.deadline);
  const isOverdue =
    deadline &&
    deadline < new Date() &&
    !['APPROVED', 'SUBMITTED', 'PENDING_APPROVAL'].includes(task.status);
  const daysUntilDue = deadline
    ? Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  // Duration calculation
  const getDurationDisplay = () => {
    if (!task.startedAt || !task.submittedAt) return null;
    
    const started = new Date(task.startedAt);
    const submitted = new Date(task.submittedAt);
    const diff = submitted.getTime() - started.getTime();
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) {
      return `${days}d ${hours}h`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  // Enhanced due date status
  const getDueDateStatus = () => {
    if (!deadline) return { status: 'normal', text: 'No due date', color: 'text-slate-400' };
    
    const extendedDueDate = parseValidDate(task.extendedDueDate);
    const effectiveDueDate = extendedDueDate ?? deadline;
    
    if (task.submittedAt) {
      const submittedAt = parseValidDate(task.submittedAt);
      if (submittedAt && submittedAt > effectiveDueDate) {
        const daysLate = Math.floor((submittedAt.getTime() - effectiveDueDate.getTime()) / (1000 * 60 * 60 * 24));
        return {
          status: 'overdue',
          text: `Submitted ${daysLate} days late`,
          color: 'text-red-400 border-red-500/20 bg-red-500/10'
        };
      }
      return { status: 'normal', text: 'Completed', color: 'text-emerald-400' };
    }
    
    if (effectiveDueDate < new Date()) {
      const daysOverdue = Math.floor((new Date().getTime() - effectiveDueDate.getTime()) / (1000 * 60 * 60 * 24));
      return {
        status: 'overdue',
        text: `${daysOverdue} days overdue`,
        color: 'text-red-400 border-red-500/20 bg-red-500/10'
      };
    }
    
    const daysUntilDue = Math.ceil((effectiveDueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilDue <= 0) {
      return { status: 'due-tomorrow', text: 'Due today', color: 'text-orange-400 border-orange-500/20 bg-orange-500/10' };
    } else if (daysUntilDue <= 2) {
      return { status: 'due-soon', text: `Due in ${daysUntilDue} days`, color: 'text-yellow-400 border-yellow-500/20 bg-yellow-500/10' };
    }
    
    return { status: 'normal', text: `Due in ${daysUntilDue} days`, color: 'text-slate-400' };
  };

  const xp = task.xpValue || task.xpReward || 0;
  const rewardStar = task.rewardStars ? starBadge[task.rewardStars] : null;

  const hasActions =
    showActions &&
    (task.status === 'SUBMITTED' ||
      task.status === 'PENDING_APPROVAL' ||
      task.status === 'ASSIGNED' ||
      task.status === 'IN_PROGRESS' ||
      task.status === 'REASSIGNED');

  return (
    <div
      className={cn(
        'rounded-3xl border border-white/10 bg-[#0B1220]/90 backdrop-blur-xl',
        'shadow-[0_0_0_1px_rgba(255,255,255,0.03)]',
        'p-4 transition-all duration-300',
        'hover:border-purple-500/30 hover:bg-[#121C33]',
        className
      )}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Left */}
        <div className="flex gap-3 flex-1 min-w-0">
          <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0', status.iconBg)}>
            <StatusIcon className={cn('h-5 w-5', status.textColor)} />
          </div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-base font-semibold text-white line-clamp-1">{task.title}</p>
              {task.isSelfInitiated && (
                <span className="inline-flex items-center gap-1 h-5 px-2 rounded-md bg-[#8B5CF6]/15 border border-[#8B5CF6]/25 text-[#A78BFA] text-[10px] font-medium shrink-0">
                  <Lightbulb className="h-2.5 w-2.5" />Suggested
                </span>
              )}
            </div>
            {task.description && (
              <p className="text-xs text-slate-400 line-clamp-2">{task.description}</p>
            )}
            {/* Meta pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {xp > 0 && (
                <span className="h-7 px-2.5 rounded-lg bg-[#FFD700]/10 border border-[#FFD700]/15 text-[11px] text-[#FFD700] font-semibold flex items-center gap-1">
                  <Zap className="h-3 w-3" />+{xp} XP
                </span>
              )}
              {rewardStar && (
                <span className={cn('h-7 px-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1', rewardStar.bg, rewardStar.color)}>
                  {rewardStar.label}
                </span>
              )}
              {(() => {
                const dueStatus = getDueDateStatus();
                return (
                  <span className={cn('h-7 px-2.5 rounded-lg bg-white/[0.04] border border-white/5 text-[11px] flex items-center gap-1', dueStatus.color)}>
                    <Calendar className="h-3 w-3" />
                    {dueStatus.text}
                  </span>
                );
              })()}
              {task.extendedDueDate && (
                <span className="h-7 px-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-600 text-[11px] font-semibold flex items-center gap-1">
                  Extended
                </span>
              )}
              {getDurationDisplay() && (
                <span className="h-7 px-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-600 text-[11px] font-semibold flex items-center gap-1">
                  Duration: {getDurationDisplay()}
                </span>
              )}
              {showAssignee && task.assignedTo && (
                <span className="h-7 px-2.5 rounded-lg bg-white/[0.04] border border-white/5 text-[11px] text-slate-400 flex items-center gap-1">
                  <Avatar className="h-3.5 w-3.5">
                    <AvatarFallback className="text-[7px] bg-[#6366F1]/20 text-[#6366F1]">{task.assignedTo.name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  {task.assignedTo.name}
                </span>
              )}
              {task.assignedBy && (
                <span className="h-7 px-2.5 rounded-lg bg-white/[0.04] border border-white/5 text-[11px] text-slate-400 flex items-center gap-1">
                  <User className="h-3 w-3 text-slate-500" />by {task.assignedBy.name}
                </span>
              )}
            </div>
            {/* Inline notes */}
            {task.status === 'REJECTED' && (task.rejectionReason || task.submissionNote) && (
              <p className="text-[11px] text-red-400 flex items-start gap-1.5 pt-0.5">
                <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />{task.rejectionReason || task.submissionNote}
              </p>
            )}
            {task.status === 'REASSIGNED' && task.feedbackNote && (
              <p className="text-[11px] text-orange-400 flex items-start gap-1.5 pt-0.5">
                <RefreshCw className="h-3 w-3 mt-0.5 shrink-0" />Feedback: {task.feedbackNote}
              </p>
            )}
          </div>
        </div>

        {/* Right: status + actions */}
        <div className="shrink-0 flex flex-col items-end gap-2">
          <div className={cn('h-7 px-3 rounded-xl font-medium text-[11px] flex items-center gap-1.5 bg-linear-to-r border', status.badgeGradient)}>
            <StatusIcon className="h-3 w-3" />{status.label}
          </div>
          {hasActions && (
            <div className="flex flex-col gap-2">
              {/* View Submission Button */}
              {onViewSubmission && (task.status === 'SUBMITTED' || task.status === 'PENDING_APPROVAL') && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => onViewSubmission(task.id)} 
                  className="h-9 px-4 rounded-xl border border-purple-500/40 text-purple-400 hover:bg-purple-500/10 bg-transparent text-xs w-full"
                >
                  <Eye className="h-3.5 w-3.5 mr-1" />View Submission
                </Button>
              )}
              {/* Employee Action Buttons */}
              <div className="flex items-center gap-1.5">
                {task.status === 'ASSIGNED' && onSubmit && (
                  <Button size="sm" onClick={() => onSubmit(task.id)} disabled={isSubmitting} className="h-9 px-4 rounded-xl bg-linear-to-r from-purple-500 to-violet-500 hover:from-purple-400 hover:to-violet-400 text-white text-xs border-0">
                    <PlayCircle className="h-3.5 w-3.5 mr-1" />{isSubmitting ? 'Starting...' : 'Start'}
                  </Button>
                )}
                {task.status === 'IN_PROGRESS' && onSubmit && (
                  <Button size="sm" onClick={() => onSubmit(task.id)} disabled={isSubmitting} className="h-9 px-4 rounded-xl bg-linear-to-r from-purple-500 to-violet-500 hover:from-purple-400 hover:to-violet-400 text-white text-xs border-0">
                    <Send className="h-3.5 w-3.5 mr-1" />{isSubmitting ? 'Submitting...' : 'Submit'}
                  </Button>
                )}
                {task.status === 'REASSIGNED' && onSubmit && (
                  <Button size="sm" onClick={() => onSubmit(task.id)} disabled={isSubmitting} className="h-9 px-4 rounded-xl bg-linear-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white text-xs border-0">
                    <RefreshCw className="h-3.5 w-3.5 mr-1" />{isSubmitting ? 'Resubmitting...' : 'Resubmit'}
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskCard;
