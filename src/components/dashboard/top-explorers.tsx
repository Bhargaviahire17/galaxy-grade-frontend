'use client';

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Loader2, Rocket, Star, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LeaderboardEntry } from '@/lib/types';

interface TopExplorersProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  isLoading?: boolean;
}

const rankStyles: Record<number, string> = {
  1: 'bg-[#F59E0B] text-white', // Gold
  2: 'bg-[#90A1B9] text-white', // Silver
  3: 'bg-[#CD7F32] text-white', // Bronze
};

export function TopExplorers({ entries, currentUserId, isLoading }: TopExplorersProps) {
  const router = useRouter();

  if (isLoading) {
    return (
      <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm col-span-full">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-orbitron flex items-center gap-2">
            <Rocket className="h-5 w-5 text-[#6366F1]" />
            Top Explorers This Quarter
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-[#6366F1]" />
        </CardContent>
      </Card>
    );
  }

  const topEntries = entries.slice(0, 5);

  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm col-span-full">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-orbitron flex items-center gap-2">
          <Rocket className="h-5 w-5 text-[#6366F1]" />
          Top Explorers This Quarter
        </CardTitle>
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-xs text-[#6366F1] hover:text-[#7C86FF] font-rajdhani"
          onClick={() => router.push('/leaderboard')}
        >
          Full Constellation
          <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {topEntries.length === 0 ? (
            <div className="text-center py-8">
              <Rocket className="h-8 w-8 text-[#62748E] mx-auto mb-2" />
              <p className="text-sm text-[#62748E]">No explorers yet</p>
            </div>
          ) : (
            topEntries.map((entry, index) => {
              const rank = index + 1;
              const isCurrentUser = entry.user?.id === currentUserId;
              
              return (
                <div
                  key={entry.user?.id || `entry-${index}`}
                  className={cn(
                    'flex items-center gap-4 p-3 rounded-xl transition-colors',
                    isCurrentUser 
                      ? 'bg-[#6366F1]/10 border border-[#6366F1]/30' 
                      : 'hover:bg-[#1E293B]/40'
                  )}
                >
                  {/* Rank */}
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold font-orbitron',
                      rankStyles[rank] || 'bg-[#1E293B] text-[#62748E]'
                    )}
                  >
                    {rank}
                  </div>

                  {/* Avatar */}
                  <Avatar className="h-10 w-10 border-2 border-[#6366F1]/30">
                    <AvatarImage src={entry.user.avatar_url} alt={entry.user.name || 'User'} />
                    <AvatarFallback className="bg-[#6366F1]/10 text-[#6366F1] text-sm font-bold">
                      {entry.user.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white truncate">
                        {entry.user.name || 'Unknown User'}
                      </p>
                      {isCurrentUser && (
                        <Badge variant="outline" className="text-xs border-[#6366F1]/30 text-[#6366F1]">
                          You
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-[#62748E]">
                      {entry.user.grade} • Level {entry.user.level}
                    </p>
                  </div>

                  {/* Stars */}
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          'h-4 w-4',
                          i < Math.min(Math.floor((entry.user.total_stars ?? 0) / 5), 5)
                            ? 'text-[#F59E0B] fill-[#F59E0B]'
                            : 'text-[#314158]'
                        )}
                      />
                    ))}
                  </div>

                  {/* XP */}
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#06B6D4] font-orbitron">
                      {entry.xp.toLocaleString()} XP
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
