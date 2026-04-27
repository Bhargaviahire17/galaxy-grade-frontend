'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  CheckSquare,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  PlayCircle,
} from 'lucide-react';
import type { Task } from '@/lib/types';

interface TaskSummaryCardProps {
  tasks: Task[];
  isLoading?: boolean;
  className?: string;
}

const statusConfig = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-muted-foreground',
    bg: 'bg-muted',
  },
  in_progress: {
    label: 'In Progress',
    icon: PlayCircle,
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  submitted: {
    label: 'Submitted',
    icon: CheckSquare,
    color: 'text-accent',
    bg: 'bg-accent/10',
  },
  approved: {
    label: 'Approved',
    icon: CheckCircle2,
    color: 'text-green-500',
    bg: 'bg-green-500/10',
  },
  rejected: {
    label: 'Rejected',
    icon: AlertCircle,
    color: 'text-destructive',
    bg: 'bg-destructive/10',
  },
};

const priorityColors = {
  low: 'border-muted-foreground/30 text-muted-foreground',
  medium: 'border-primary/30 text-primary',
  high: 'border-orange-500/30 text-orange-500',
  urgent: 'border-destructive/30 text-destructive',
};

export function TaskSummaryCard({ tasks, isLoading, className }: TaskSummaryCardProps) {
  // Calculate summary stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'approved').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const submittedTasks = tasks.filter((t) => t.status === 'submitted').length;

  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  // Get recent/upcoming tasks (non-approved, sorted by due date)
  const activeTasks = tasks
    .filter((t) => t.status !== 'approved')
    .sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime())
    .slice(0, 3);

  if (isLoading) {
    return (
      <Card className={cn('glass-card', className)}>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-primary" />
            Tasks Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 animate-pulse">
            <div className="h-4 bg-secondary rounded w-1/2" />
            <div className="h-2 bg-secondary rounded" />
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-secondary rounded" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('glass-card', className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-primary" />
            Tasks Overview
          </CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link href="/tasks">
              View All <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Completion Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Completion Rate</span>
            <span className="font-medium text-foreground">{Math.round(completionRate)}%</span>
          </div>
          <Progress value={completionRate} className="h-2 bg-secondary" />
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-4 gap-2">
          <div className="flex flex-col items-center p-2 rounded-lg bg-secondary/50">
            <span className="text-lg font-bold text-foreground">{pendingTasks}</span>
            <span className="text-xs text-muted-foreground">Pending</span>
          </div>
          <div className="flex flex-col items-center p-2 rounded-lg bg-primary/10">
            <span className="text-lg font-bold text-primary">{inProgressTasks}</span>
            <span className="text-xs text-muted-foreground">Active</span>
          </div>
          <div className="flex flex-col items-center p-2 rounded-lg bg-accent/10">
            <span className="text-lg font-bold text-accent">{submittedTasks}</span>
            <span className="text-xs text-muted-foreground">Review</span>
          </div>
          <div className="flex flex-col items-center p-2 rounded-lg bg-green-500/10">
            <span className="text-lg font-bold text-green-500">{completedTasks}</span>
            <span className="text-xs text-muted-foreground">Done</span>
          </div>
        </div>

        {/* Active Tasks List */}
        {activeTasks.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Upcoming Tasks</p>
            <div className="space-y-2">
              {activeTasks.map((task) => {
                const status = statusConfig[task.status];
                const StatusIcon = status.icon;
                const dueDate = new Date(task.due_date);
                const isOverdue = dueDate < new Date() && task.status !== 'approved';

                return (
                  <Link
                    key={task.id}
                    href={`/tasks/${task.id}`}
                    className="block p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {task.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusIcon className={cn('h-3 w-3', status.color)} />
                          <span className={cn('text-xs', status.color)}>
                            {status.label}
                          </span>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span
                            className={cn(
                              'text-xs',
                              isOverdue ? 'text-destructive' : 'text-muted-foreground'
                            )}
                          >
                            {isOverdue ? 'Overdue' : dueDate.toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          variant="outline"
                          className={cn('text-xs', priorityColors[task.priority])}
                        >
                          {task.priority}
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          +{task.xp_reward} XP
                        </Badge>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">All tasks completed!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default TaskSummaryCard;
