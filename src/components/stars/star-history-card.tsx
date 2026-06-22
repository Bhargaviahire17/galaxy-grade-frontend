'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Star, ArrowRight, Gift, Clock } from 'lucide-react';
import type { StarAward, StarType } from '@/lib/types';

interface StarHistoryCardProps {
  stars: StarAward[];
  type: 'received' | 'given';
  isLoading?: boolean;
  className?: string;
}

const starConfig: Record<string, { label: string; color: string; xp: number }> = {
  SILVER: { label: 'Silver', color: 'star-silver', xp: 50 },
  GOLD:   { label: 'Gold',   color: 'star-gold',   xp: 100 },
  PLATINUM: { label: 'Platinum', color: 'star-platinum', xp: 200 },
  silver: { label: 'Silver', color: 'star-silver', xp: 50 },
  gold:   { label: 'Gold',   color: 'star-gold',   xp: 100 },
  platinum: { label: 'Platinum', color: 'star-platinum', xp: 200 },
};

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString();
};

export function StarHistoryCard({ stars, type, isLoading, className }: StarHistoryCardProps) {
  const title = type === 'received' ? 'Stars Received' : 'Stars Given';
  const Icon = type === 'received' ? Star : Gift;

  if (isLoading) {
    return (
      <Card className={cn('glass-card', className)}>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Icon className="h-5 w-5 text-[var(--star-gold)]" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-3 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-secondary" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-secondary rounded w-3/4" />
                  <div className="h-3 bg-secondary rounded w-1/2" />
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
        <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Icon className="h-5 w-5 text-[var(--star-gold)]" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[350px] px-6 pb-6">
          {stars.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Star className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">
                {type === 'received' ? 'No stars received yet' : 'No stars given yet'}
              </p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                {type === 'received'
                  ? 'Keep up the great work!'
                  : 'Recognize your colleagues!'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {stars.map((star) => {
                const config = starConfig[star.type];
                const otherUser = type === 'received' ? star.from_user : star.to_user;

                return (
                  <div
                    key={star.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                  >
                    {/* Star Icon */}
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                      <Star
                        className={cn('h-5 w-5', config.color)}
                        fill="currentColor"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {otherUser && (
                          <>
                            <Avatar className="h-5 w-5">
                              <AvatarImage src={otherUser.avatar_url} alt={otherUser.name} />
                              <AvatarFallback className="text-[8px] bg-primary/10 text-primary">
                                {otherUser.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium text-foreground">
                              {type === 'received' ? 'From' : 'To'} {otherUser.name}
                            </span>
                          </>
                        )}
                        <Badge
                          variant="outline"
                          className={cn('text-xs', config.color, 'border-current/30 bg-current/10')}
                        >
                          {config.label}
                        </Badge>
                      </div>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {star.reason}
                      </p>

                      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground/70">
                        <Clock className="h-3 w-3" />
                        <span>{formatTimeAgo(star.created_at)}</span>
                        {type === 'received' && (
                          <>
                            <span>•</span>
                            <span className="text-primary">+{config.xp} XP</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export default StarHistoryCard;
