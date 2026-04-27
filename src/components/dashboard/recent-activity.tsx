'use client';

import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Sparkles, 
  Star, 
  TrendingUp, 
  CheckSquare, 
  Award,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ActivityLog } from '@/lib/types';

interface RecentActivityProps {
  activities: ActivityLog[];
  isLoading?: boolean;
}

const getActivityIcon = (type: ActivityLog['type']) => {
  switch (type) {
    case 'star_received':
      return { icon: Star, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' };
    case 'star_given':
      return { icon: Star, color: 'text-[#7C86FF]', bg: 'bg-[#7C86FF]/10' };
    case 'task_completed':
      return { icon: CheckSquare, color: 'text-[#10B981]', bg: 'bg-[#10B981]/10' };
    case 'level_up':
      return { icon: TrendingUp, color: 'text-[#C27AFF]', bg: 'bg-[#C27AFF]/10' };
    case 'achievement':
      return { icon: Award, color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10' };
    default:
      return { icon: Sparkles, color: 'text-[#90A1B9]', bg: 'bg-[#90A1B9]/10' };
  }
};

const getActivityColor = (type: ActivityLog['type']) => {
  switch (type) {
    case 'star_received':
      return 'text-[#F59E0B]';
    case 'star_given':
      return 'text-[#7C86FF]';
    case 'task_completed':
      return 'text-[#10B981]';
    case 'level_up':
      return 'text-[#C27AFF]';
    case 'achievement':
      return 'text-[#6366F1]';
    default:
      return 'text-[#90A1B9]';
  }
};

export function RecentActivity({ activities, isLoading }: RecentActivityProps) {
  const router = useRouter();

  if (isLoading) {
    return (
      <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm h-96">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-orbitron flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#6366F1]" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-72">
          <Loader2 className="h-8 w-8 animate-spin text-[#6366F1]" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm h-96">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-orbitron flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#6366F1]" />
          Recent Activity
        </CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-xs text-[#6366F1] hover:text-[#7C86FF] font-rajdhani"
          onClick={() => router.push('/notifications')}
        >
          View All
          <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-80 px-5">
          <div className="space-y-3">
            {activities.length === 0 ? (
              <div className="text-center py-8">
                <Sparkles className="h-8 w-8 text-[#62748E] mx-auto mb-2" />
                <p className="text-sm text-[#62748E]">No recent activity</p>
              </div>
            ) : (
              activities.map((activity) => {
                const { icon: Icon, color, bg } = getActivityIcon(activity.type);
                return (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-[#1E293B]/40 transition-colors cursor-pointer"
                    onClick={() => {
                      if (activity.link) {
                        router.push(activity.link);
                      }
                    }}
                  >
                    <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', bg)}>
                      <Icon className={cn('h-4 w-4', color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white leading-snug">
                        <span className="font-medium">{activity.user?.name || 'Someone'}</span>{' '}
                        <span className="text-[#90A1B9]">{activity.description}</span>
                      </p>
                      {activity.xp_change && activity.xp_change > 0 && (
                        <Badge 
                          variant="outline" 
                          className="mt-1 text-xs border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                        >
                          +{activity.xp_change} XP
                        </Badge>
                      )}
                      <p className="text-xs text-[#62748E] mt-1">
                        {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
