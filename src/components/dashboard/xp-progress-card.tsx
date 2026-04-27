'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Star, TrendingUp } from 'lucide-react';
import type { User, GradeLevel } from '@/lib/types';
import { getXpProgress, calculateXpToNextLevel, XP_PER_LEVEL } from '@/lib/types';

interface XpProgressCardProps {
  user: User;
  className?: string;
}

const gradeColors: Record<GradeLevel, string> = {
  'Nebula': 'from-gray-400 to-gray-600',
  'Comet': 'from-blue-400 to-blue-600',
  'Star': 'from-yellow-400 to-yellow-600',
  'Supernova': 'from-orange-400 to-red-600',
  'Galaxy': 'from-purple-400 to-pink-600',
  'Universe': 'from-cyan-400 via-purple-500 to-pink-500',
};

const gradeIcons: Record<GradeLevel, string> = {
  'Nebula': '🌫️',
  'Comet': '☄️',
  'Star': '⭐',
  'Supernova': '💥',
  'Galaxy': '🌌',
  'Universe': '✨',
};

export function XpProgressCard({ user, className }: XpProgressCardProps) {
  const xpProgress = getXpProgress(user.xp ?? 0);
  const xpToNext = calculateXpToNextLevel(user.xp ?? 0);
  const currentLevelXp = (user.xp ?? 0) % XP_PER_LEVEL;

  return (
    <Card className={cn('glass-card overflow-hidden', className)}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Level Progress
          </CardTitle>
          <Badge
            className={cn(
              'bg-gradient-to-r text-white border-0',
              gradeColors[user.grade ?? 'Nebula']
            )}
          >
            <span className="mr-1">{gradeIcons[user.grade ?? 'Nebula']}</span>
            {user.grade ?? 'Nebula'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Level Display */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white font-bold text-2xl">
              {user.level ?? 0}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Level</p>
              <p className="text-2xl font-bold text-foreground">Level {user.level ?? 0}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total XP</p>
            <p className="text-2xl font-bold gradient-text">{(user.xp ?? 0).toLocaleString()}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress to Level {(user.level ?? 0) + 1}</span>
            <span className="font-medium text-primary">{Math.round(xpProgress)}%</span>
          </div>
          <div className="relative">
            <Progress value={xpProgress} className="h-3 bg-secondary" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-medium text-foreground/80">
                {currentLevelXp} / {XP_PER_LEVEL} XP
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Level {user.level ?? 0}</span>
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              {xpToNext} XP needed
            </span>
            <span>Level {(user.level ?? 0) + 1}</span>
          </div>
        </div>

        {/* Stars Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col items-center p-3 rounded-lg bg-secondary/50">
            <Star className="h-5 w-5 star-gold mb-1" />
            <span className="text-lg font-bold text-foreground">{user.gold_stars ?? 0}</span>
            <span className="text-xs text-muted-foreground">Gold</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-secondary/50">
            <Star className="h-5 w-5 star-silver mb-1" />
            <span className="text-lg font-bold text-foreground">{user.silver_stars ?? 0}</span>
            <span className="text-xs text-muted-foreground">Silver</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-lg bg-secondary/50">
            <Star className="h-5 w-5 star-platinum mb-1" />
            <span className="text-lg font-bold text-foreground">{user.platinum_stars ?? 0}</span>
            <span className="text-xs text-muted-foreground">Platinum</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default XpProgressCard;
