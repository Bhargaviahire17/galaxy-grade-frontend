'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Calendar, 
  AlertCircle, 
  Flame, 
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Circle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Task, TaskStatus } from '@/lib/types';
import Link from 'next/link';

interface TodayFocusProps {
  dueToday: Task[];
  overdue: Task[];
  highPriority: Task[];
  isLoading?: boolean;
}

const statusConfig: Record<TaskStatus, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  ASSIGNED: {
    label: 'Assigned',
    color: 'text-[#64748B]',
    bg: 'bg-[#64748B]/10',
    icon: Circle,
  },
  IN_PROGRESS: {
    label: 'In Progress',
    color: 'text-[#6366F1]',
    bg: 'bg-[#6366F1]/10',
    icon: Clock,
  },
  SUBMITTED: {
    label: 'Submitted',
    color: 'text-[#22C55E]',
    bg: 'bg-[#22C55E]/10',
    icon: CheckCircle2,
  },
  APPROVED: {
    label: 'Approved',
    color: 'text-[#10B981]',
    bg: 'bg-[#10B981]/10',
    icon: CheckCircle2,
  },
  REJECTED: {
    label: 'Rejected',
    color: 'text-[#EF4444]',
    bg: 'bg-[#EF4444]/10',
    icon: AlertTriangle,
  },
  REASSIGNED: {
    label: 'Needs Revision',
    color: 'text-[#F97316]',
    bg: 'bg-[#F97316]/10',
    icon: AlertTriangle,
  },
  PENDING_APPROVAL: {
    label: 'Pending Approval',
    color: 'text-[#EAB308]',
    bg: 'bg-[#EAB308]/10',
    icon: Clock,
  },
};



function TaskItem({ task, type }: { task: Task; type: 'due' | 'overdue' | 'priority' }) {
  const status = statusConfig[task.status] ?? {
    label: task.status,
    color: 'text-slate-300',
    bg: 'bg-slate-500/10',
    icon: Circle,
  };
  const StatusIcon = status.icon;

  const typeConfig = {
    due: { icon: Calendar, color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10' },
    overdue: { icon: AlertCircle, color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/10' },
    priority: { icon: Flame, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' },
  };

  const config = typeConfig[type];
  const TypeIcon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="group flex items-start gap-3 p-3 rounded-xl bg-[#1E293B]/30 border border-white/5 hover:border-white/20 hover:bg-[#1E293B]/50 transition-all"
    >
      <div className={cn('p-2 rounded-lg shrink-0', config.bg)}>
        <TypeIcon className={cn('h-4 w-4', config.color)} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-medium text-white truncate">
            {task.title}
          </h4>
          <Badge 
            variant="outline" 
            className={cn('text-[10px] px-1.5 py-0 shrink-0', status.color, status.bg)}
          >
            {status.label}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2 mt-1">
          <div className={cn('flex items-center gap-1 text-xs', status.color)}>
            <StatusIcon className="h-3 w-3" />
            {status.label}
          </div>
          <span className="text-[#62748E]">•</span>
          <span className="text-xs text-[#62748E]">
            {type === 'overdue' 
              ? `Due ${task.deadline ? new Date(task.deadline).toLocaleDateString() : 'No deadline'}`
              : `Due at ${task.deadline ? new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'No deadline'}`
            }
          </span>
        </div>
      </div>

      <Link href={`/tasks/${task.id}`}>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ArrowRight className="h-4 w-4 text-[#90A1B9]" />
        </Button>
      </Link>
    </motion.div>
  );
}

export function TodayFocus({ dueToday, overdue, highPriority, isLoading = false }: TodayFocusProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg h-full">
        <CardHeader>
          <div className="h-6 w-32 bg-[#1E293B] rounded animate-pulse" />
          <div className="h-4 w-48 bg-[#1E293B] rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 w-full bg-[#1E293B] rounded-xl animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }


  const totalFocusItems = dueToday.length + overdue.length + highPriority.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="h-full"
    >
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg h-full flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
              <Flame className="h-5 w-5 text-[#F59E0B]" />
              Today's Focus
            </CardTitle>
            {totalFocusItems > 0 && (
              <Badge className="bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30">
                {totalFocusItems} items
              </Badge>
            )}
          </div>
          <p className="text-sm text-[#90A1B9]">
            Tasks requiring your immediate attention
          </p>
        </CardHeader>

        <CardContent className="flex-1 min-h-0">
          <ScrollArea className="h-87.5 pr-4">
            <div className="space-y-6">
              {/* Overdue Tasks - Highest Priority */}
              {overdue.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#EF4444] uppercase tracking-wider flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    Overdue ({overdue.length})
                  </h3>
                  <div className="space-y-2">
                    {overdue.slice(0, 3).map((task) => (
                      <TaskItem key={task.id} task={task} type="overdue" />
                    ))}
                  </div>
                </div>
              )}

              {/* Due Today */}
              {dueToday.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#6366F1] uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Due Today ({dueToday.length})
                  </h3>
                  <div className="space-y-2">
                    {dueToday.slice(0, 5).map((task) => (
                      <TaskItem key={task.id} task={task} type="due" />
                    ))}
                  </div>
                </div>
              )}

              {/* Priority Tasks (IN_PROGRESS, SUBMITTED, REASSIGNED, ASSIGNED) */}
              {highPriority.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#F59E0B] uppercase tracking-wider flex items-center gap-1">
                    <Flame className="h-3 w-3" />
                    Active Tasks ({highPriority.length})
                  </h3>
                  <div className="space-y-2">
                    {highPriority.map((task) => (
                      <TaskItem key={task.id} task={task} type="priority" />
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {totalFocusItems === 0 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-12 text-center"
                >
                  <div className="p-4 rounded-full bg-[#6366F1]/10 mb-4">
                    <CheckCircle2 className="h-8 w-8 text-[#6366F1]" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1">
                    All caught up
                  </h3>
                  <p className="text-sm text-[#90A1B9] max-w-xs">
                    No urgent tasks right now. Check the Quest Log for your full workload.
                  </p>
                  <Link href="/quest-log">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-4 border-[#314158]/50 text-[#90A1B9] hover:text-white"
                    >
                      View Quest Log
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </motion.div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default TodayFocus;
