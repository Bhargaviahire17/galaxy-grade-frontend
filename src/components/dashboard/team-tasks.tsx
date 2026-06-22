'use client';

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { ClipboardList, Loader2, Clock, PlayCircle, CheckCircle2, AlertCircle, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTeamTasks } from '@/hooks/use-tasks';
import type { Task } from '@/lib/types';

const STATUS_CONFIG = {
  SUBMITTED:   { label: 'Pending Review', color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10', border: 'border-[#F59E0B]/30', icon: Clock },
  IN_PROGRESS: { label: 'In Progress',    color: 'text-[#3B82F6]', bg: 'bg-[#3B82F6]/10', border: 'border-[#3B82F6]/30', icon: PlayCircle },
  ASSIGNED:    { label: 'In Progress',    color: 'text-[#3B82F6]', bg: 'bg-[#3B82F6]/10', border: 'border-[#3B82F6]/30', icon: PlayCircle },
  APPROVED:    { label: 'Completed',      color: 'text-[#10B981]', bg: 'bg-[#10B981]/10', border: 'border-[#10B981]/30', icon: CheckCircle2 },
  OVERDUE:     { label: 'Overdue',        color: 'text-red-400',   bg: 'bg-red-400/10',   border: 'border-red-400/30',   icon: AlertCircle },
} as const;

const COUNTERS = [
  { key: 'pendingReview', label: 'Pending Review', color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10', border: 'border-[#F59E0B]/20' },
  { key: 'inProgress',    label: 'In Progress',    color: 'text-[#3B82F6]', bg: 'bg-[#3B82F6]/10', border: 'border-[#3B82F6]/20' },
  { key: 'completed',     label: 'Completed',      color: 'text-[#10B981]', bg: 'bg-[#10B981]/10', border: 'border-[#10B981]/20' },
  { key: 'overdue',       label: 'Overdue',        color: 'text-red-400',   bg: 'bg-red-400/10',   border: 'border-red-400/20'   },
] as const;

function isOverdue(task: Task) {
  return (
    task.deadline &&
    new Date(task.deadline) < new Date() &&
    task.status !== 'APPROVED' &&
    task.status !== 'REJECTED'
  );
}

export function TeamTasksCard() {
  const router = useRouter();
  const { tasks, isLoading } = useTeamTasks();

  if (isLoading) {
    return (
      <Card className="h-96">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-orbitron flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#6366F1]" />
            Team Tasks
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-72">
          <Loader2 className="h-8 w-8 animate-spin text-[#6366F1]" />
        </CardContent>
      </Card>
    );
  }

  const counts = {
    pendingReview: tasks.filter(t => t.status === 'SUBMITTED').length,
    inProgress:    tasks.filter(t => t.status === 'IN_PROGRESS' || t.status === 'ASSIGNED').length,
    completed:     tasks.filter(t => t.status === 'APPROVED').length,
    overdue:       tasks.filter(isOverdue).length,
  };

  const recent = tasks.slice(0, 6);

  return (
    <Card className="h-96">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-orbitron flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[#6366F1]" />
          Team Tasks
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs text-[#6366F1] hover:text-[#7C86FF] font-rajdhani"
          onClick={() => router.push('/teams')}
        >
          VIEW ALL →
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {/* Status Counters */}
        <div className="grid grid-cols-4 gap-2 px-5 pb-3">
          {COUNTERS.map(({ key, label, color, bg, border }) => (
            <div key={key} className={cn('flex flex-col items-center rounded-lg border p-2', bg, border)}>
              <span className={cn('text-lg font-bold font-orbitron', color)}>{counts[key]}</span>
              <span className="text-[10px] text-[#90A1B9] text-center leading-tight mt-0.5">{label}</span>
            </div>
          ))}
        </div>

        {/* Task List */}
        <ScrollArea className="h-52 px-5">
          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-44 gap-2 text-center">
              <Rocket className="h-8 w-8 text-[#62748E]" />
              <p className="text-sm text-[#62748E]">No team tasks available yet 🚀</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {recent.map((task) => {
                const overdueTask = isOverdue(task);
                const statusKey = (overdueTask ? 'OVERDUE' : task.status) as keyof typeof STATUS_CONFIG;
                const cfg = STATUS_CONFIG[statusKey] ?? STATUS_CONFIG.IN_PROGRESS;
                const Icon = cfg.icon;
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[#1E293B]/40 transition-colors"
                  >
                    <Icon className={cn('h-4 w-4 shrink-0', cfg.color)} />
                    <span className="flex-1 text-sm text-white truncate">{task.title}</span>
                    <span className="text-xs text-[#90A1B9] shrink-0 w-24 truncate text-right">
                      {task.assignedTo?.name ?? 'Unassigned'}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn('text-[10px] shrink-0', cfg.color, cfg.border)}
                    >
                      {cfg.label}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
