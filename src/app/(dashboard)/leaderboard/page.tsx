'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth.store';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import type { LeaderboardRange } from '@/services/leaderboard.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import {
  Trophy,
  Medal,
  Crown,
  Zap,
  Star,
  Calendar,
  CalendarDays,
  History,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';

const rangeConfig: Record<LeaderboardRange, { label: string; icon: typeof History }> = {
  all: { label: 'All Time', icon: History },
  month: { label: 'This Month', icon: Calendar },
  quarter: { label: 'This Quarter', icon: CalendarDays },
};

const rankColors = {
  1: {
    bg: 'bg-gradient-to-b from-yellow-400/20 to-yellow-600/10',
    border: 'border-yellow-400/50',
    text: 'text-yellow-400',
    icon: 'text-yellow-400',
    crown: 'text-yellow-400',
    height: 'h-48',
    size: 'w-24 h-24',
  },
  2: {
    bg: 'bg-gradient-to-b from-gray-300/20 to-gray-500/10',
    border: 'border-gray-300/50',
    text: 'text-gray-300',
    icon: 'text-gray-300',
    crown: 'text-gray-300',
    height: 'h-40',
    size: 'w-20 h-20',
  },
  3: {
    bg: 'bg-gradient-to-b from-orange-400/20 to-orange-600/10',
    border: 'border-orange-400/50',
    text: 'text-orange-400',
    icon: 'text-orange-400',
    crown: 'text-orange-400',
    height: 'h-32',
    size: 'w-20 h-20',
  },
};

export default function LeaderboardPage() {
  const { user, isLoading: authLoading, isAuthenticated, hasHydrated } = useAuth();
  const router = useRouter();
  const { data, loading, error, range, setRange, refetch } = useLeaderboard({ range: 'all' });

  // Auth guard
  useEffect(() => {
    if (hasHydrated && !authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [hasHydrated, authLoading, isAuthenticated, router]);

  if (!hasHydrated || authLoading) {
    return (
    <div className="space-y-6">
        <Skeleton className="h-16 w-full bg-[#1E293B]" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Skeleton className="h-48 bg-[#1E293B]" />
          <Skeleton className="h-48 bg-[#1E293B]" />
          <Skeleton className="h-48 bg-[#1E293B]" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full bg-[#1E293B]" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Skeleton className="h-48 bg-[#1E293B]" />
          <Skeleton className="h-48 bg-[#1E293B]" />
          <Skeleton className="h-48 bg-[#1E293B]" />
        </div>
      </div>
    );
  }

  const topThree = data.slice(0, 3);
  const remaining = data.slice(3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text font-orbitron flex items-center gap-3">
            <Trophy className="h-8 w-8 text-yellow-400" />
            Leaderboard
          </h1>
          <p className="text-[#94A3B8] mt-1">
            Top 10 performers ranked by XP
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Range Filters */}
          <div className="flex bg-[#0B1120]/80 rounded-lg p-1 border border-[#314158]/50">
            {(Object.keys(rangeConfig) as LeaderboardRange[]).map((r) => {
              const Icon = rangeConfig[r].icon;
              return (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all',
                    range === r
                      ? 'bg-[#6366F1] text-white'
                      : 'text-[#94A3B8] hover:text-white hover:bg-[#1E293B]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{rangeConfig[r].label}</span>
                </button>
              );
            })}
          </div>

          {/* Refresh Button */}
          <Button
            variant="outline"
            size="icon"
            onClick={refetch}
            disabled={loading}
            className="border-[#314158]/50 bg-[#0B1120]/80 hover:bg-[#1E293B]"
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </Button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Card className="glass-card border-red-500/50">
          <CardContent className="p-6">
            <p className="text-red-400">{error}</p>
            <Button onClick={refetch} variant="outline" className="mt-4">
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!loading && !error && data.length === 0 && (
        <Card className="glass-card">
          <CardContent className="p-12 text-center">
            <TrendingUp className="h-16 w-16 text-[#62748E] mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">
              No Data Yet
            </h3>
            <p className="text-[#94A3B8]">
              No XP has been earned in this time period. Check back later!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Podium - Top 3 */}
      {data.length > 0 && (
        <div className="relative">
          {/* Background Glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#6366F1]/10 to-transparent rounded-3xl blur-3xl" />

          <div className="relative grid grid-cols-3 gap-2 sm:gap-4 items-end max-w-2xl mx-auto">
            {/* Rank 2 */}
            {topThree[1] && (
              <div className="flex flex-col items-center">
                <Card className={cn(
                  'w-full glass-card border-2 overflow-hidden',
                  rankColors[2].border,
                  rankColors[2].bg
                )}>
                  <CardContent className="p-4 text-center">
                    <Medal className={cn('h-8 w-8 mx-auto mb-2', rankColors[2].icon)} />
                    <Avatar className={cn('mx-auto mb-3 border-2 border-gray-300/50', rankColors[2].size)}>
                      <AvatarImage src={`/avatars/${topThree[1].user.id}.png`} alt={topThree[1].user.name} />
                      <AvatarFallback className="bg-gradient-to-br from-gray-400 to-gray-600 text-white text-xl font-bold">
                        {topThree[1].user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-semibold text-white truncate">{topThree[1].user.name}</h3>
                    <div className="flex items-center justify-center gap-1 text-gray-300 mt-1">
                      <Zap className="h-4 w-4" />
                      <span className="font-bold">{topThree[1].xp.toLocaleString()}</span>
                    </div>
                    <Badge variant="outline" className="mt-2 border-gray-300/50 text-gray-300">
                      Lv.{topThree[1].level}
                    </Badge>
                  </CardContent>
                </Card>
                <div className={cn('w-full mt-2 rounded-t-lg bg-gradient-to-b from-gray-300/30 to-gray-300/10', rankColors[2].height)} />
              </div>
            )}

            {/* Rank 1 */}
            {topThree[0] && (
              <div className="flex flex-col items-center -mt-4">
                <Crown className={cn('h-10 w-10 mb-2', rankColors[1].crown)} />
                <Card className={cn(
                  'w-full glass-card border-2 overflow-hidden scale-105',
                  rankColors[1].border,
                  rankColors[1].bg
                )}>
                  <CardContent className="p-4 text-center">
                    <div className="relative">
                      <div className="absolute -top-2 -right-2">
                        <Badge className="bg-yellow-400 text-black font-bold">#1</Badge>
                      </div>
                    </div>
                    <Avatar className={cn('mx-auto mb-3 border-2 border-yellow-400/50', rankColors[1].size)}>
                      <AvatarImage src={`/avatars/${topThree[0].user.id}.png`} alt={topThree[0].user.name} />
                      <AvatarFallback className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white text-2xl font-bold">
                        {topThree[0].user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-bold text-white text-lg truncate">{topThree[0].user.name}</h3>
                    <div className="flex items-center justify-center gap-1 text-yellow-400 mt-1">
                      <Zap className="h-5 w-5" />
                      <span className="font-bold text-xl">{topThree[0].xp.toLocaleString()}</span>
                    </div>
                    <Badge variant="outline" className="mt-2 border-yellow-400/50 text-yellow-400">
                      Lv.{topThree[0].level}
                    </Badge>
                  </CardContent>
                </Card>
                <div className={cn('w-full mt-2 rounded-t-lg bg-gradient-to-b from-yellow-400/30 to-yellow-400/10', rankColors[1].height)} />
              </div>
            )}

            {/* Rank 3 */}
            {topThree[2] && (
              <div className="flex flex-col items-center">
                <Card className={cn(
                  'w-full glass-card border-2 overflow-hidden',
                  rankColors[3].border,
                  rankColors[3].bg
                )}>
                  <CardContent className="p-4 text-center">
                    <Medal className={cn('h-8 w-8 mx-auto mb-2', rankColors[3].icon)} />
                    <Avatar className={cn('mx-auto mb-3 border-2 border-orange-400/50', rankColors[3].size)}>
                      <AvatarImage src={`/avatars/${topThree[2].user.id}.png`} alt={topThree[2].user.name} />
                      <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-600 text-white text-xl font-bold">
                        {topThree[2].user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-semibold text-white truncate">{topThree[2].user.name}</h3>
                    <div className="flex items-center justify-center gap-1 text-orange-400 mt-1">
                      <Zap className="h-4 w-4" />
                      <span className="font-bold">{topThree[2].xp.toLocaleString()}</span>
                    </div>
                    <Badge variant="outline" className="mt-2 border-orange-400/50 text-orange-400">
                      Lv.{topThree[2].level}
                    </Badge>
                  </CardContent>
                </Card>
                <div className={cn('w-full mt-2 rounded-t-lg bg-gradient-to-b from-orange-400/30 to-orange-400/10', rankColors[3].height)} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Remaining Users - List */}
      {remaining.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Star className="h-5 w-5 text-[#6366F1]" />
              Rising Stars
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {remaining.map((entry, index) => {
                const isCurrentUser = entry.user.id === user?.id;
                const rankColors = [
                  'text-[#6366F1]',
                  'text-[#8B5CF6]',
                  'text-[#A855F7]',
                  'text-[#EC4899]',
                  'text-[#F43F5E]',
                  'text-[#F97316]',
                  'text-[#F59E0B]',
                ][index] || 'text-[#62748E]';

                return (
                  <div
                    key={entry.user.id}
                    className={cn(
                      'flex items-center gap-4 p-3 rounded-lg transition-colors',
                      isCurrentUser
                        ? 'bg-[#6366F1]/10 border border-[#6366F1]/20'
                        : 'hover:bg-[#1E293B]/50'
                    )}
                  >
                    {/* Rank */}
                    <div className="flex-shrink-0 w-10 text-center">
                      <span className={cn('font-bold font-orbitron text-lg', rankColors)}>
                        #{entry.rank}
                      </span>
                    </div>

                    {/* Avatar */}
                    <Avatar className="w-12 h-12 border-2 border-[#6366F1]/30">
                      <AvatarImage src={`/avatars/${entry.user.id}.png`} alt={entry.user.name} />
                      <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white font-bold">
                        {entry.user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>

                    {/* User Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className={cn(
                        'font-semibold truncate',
                        isCurrentUser ? 'text-[#6366F1]' : 'text-white'
                      )}>
                        {entry.user.name}
                        {isCurrentUser && (
                          <span className="ml-2 text-xs bg-[#6366F1]/20 text-[#6366F1] px-2 py-0.5 rounded-full">
                            You
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-[#62748E]">
                        Level {entry.level}
                      </p>
                    </div>

                    {/* XP */}
                    <div className="flex items-center gap-2 text-yellow-400 min-w-[100px] justify-end">
                      <Zap className="h-4 w-4" />
                      <span className="font-bold font-orbitron">
                        {entry.xp.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Auto-refresh Indicator */}
      <div className="flex items-center justify-center gap-2 text-xs text-[#62748E]">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span>Auto-refreshes every 15 seconds</span>
      </div>
    </div>
  );
}
