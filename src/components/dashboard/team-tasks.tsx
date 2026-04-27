'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, CheckCircle2, PlayCircle, Zap, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import type { Task } from '@/lib/types';

interface TeamTasksProps {
  activeTasks: Task[];
  completedTasks: Task[];
  isLoading: boolean;
}

const statusConfig = {
  in_progress: {
    label: 'In Progress',
    icon: PlayCircle,
    color: 'text-[#6366F1]',
    bg: 'bg-[#6366F1]/10',
    border: 'border-[#6366F1]/30',
  },
  approved: {
    label: 'Completed',
    icon: CheckCircle2,
    color: 'text-green-500',
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
  },
};

export function TeamTasks({ activeTasks, completedTasks, isLoading }: TeamTasksProps) {
  if (isLoading) {
    return (
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader>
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

  const displayTasks = [...activeTasks, ...completedTasks].slice(0, 6);

  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-white font-[family-name:var(--font-orbitron)]">
              Team Tasks
            </CardTitle>
            <p className="text-sm text-[#90A1B9] mt-1">
              {activeTasks.length} active • {completedTasks.length} recently completed
            </p>
          </div>
          <Link href="/tasks">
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
                const status = statusConfig[task.status as keyof typeof statusConfig] || statusConfig.in_progress;
                const StatusIcon = status.icon;
                const dueDate = new Date(task.due_date);
                const isOverdue = dueDate < new Date() && task.status !== 'approved';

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
                                {task.assigned_user?.name || 'Unassigned'} • Due {dueDate.toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className={cn('text-xs', status.color, status.border)}>
                                {status.label}
                              </Badge>
                              <Badge variant="outline" className="text-xs text-[#7C86FF] border-[#7C86FF]/30">
                                <Zap className="h-3 w-3 mr-1" />
                                {task.xp_reward}
                              </Badge>
                            </div>
                          </div>

                          {isOverdue && (
                            <p className="text-xs text-red-400 mt-2">
                              Overdue by {Math.ceil((Date.now() - dueDate.getTime()) / (1000 * 60 * 60 * 24))} days
                            </p>
                          )}
                        </div>

                        <Avatar className="h-6 w-6 border border-[#314158]/50">
                          <AvatarImage src={task.assigned_user?.avatar_url} />
                          <AvatarFallback className="bg-[#6366F1]/20 text-[#7C86FF] text-xs">
                            {task.assigned_user?.name?.charAt(0).toUpperCase() || '?'}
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
