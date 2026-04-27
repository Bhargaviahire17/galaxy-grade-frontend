'use client';

import { cn } from '@/lib/utils';
import { ActivitySquare, Star, Zap, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import type { ActivityItem } from '@/services/profile.service';

interface ActivityTimelineProps {
  activities: ActivityItem[];
  isLoading?: boolean;
  className?: string;
}

const activityIcons: Record<string, typeof ActivitySquare> = {
  task_completed: CheckCircle2,
  star_received: Star,
  level_up: Zap,
  task_assigned: Clock,
  task_submitted: ActivitySquare,
};

const activityColors: Record<string, string> = {
  task_completed: 'text-[#10B981] bg-[#10B981]/10',
  star_received: 'text-[#FFD700] bg-[#FFD700]/10',
  level_up: 'text-[#6366F1] bg-[#6366F1]/10',
  task_assigned: 'text-[#90A1B9] bg-[#90A1B9]/10',
  task_submitted: 'text-[#3B82F6] bg-[#3B82F6]/10',
};

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function ActivityTimeline({ activities, isLoading, className }: ActivityTimelineProps) {
  return (
    <div
      className={cn(
        'relative rounded-2xl p-6 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border border-[#314158]/50',
        'hover:border-[#6366F1]/30',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <ActivitySquare className="h-5 w-5 text-[#6366F1]" />
        <h3 className="text-lg font-bold text-white font-orbitron">Activity Timeline</h3>
      </div>

      {/* Activity List */}
      <div className="space-y-4">
        {isLoading ? (
          // Loading skeletons
          <>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-start gap-4 p-3 rounded-xl bg-[#1E293B]/30">
                <Skeleton className="h-10 w-10 rounded-full bg-[#1E293B]" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48 bg-[#1E293B]" />
                  <Skeleton className="h-3 w-32 bg-[#1E293B]" />
                </div>
              </div>
            ))}
          </>
        ) : activities.length === 0 ? (
          // Empty state
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-[#62748E] mx-auto mb-3" />
            <p className="text-[#90A1B9] font-space-grotesk">No recent activity</p>
            <p className="text-[#62748E] text-sm mt-1">Your activities will appear here</p>
          </div>
        ) : (
          // Activity list
          activities.map((activity, index) => {
            const Icon = activityIcons[activity.type] || ActivitySquare;
            const colorClass = activityColors[activity.type] || activityColors.other;

            return (
              <div
                key={activity.id}
                className={cn(
                  'flex items-start gap-4 p-3 rounded-xl transition-all duration-300',
                  'bg-[#0B1120]/60 border border-[#314158]/30',
                  'hover:border-[#6366F1]/30 hover:bg-[#0B1120]/80'
                )}
              >
                {/* Icon */}
                <div
                  className={cn(
                    'h-10 w-10 rounded-full flex items-center justify-center shrink-0',
                    colorClass
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-semibold text-white font-space-grotesk">
                      {activity.title}
                    </h4>
                    <span className="text-xs text-[#62748E] shrink-0">
                      {formatTimeAgo(activity.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-[#90A1B9] font-space-grotesk mt-0.5">
                    {activity.description}
                  </p>
                  {activity.xp_change && activity.xp_change > 0 && (
                    <div className="flex items-center gap-1 mt-1 text-[#FFD700]">
                      <Zap className="h-3 w-3" />
                      <span className="text-xs font-bold font-orbitron">+{activity.xp_change} XP</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
