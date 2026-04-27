'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  CheckCircle2,
  Star,
  Trophy,
  FileText,
  ArrowUpCircle,
  History
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ActivityItem } from '@/services/employee-dashboard.service';

interface RecentActivityProps {
  activities: ActivityItem[];
  isLoading?: boolean;
}

const activityConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  task_completed: {
    icon: CheckCircle2,
    color: 'text-[#22C55E]',
    bg: 'bg-[#22C55E]/10',
  },
  star_received: {
    icon: Star,
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
  },
  level_up: {
    icon: Trophy,
    color: 'text-[#6366F1]',
    bg: 'bg-[#6366F1]/10',
  },
  task_submitted: {
    icon: FileText,
    color: 'text-[#7C86FF]',
    bg: 'bg-[#7C86FF]/10',
  },
  task_assigned: {
    icon: ArrowUpCircle,
    color: 'text-[#C27AFF]',
    bg: 'bg-[#C27AFF]/10',
  },
};

function ActivityItem({ activity, index }: { activity: ActivityItem; index: number }) {
  const config = activityConfig[activity.type] || {
    icon: History,
    color: 'text-[#90A1B9]',
    bg: 'bg-[#1E293B]',
  };
  const Icon = config.icon;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#1E293B]/30 transition-colors group"
    >
      <div className={cn('p-2 rounded-lg shrink-0', config.bg)}>
        <Icon className={cn('h-4 w-4', config.color)} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-sm font-medium text-white">
              {activity.title}
            </h4>
            <p className="text-xs text-[#90A1B9] mt-0.5">
              {activity.description}
            </p>
          </div>
          {activity.xp_change && activity.xp_change > 0 && (
            <span className="text-xs font-semibold text-[#22C55E] shrink-0">
              +{activity.xp_change} XP
            </span>
          )}
        </div>
        <p className="text-xs text-[#62748E] mt-1">
          {formatDate(activity.created_at)}
        </p>
      </div>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="p-3 rounded-full bg-[#1E293B] mb-3">
        <History className="h-6 w-6 text-[#62748E]" />
      </div>
      <p className="text-sm text-[#90A1B9]">No recent activity</p>
      <p className="text-xs text-[#62748E] mt-1">
        Your activity will appear here
      </p>
    </div>
  );
}

export function RecentActivity({ activities, isLoading = false }: RecentActivityProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
        <CardHeader>
          <div className="h-6 w-32 bg-[#1E293B] rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-[#1E293B] animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-full bg-[#1E293B] rounded animate-pulse" />
                  <div className="h-3 w-24 bg-[#1E293B] rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.7 }}
    >
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
            <History className="h-5 w-5 text-[#6366F1]" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-0">
          <ScrollArea className="h-64 px-5">
            {activities.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-1 py-2">
                {activities.map((activity, index) => (
                  <ActivityItem 
                    key={activity.id} 
                    activity={activity} 
                    index={index}
                  />
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default RecentActivity;
