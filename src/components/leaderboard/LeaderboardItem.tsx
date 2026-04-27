'use client';

import { Medal, Star, Zap } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { LeaderboardEntry } from '@/services/leaderboard.service';

interface LeaderboardItemProps {
  entry: LeaderboardEntry;
  isCurrentUser?: boolean;
}

const rankStyles: Record<number, { color: string; bg: string }> = {
  4: { color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10' },
  5: { color: 'text-[#8B5CF6]', bg: 'bg-[#8B5CF6]/10' },
  6: { color: 'text-[#A855F7]', bg: 'bg-[#A855F7]/10' },
  7: { color: 'text-[#EC4899]', bg: 'bg-[#EC4899]/10' },
  8: { color: 'text-[#F43F5E]', bg: 'bg-[#F43F5E]/10' },
  9: { color: 'text-[#F97316]', bg: 'bg-[#F97316]/10' },
  10: { color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' },
};

export function LeaderboardItem({ entry, isCurrentUser }: LeaderboardItemProps) {
  const rankStyle = rankStyles[entry.rank] || { color: 'text-[#62748E]', bg: 'bg-[#62748E]/10' };

  return (
    <div
      className={cn(
        'relative rounded-xl p-4 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-sm border border-[#314158]/50',
        'hover:border-[#6366F1]/30 hover:bg-[#0B1120]/90',
        isCurrentUser && 'border-[#6366F1]/50 bg-[#6366F1]/10'
      )}
    >
      <div className="flex items-center gap-4">
        {/* Rank */}
        <div
          className={cn(
            'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center',
            'font-bold font-orbitron text-lg',
            rankStyle.bg,
            rankStyle.color
          )}
        >
          {entry.rank <= 10 ? (
            <span>#{entry.rank}</span>
          ) : (
            <Medal className="w-5 h-5" />
          )}
        </div>

        {/* Avatar */}
        <Avatar className="w-12 h-12 border-2 border-[#6366F1]/30">
          <AvatarImage src={entry.user.avatar_url} alt={entry.user.name} />
          <AvatarFallback className="bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white font-bold">
            {entry.user.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)}
          </AvatarFallback>
        </Avatar>

        {/* User Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-white font-semibold font-orbitron truncate">
              {entry.user.name}
              {isCurrentUser && (
                <span className="ml-2 text-xs bg-[#6366F1]/20 text-[#6366F1] px-2 py-0.5 rounded-full">
                  You
                </span>
              )}
            </h3>
          </div>
          <p className="text-[#62748E] text-xs truncate">
            {entry.orgUnitName || entry.user.email || 'Galaxy Member'}
          </p>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4">
          {/* Level Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20">
            <Star className="w-3.5 h-3.5 text-[#6366F1] fill-[#6366F1]" />
            <span className="text-sm font-semibold text-[#6366F1] font-orbitron">
              Lv.{entry.level}
            </span>
          </div>

          {/* Grade Badge */}
          {entry.grade && (
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFD700]/10 border border-[#FFD700]/20">
              <span className="text-sm font-semibold text-[#FFD700] font-orbitron">
                {entry.grade}
              </span>
            </div>
          )}

          {/* XP */}
          <div className="flex items-center gap-1.5 text-[#FFD700] min-w-[80px]">
            <Zap className="w-4 h-4" />
            <span className="text-base font-bold font-orbitron">
              {entry.xp.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LeaderboardItem;
