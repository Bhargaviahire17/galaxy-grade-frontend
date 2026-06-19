'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Star, Users, Medal } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LeadRosterMember } from '@/lib/api/dashboard';

interface TeamLeaderboardProps {
  members: LeadRosterMember[];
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
        <CardHeader><Skeleton className="h-6 w-40 bg-[#1E293B]" /></CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-14 w-full bg-[#1E293B]" />)}
        </CardContent>
      </Card>
    );
  }

  const topMembers = members.slice(0, 5);

  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/30">
              <Users className="h-5 w-5 text-[#7C86FF]" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-white font-orbitron">
                Team Roster
              </CardTitle>
              <p className="text-xs text-[#90A1B9] mt-0.5">Direct reports · ranked by XP</p>
            </div>
          </div>
          <Trophy className="h-4 w-4 text-[#F59E0B]" />
        </div>
      </CardHeader>
      <CardContent className="p-0 px-5 pb-5">
        {topMembers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-[#6366F1]/10 flex items-center justify-center mb-3">
              <Users className="h-6 w-6 text-[#6366F1]" />
            </div>
            <p className="text-white font-medium text-sm mb-1">No Team Members</p>
            <p className="text-xs text-[#90A1B9]">Direct reports will appear here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {topMembers.map((member, index) => {
              const rankStyle = rankConfig[index] ?? rankConfig[2];
              const RankIcon = rankStyle.icon;

              return (
                <div
                  key={member.userId}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border transition-all duration-200',
                    'border-[#314158]/30 bg-[#1E293B]/50 hover:border-[#6366F1]/30 hover:bg-[#1E293B]/70',
                    index < 3 && 'border-[#6366F1]/20 bg-gradient-to-r from-[#6366F1]/5 to-transparent'
                  )}
                >
                  {/* Rank badge */}
                  <div className={cn(
                    'flex items-center justify-center w-7 h-7 rounded-lg shrink-0 border',
                    index < 3 ? cn(rankStyle.bg, rankStyle.border) : 'bg-[#314158]/30 border-[#314158]/50'
                  )}>
                    {index < 3
                      ? <RankIcon className={cn('h-3.5 w-3.5', rankStyle.color)} />
                      : <span className="text-xs font-semibold text-[#90A1B9]">{index + 1}</span>
                    }
                  </div>

                  <Avatar className="h-8 w-8 border-2 border-[#6366F1]/30 shrink-0">
                    <AvatarFallback className="bg-[#6366F1]/20 text-[#7C86FF] text-xs font-semibold">
                      {member.userName?.charAt(0).toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm truncate">{member.userName}</p>
                    <p className="text-xs text-[#90A1B9] mt-0.5">
                      <span className="text-[#7C86FF] font-medium">Level {member.level}</span>
                      {' · '}{member.totalXP.toLocaleString()} XP
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#90A1B9] shrink-0">
                    <span className="hidden sm:inline">{member.tasksCompleted}✓</span>
                    <span className="flex items-center gap-0.5 text-[#F59E0B]">
                      <Star className="h-3 w-3 fill-current" />
                      {member.stars}
                    </span>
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
