'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, CheckCircle2, PlayCircle, Zap, ChevronRight, ListTodo, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import type { Task, TaskStatus } from '@/lib/types';

interface TeamTasksProps {
  tasks: Task[];
  isLoading: boolean;
  currentLeadId?: string;
}

const statusConfig: Record<string, { label: string; icon: typeof PlayCircle; color: string; bg: string; border: string }> = {
  ASSIGNED: {
    label: 'Assigned',
    icon: ListTodo,
    color: 'text-[#64748B]',
    bg: 'bg-[#64748B]/10',
    border: 'border-[#64748B]/30',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    icon: PlayCircle,
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
    border: 'border-[#F59E0B]/30',
  },
  SUBMITTED: {
    label: 'Submitted',
    icon: CheckCircle2,
    color: 'text-[#6366F1]',
    bg: 'bg-[#6366F1]/10',
    border: 'border-[#6366F1]/30',
  },
  APPROVED: {
    label: 'Completed',
    icon: CheckCircle2,
    color: 'text-[#22C55E]',
    bg: 'bg-[#22C55E]/10',
    border: 'border-[#22C55E]/30',
  },
  OVERDUE: {
    label: 'Overdue',
    icon: AlertCircle,
    color: 'text-red-400',
    bg: 'bg-red-400/10',
    border: 'border-red-400/30',
  },
};

export function TeamTasks({ tasks, isLoading, currentLeadId }: TeamTasksProps) {
  if (isLoading) {
    return (
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader className="pb-4">
          <Skeleton className="h-6 w-32 bg-[#1E293B]" />
          <Skeleton className="h-4 w-48 bg-[#1E293B]" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full bg-[#1E293B]" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Filter tasks by current lead if provided
  const filteredTasks = currentLeadId
    ? tasks.filter(t => t.assignedById === currentLeadId)
    : tasks;

  // Get active and recently completed tasks
  const activeTasks = filteredTasks.filter(t =>
    t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS' || t.status === 'SUBMITTED'
  );
  const completedTasks = filteredTasks.filter(t => t.status === 'APPROVED').slice(0, 3);
  const overdueTasks = filteredTasks.filter(t => {
    if (!t.deadline) return false;
    return new Date(t.deadline) < new Date() && t.status !== 'APPROVED' && t.status !== 'REJECTED';
  });

  const displayTasks = [...activeTasks, ...completedTasks, ...overdueTasks].slice(0, 6);

  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-white font-orbitron">
              Team Tasks
            </CardTitle>
            <p className="text-sm text-[#90A1B9] mt-1">
              {activeTasks.length} active • {completedTasks.length} completed
              {overdueTasks.length > 0 && (
                <span className="text-red-400 ml-2">• {overdueTasks.length} overdue</span>
              )}
            </p>
          </div>
          <Link href="/quest-log">
            <Badge variant="outline" className="cursor-pointer hover:bg-[#6366F1]/10 text-[#90A1B9] border-[#314158]/50">
              View All
              <ChevronRight className="h-3 w-3 ml-1" />
            </Badge>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px]">
          {displayTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#6366F1]/10 flex items-center justify-center mb-4">
                <Clock className="h-8 w-8 text-[#6366F1]" />
              </div>
              <p className="text-white font-medium mb-1">No Active Tasks</p>
              <p className="text-sm text-[#90A1B9]">Assign tasks to your team to get started</p>
            </div>
          ) : (
            <div className="space-y-3 px-6 pb-6">
              {displayTasks.map((task) => {
                const isOverdue = task.deadline && new Date(task.deadline) < new Date() && task.status !== 'APPROVED';
                const statusKey = isOverdue ? 'OVERDUE' : task.status;
                const status = statusConfig[statusKey] || statusConfig.ASSIGNED;
                const StatusIcon = status.icon;
                const dueDate = task.deadline ? new Date(task.deadline) : null;

                return (
                  <Link key={task.id} href={`/tasks/${task.id}`}>
                    <div
                      className={cn(
                        'p-4 rounded-xl border border-[#314158]/30 bg-[#1E293B]/50',
                        'hover:border-[#6366F1]/30 hover:bg-[#1E293B]/80',
                        'transition-all duration-200 cursor-pointer group'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn('p-2 rounded-lg', status.bg)}>
                          <StatusIcon className={cn('h-4 w-4', status.color)} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-white font-medium text-sm line-clamp-1 group-hover:text-[#7C86FF] transition-colors">
                                {task.title}
                              </p>
                              <p className="text-[#90A1B9] text-xs mt-0.5 line-clamp-1">
                                {task.assignedTo?.name || 'Unassigned'}
                                {dueDate ? ` • Due ${dueDate.toLocaleDateString()}` : ' • No deadline'}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className={cn('text-xs', status.color, status.border)}>
                                {status.label}
                              </Badge>
                              <Badge variant="outline" className="text-xs text-[#7C86FF] border-[#7C86FF]/30">
                                <Zap className="h-3 w-3 mr-1" />
                                {task.xpReward}
                              </Badge>
                            </div>
                          </div>

                          {isOverdue && dueDate && (
                            <p className="text-xs text-red-400 mt-2">
                              Overdue by {Math.ceil((Date.now() - dueDate.getTime()) / (1000 * 60 * 60 * 24))} days
                            </p>
                          )}
                        </div>

                        <Avatar className="h-6 w-6 border border-[#314158]/50">
                          <AvatarImage src={task.assignedTo?.avatar_url} />
                          <AvatarFallback className="bg-[#6366F1]/20 text-[#7C86FF] text-xs">
                            {task.assignedTo?.name?.charAt(0).toUpperCase() || '?'}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
