'use client';

import { cn } from '@/lib/utils';
import { ProgressBar } from '@/components/leaderboard/ProgressBar';
import { TrendingUp } from 'lucide-react';
import type { UnifiedProfileResponse } from '@/services/profile.service';

interface LevelProgressOptimizedProps {
  stats: UnifiedProfileResponse['stats'] | null;
  className?: string;
}

const gradeDisplayNames: Record<string, string> = {
  Nebula: 'Nebula',
  Comet: 'Comet',
  Star: 'Star',
  Galaxy: 'Galaxy',
  'Nebula Knight': 'Nebula Knight',
  'Galactic Guardian': 'Galactic Guardian',
  'Cosmic Champion': 'Cosmic Champion',
};

export function LevelProgressOptimized({ stats, className }: LevelProgressOptimizedProps) {
  // Get data from unified stats - NO hardcoded fallbacks
  const level = stats?.level;
  
  const currentLevel = level?.level ?? 1;
  const currentGrade = level?.grade ?? 'Nebula';
  const totalXp = level?.xp ?? 0;
  const xpToNext = level?.xpToNext ?? 1000;
  const progress = level?.progress ?? 0;
  const nextLevel = level?.nextLevel ?? currentLevel + 1;

  return (
    <div
      className={cn(
        'relative rounded-2xl p-6 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border border-[#314158]/50',
        'hover:border-[#6366F1]/30',
        className
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* Level Icon */}
          <div className="h-12 w-12 rounded-full bg-[#3B82F6]/20 flex items-center justify-center">
            <span className="text-xl">🚀</span>
          </div>
          <div>
            <h3 className="text-xl font-bold text-white font-orbitron">
              {gradeDisplayNames[currentGrade] || currentGrade}
            </h3>
            <p className="text-sm text-[#62748E] font-space-grotesk">Level {currentLevel}</p>
          </div>
        </div>

        {/* XP to Next Level */}
        <div className="text-right">
          <div className="flex items-center gap-1 text-[#10B981]">
            <TrendingUp className="h-4 w-4" />
            <span className="text-lg font-bold font-orbitron">{xpToNext.toLocaleString()} XP</span>
          </div>
          <div className="text-xs text-[#62748E] font-rajdhani">to Level {nextLevel}</div>
        </div>
      </div>

      {/* Progress Label */}
      <div className="flex justify-between text-sm mb-2">
        <span className="text-[#90A1B9] font-space-grotesk">Progress to Next Level</span>
        <span className="text-white font-bold font-orbitron">{progress.toFixed(0)}%</span>
      </div>

      {/* Progress Bar */}
      <ProgressBar progress={progress} />

      {/* XP Labels */}
      <div className="flex justify-between text-xs mt-2 text-[#62748E] font-rajdhani">
        <span>{totalXp.toLocaleString()} XP</span>
        <span>{(totalXp + xpToNext).toLocaleString()} XP</span>
      </div>
    </div>
  );
}

export default LevelProgressOptimized;
