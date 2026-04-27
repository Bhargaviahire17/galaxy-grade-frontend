'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Zap, Star, Medal } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { User } from '@/lib/types';

interface TeamLeaderboardProps {
  members: Array<{
    user: User;
    xp: number;
    tasksCompleted: number;
    stars: number;
  }>;
  isLoading: boolean;
}

const rankConfig = [
  { icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  { icon: Medal, color: 'text-gray-300', bg: 'bg-gray-300/10', border: 'border-gray-300/30' },
  { icon: Medal, color: 'text-amber-600', bg: 'bg-amber-600/10', border: 'border-amber-600/30' },
];

export function TeamLeaderboard({ members, isLoading }: TeamLeaderboardProps) {
  if (isLoading) {
    return (
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader>
          <Skeleton className="h-6 w-40 bg-[#1E293B]" />
          <Skeleton className="h-4 w-32 bg-[#1E293B]" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-16 w-full bg-[#1E293B]" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const topMembers = members.slice(0, 5);

  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold text-white font-[family-name:var(--font-orbitron)]">
              Team Leaderboard
            </CardTitle>
            <p className="text-sm text-[#90A1B9] mt-1">Top performers this month</p>
          </div>
          <Trophy className="h-5 w-5 text-[#F59E0B]" />
        </div>
      </CardHeader>
      <CardContent className="p-0 px-6 pb-6">
        {topMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-[#6366F1]/10 flex items-center justify-center mb-3">
              <Trophy className="h-6 w-6 text-[#6366F1]" />
            </div>
            <p className="text-white font-medium mb-1">No Data Yet</p>
            <p className="text-sm text-[#90A1B9]">Team performance will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {topMembers.map((member, index) => {
              const rankStyle = rankConfig[index] || rankConfig[2];
              const RankIcon = rankStyle.icon;

              return (
                <div
                  key={member.user.id}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl',
                    'border border-[#314158]/30 bg-[#1E293B]/50',
                    index < 3 && 'border-[#6366F1]/20 bg-gradient-to-r from-[#6366F1]/5 to-transparent'
                  )}
                >
                  <div className={cn(
                    'flex items-center justify-center w-8 h-8 rounded-lg shrink-0',
                    index < 3 ? rankStyle.bg : 'bg-[#314158]/30',
                    index < 3 ? rankStyle.border : 'border border-[#314158]/50'
                  )}>
                    {index < 3 ? (
                      <RankIcon className={cn('h-4 w-4', rankStyle.color)} />
                    ) : (
                      <span className="text-sm font-semibold text-[#90A1B9]">{index + 1}</span>
                    )}
                  </div>

                  <Avatar className="h-10 w-10 border-2 border-[#6366F1]/30">
                    <AvatarImage src={member.user.avatar_url} />
                    <AvatarFallback className="bg-[#6366F1]/20 text-[#7C86FF]">
                      {member.user.name?.charAt(0).toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">
                      {member.user.name}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-xs text-[#7C86FF] border-[#7C86FF]/30 px-1.5 py-0">
                        <Zap className="h-3 w-3 mr-1" />
                        {member.xp.toLocaleString()}
                      </Badge>
                      <span className="text-xs text-[#90A1B9]">
                        {member.tasksCompleted} tasks
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[#F59E0B]">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-sm font-medium">{member.stars}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
