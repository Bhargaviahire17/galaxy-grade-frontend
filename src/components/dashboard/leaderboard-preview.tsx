'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trophy, ChevronRight, Medal, Crown } from 'lucide-react';
import type { LeaderboardEntry } from '@/lib/types';

interface LeaderboardPreviewProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  isLoading?: boolean;
  className?: string;
}

const rankColors = {
  1: 'text-[var(--star-gold)]',
  2: 'text-[var(--star-silver)]',
  3: 'text-[#cd7f32]', // Bronze
};

const rankIcons = {
  1: Crown,
  2: Medal,
  3: Medal,
};

export function LeaderboardPreview({
  entries,
  currentUserId,
  isLoading,
  className,
}: LeaderboardPreviewProps) {
  if (isLoading) {
    return (
      <Card className={cn('glass-card', className)}>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[var(--star-gold)]" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-secondary" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-secondary rounded w-1/2" />
                  <div className="h-3 bg-secondary rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('glass-card', className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[var(--star-gold)]" />
            Top Performers
          </CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-primary">
            <Link href="/leaderboard">
              View All <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {entries.slice(0, 5).map((entry) => {
            const RankIcon = rankIcons[entry.rank as keyof typeof rankIcons];
            const isCurrentUser = entry.user.id === currentUserId;

            return (
              <div
                key={entry.user.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg transition-colors',
                  isCurrentUser
                    ? 'bg-primary/10 border border-primary/20'
                    : 'hover:bg-secondary/50'
                )}
              >
                {/* Rank */}
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full font-bold text-sm',
                    entry.rank <= 3
                      ? 'bg-gradient-to-br from-secondary to-secondary/50'
                      : 'bg-secondary'
                  )}
                >
                  {entry.rank <= 3 && RankIcon ? (
                    <RankIcon
                      className={cn(
                        'h-4 w-4',
                        rankColors[entry.rank as keyof typeof rankColors]
                      )}
                    />
                  ) : (
                    <span className="text-muted-foreground">{entry.rank}</span>
                  )}
                </div>

                {/* Avatar & Name */}
                <Avatar className="h-10 w-10 border-2 border-primary/20">
                  <AvatarImage src={entry.user.avatar_url} alt={entry.user.name} />
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {entry.user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      'text-sm font-medium truncate',
                      isCurrentUser ? 'text-primary' : 'text-foreground'
                    )}
                  >
                    {entry.user.name}
                    {isCurrentUser && (
                      <span className="text-xs text-muted-foreground ml-1">(You)</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Level {entry.level} • {entry.tasks_completed} tasks
                  </p>
                </div>

                {/* XP */}
                <div className="text-right">
                  <p className="text-sm font-bold gradient-text">
                    {entry.xp.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">XP</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default LeaderboardPreview;
