'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { CheckCircle2, Clock, ListTodo, ActivitySquare, Calendar, LogIn, AlertCircle } from 'lucide-react';
import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';
import type { UnifiedProfileResponse } from '@/services/profile.service';
import { TASK_STATUS_DISPLAY } from '@/lib/types';

interface HeadSectionProps {
  profile: UnifiedProfileResponse['profile'] | null;
  stats: UnifiedProfileResponse['stats'] | null;
  isLoading: boolean;
}

function formatRelative(date: string | null | undefined): string {
  if (!date) return 'Never';
  try {
    const parsed = parseISO(date);
    return isValid(parsed) ? formatDistanceToNow(parsed, { addSuffix: true }) : 'Never';
  } catch {
    return 'Never';
  }
}

function formatFull(date: string | null | undefined): string {
  if (!date) return 'N/A';
  try {
    const parsed = parseISO(date);
    return isValid(parsed) ? format(parsed, 'MMM d, yyyy') : 'N/A';
  } catch {
    return 'N/A';
  }
}

export function HeadSection({ profile, stats, isLoading }: HeadSectionProps) {
  const tasks = stats?.tasks;
  const recentTasks = stats?.taskDetails?.recentTasks ?? [];

  return (
    <div className="space-y-4">
      {/* Account Metadata */}
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#6366F1]" />
            Account Details
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
            <div className="h-8 w-8 rounded-lg bg-[#6366F1]/10 flex items-center justify-center shrink-0">
              <Calendar className="h-4 w-4 text-[#6366F1]" />
            </div>
            <div>
              <p className="text-xs text-[#62748E]">Member Since</p>
              {isLoading ? (
                <Skeleton className="h-4 w-28 bg-[#1E293B] mt-1" />
              ) : (
                <p className="text-sm font-medium text-white">{formatFull(profile?.createdAt)}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
            <div className="h-8 w-8 rounded-lg bg-[#10B981]/10 flex items-center justify-center shrink-0">
              <LogIn className="h-4 w-4 text-[#10B981]" />
            </div>
            <div>
              <p className="text-xs text-[#62748E]">Organization Unit</p>
              {isLoading ? (
                <Skeleton className="h-4 w-28 bg-[#1E293B] mt-1" />
              ) : (
                <p className="text-sm font-medium text-white">
                  {profile?.orgUnit?.name ?? 'Not assigned'}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Task Summary — unique to profile, HEAD dashboard shows team-wide data */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Tasks', value: tasks?.total ?? 0, icon: ListTodo, color: 'bg-[#6366F1]/10 text-[#6366F1]' },
          { label: 'Completed', value: tasks?.completed ?? 0, icon: CheckCircle2, color: 'bg-[#10B981]/10 text-[#10B981]' },
          { label: 'Pending', value: tasks?.pending ?? 0, icon: Clock, color: 'bg-[#F59E0B]/10 text-[#F59E0B]' },
          { label: 'In Progress', value: tasks?.inProgress ?? 0, icon: ActivitySquare, color: 'bg-[#3B82F6]/10 text-[#3B82F6]' },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="glass-card rounded-2xl border-[#314158]/30">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center shrink-0', color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  {isLoading ? (
                    <Skeleton className="h-6 w-10 bg-[#1E293B]" />
                  ) : (
                    <p className="text-xl font-bold text-white font-orbitron">{value}</p>
                  )}
                  <p className="text-xs text-[#62748E] font-space-grotesk">{label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Tasks */}
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
            <ListTodo className="h-4 w-4 text-[#10B981]" />
            Recent Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full bg-[#1E293B]" />)}
            </div>
          ) : recentTasks.length === 0 ? (
            <div className="text-center py-6">
              <AlertCircle className="h-8 w-8 text-[#62748E] mx-auto mb-2" />
              <p className="text-sm text-[#90A1B9]">No tasks found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTasks.map((task) => {
                const statusDisplay = TASK_STATUS_DISPLAY[task.status as keyof typeof TASK_STATUS_DISPLAY];
                return (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30"
                  >
                    <p className="text-sm font-medium text-white truncate flex-1 mr-3">{task.title}</p>
                    <Badge
                      variant="outline"
                      className="text-xs shrink-0"
                      style={{
                        color: statusDisplay?.color,
                        borderColor: `${statusDisplay?.color}40`,
                        backgroundColor: `${statusDisplay?.color}15`,
                      }}
                    >
                      {statusDisplay?.label ?? task.status}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
