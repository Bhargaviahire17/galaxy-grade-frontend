'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { UserCircle, AlertCircle, ListTodo } from 'lucide-react';
import { useLeadProfile } from '@/hooks/useLeadProfile';
import { TASK_STATUS_DISPLAY } from '@/lib/types';
import { StarCapacityCard } from '@/components/dashboard/star-capacity-card';

function initials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function LeadSection() {
  const { data, loading, error, refresh } = useLeadProfile();

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 bg-[#1E293B]/60 rounded-2xl" />
        <Skeleton className="h-40 bg-[#1E293B]/60 rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card className="glass-card rounded-2xl border-red-500/30">
        <CardContent className="p-6 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-400 shrink-0" />
          <div className="flex-1">
            <p className="text-white font-medium">Failed to load lead profile</p>
            <p className="text-sm text-[#90A1B9]">{error}</p>
          </div>
          <button onClick={refresh} className="text-sm text-[#6366F1] hover:text-white transition-colors">
            Retry
          </button>
        </CardContent>
      </Card>
    );
  }

  const { manager, tasks } = data;
  const recentTasks = tasks.slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Star Management */}
      <StarCapacityCard variant="full" />

      {/* Manager */}
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
            <UserCircle className="h-4 w-4 text-[#C27AFF]" />
            Reports To
          </CardTitle>
        </CardHeader>
        <CardContent>
          {manager ? (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
              <Avatar className="w-10 h-10 border border-[#C27AFF]/30">
                <AvatarFallback className="bg-[#C27AFF]/20 text-white text-sm">
                  {initials(manager.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{manager.name}</p>
                <p className="text-xs text-[#62748E] truncate">{manager.email}</p>
              </div>
              <Badge variant="outline" className="bg-[#C27AFF]/10 text-[#C27AFF] border-[#C27AFF]/30 text-xs">
                {manager.role}
              </Badge>
            </div>
          ) : (
            <p className="text-sm text-[#62748E] py-2">No manager assigned</p>
          )}
        </CardContent>
      </Card>

      {/* Recent Tasks */}
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
            <ListTodo className="h-4 w-4 text-[#10B981]" />
            Recent Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentTasks.length === 0 ? (
            <p className="text-sm text-[#62748E] py-2">No tasks found</p>
          ) : (
            <div className="space-y-2">
              {recentTasks.map(task => {
                const statusDisplay = TASK_STATUS_DISPLAY[task.status];
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{task.title}</p>
                      {task.assignedTo?.name && (
                        <p className="text-xs text-[#62748E]">→ {task.assignedTo.name}</p>
                      )}
                    </div>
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
