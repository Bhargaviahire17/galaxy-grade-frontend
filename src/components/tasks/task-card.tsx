'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  Zap,
  Calendar,
  User,
} from 'lucide-react';
import type { Task } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  showAssignee?: boolean;
  showActions?: boolean;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onSubmit?: (id: string) => void;
  isSubmitting?: boolean;
  className?: string;
}

const statusConfig: Record<string, { label: string; icon: typeof Clock; color: string; bg: string; border: string }> = {
  ASSIGNED: {
    label: 'Pending',
    icon: Clock,
    color: 'text-[#64748B]',
    bg: 'bg-[#64748B]/10',
    border: 'border-[#64748B]/30',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    icon: PlayCircle,
    color: 'text-[#3B82F6]',
    bg: 'bg-[#3B82F6]/10',
    border: 'border-[#3B82F6]/30',
  },
  SUBMITTED: {
    label: 'Submitted',
    icon: CheckCircle2,
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
    border: 'border-[#F59E0B]/30',
  },
  APPROVED: {
    label: 'Approved',
    icon: CheckCircle2,
    color: 'text-[#22C55E]',
    bg: 'bg-[#22C55E]/10',
    border: 'border-[#22C55E]/30',
  },
  REJECTED: {
    label: 'Rejected',
    icon: AlertCircle,
    color: 'text-[#EF4444]',
    bg: 'bg-[#EF4444]/10',
    border: 'border-[#EF4444]/30',
  },
};

export function TaskCard({
  task,
  showAssignee = true,
  showActions = false,
  onApprove,
  onReject,
  onSubmit,
  isSubmitting = false,
  className,
}: TaskCardProps) {
  const status = statusConfig[task.status] ?? statusConfig.ASSIGNED;
  const StatusIcon = status.icon;

  const deadline = task.deadline ? new Date(task.deadline) : null;
  const isOverdue = deadline && deadline < new Date() && !['APPROVED', 'SUBMITTED'].includes(task.status);
  const daysUntilDue = deadline
    ? Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <Card
      className={cn(
        'bg-[#0B1120]/80 border-[#314158]/50 overflow-hidden transition-all hover:border-[#6366F1]/30',
        className
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          {/* Status Icon */}
          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg', status.bg)}>
            <StatusIcon className={cn('h-5 w-5', status.color)} />
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-base font-semibold text-white line-clamp-1">{task.title}</p>
                {task.description && (
                  <p className="text-sm text-[#90A1B9] line-clamp-2 mt-1">{task.description}</p>
                )}
              </div>

              {/* XP Reward */}
              {task.xpReward > 0 && (
                <Badge variant="secondary" className="shrink-0 bg-[#FFD700]/10 text-[#FFD700] border-0">
                  <Zap className="h-3 w-3 mr-1" />
                  +{task.xpReward} XP
                </Badge>
              )}
            </div>

            {/* Meta Row */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#90A1B9]">
              <Badge variant="outline" className={cn('text-xs', status.color, status.border)}>
                {status.label}
              </Badge>

              {deadline && (
                <span className={cn('flex items-center gap-1', isOverdue && 'text-[#EF4444]')}>
                  <Calendar className="h-3 w-3" />
                  {isOverdue
                    ? 'Overdue'
                    : daysUntilDue === 0
                    ? 'Due today'
                    : daysUntilDue === 1
                    ? 'Due tomorrow'
                    : `Due in ${daysUntilDue} days`}
                </span>
              )}

              {showAssignee && task.assignedTo && (
                <span className="flex items-center gap-1">
                  <Avatar className="h-4 w-4">
                    <AvatarFallback className="text-[8px] bg-[#6366F1]/20 text-[#6366F1]">
                      {task.assignedTo.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate max-w-[100px]">{task.assignedTo.name}</span>
                </span>
              )}
            </div>

            {/* Rejection reason */}
            {task.status === 'REJECTED' && task.rejectionReason && (
              <div className="p-2 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/20">
                <p className="text-xs text-[#EF4444]">
                  <AlertCircle className="h-3 w-3 inline mr-1" />
                  {task.rejectionReason}
                </p>
              </div>
            )}

            {/* Approve / Reject actions (for HEAD/LEAD reviewing SUBMITTED tasks) */}
            {showActions && task.status === 'SUBMITTED' && (onApprove || onReject) && (
              <div className="flex items-center gap-2 pt-2 border-t border-[#314158]/50">
                {onApprove && (
                  <Button
                    size="sm"
                    onClick={() => onApprove(task.id)}
                    className="bg-[#22C55E] hover:bg-[#16A34A] text-white"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                )}
                {onReject && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onReject(task.id)}
                    className="border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/10"
                  >
                    <AlertCircle className="h-4 w-4 mr-1" />
                    Reject
                  </Button>
                )}
              </div>
            )}

            {/* Submit action (for EMPLOYEE on IN_PROGRESS tasks) */}
            {showActions && task.status === 'IN_PROGRESS' && onSubmit && (
              <div className="flex items-center gap-2 pt-2 border-t border-[#314158]/50">
                <Button
                  size="sm"
                  onClick={() => onSubmit(task.id)}
                  disabled={isSubmitting}
                  className="bg-[#6366F1] hover:bg-[#5558E3] text-white"
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  {isSubmitting ? 'Submitting...' : 'Submit for Review'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default TaskCard;
