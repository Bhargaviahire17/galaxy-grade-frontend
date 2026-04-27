'use client';

import { Crown, Medal, Star, Zap } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { LeaderboardEntry } from '@/services/leaderboard.service';

interface TopThreeProps {
  entries: LeaderboardEntry[];
}

const rankStyles = {
  1: {
    gradient: 'from-[#FFD700] via-[#FFA500] to-[#FFD700]',
    bg: 'bg-gradient-to-br from-[#FFD700]/20 to-[#FFA500]/10',
    border: 'border-[#FFD700]/50',
    glow: 'shadow-[0_0_40px_rgba(255,215,0,0.4)]',
    icon: Crown,
    iconColor: 'text-[#FFD700]',
    height: 'h-48',
    order: 'order-2',
    zIndex: 'z-20',
  },
  2: {
    gradient: 'from-[#C0C0C0] via-[#A0A0A0] to-[#C0C0C0]',
    bg: 'bg-gradient-to-br from-[#C0C0C0]/20 to-[#A0A0A0]/10',
    border: 'border-[#C0C0C0]/50',
    glow: 'shadow-[0_0_30px_rgba(192,192,192,0.3)]',
    icon: Medal,
    iconColor: 'text-[#C0C0C0]',
    height: 'h-40',
    order: 'order-1',
    zIndex: 'z-10',
  },
  3: {
    gradient: 'from-[#CD7F32] via-[#B87333] to-[#CD7F32]',
    bg: 'bg-gradient-to-br from-[#CD7F32]/20 to-[#B87333]/10',
    border: 'border-[#CD7F32]/50',
    glow: 'shadow-[0_0_30px_rgba(205,127,50,0.3)]',
    icon: Medal,
    iconColor: 'text-[#CD7F32]',
    height: 'h-36',
    order: 'order-3',
    zIndex: 'z-10',
  },
};

function PodiumCard({ entry, position }: { entry: LeaderboardEntry; position: 1 | 2 | 3 }) {
  const styles = rankStyles[position];
  const RankIcon = styles.icon;

  return (
    <div className={cn('flex flex-col items-center', styles.order, styles.zIndex)}>
      {/* Avatar with Rank Badge */}
      <div className="relative mb-4">
        <div
          className={cn(
            'w-20 h-20 rounded-full p-1',
            'bg-gradient-to-br',
            styles.gradient
          )}
        >
          <Avatar className="w-full h-full border-2 border-[#0B1120]">
            <AvatarImage src={entry.user.avatar_url} alt={entry.user.name} />
            <AvatarFallback className="bg-[#1E293B] text-white font-bold text-lg">
              {entry.user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)}
            </AvatarFallback>
          </Avatar>
        </div>
        {/* Rank Badge */}
        <div
          className={cn(
            'absolute -bottom-2 left-1/2 -translate-x-1/2',
            'w-8 h-8 rounded-full flex items-center justify-center',
            'bg-[#0B1120] border-2',
            styles.border
          )}
        >
          <RankIcon className={cn('w-4 h-4', styles.iconColor)} />
        </div>
      </div>

      {/* User Info */}
      <div className="text-center mb-3">
        <h3 className="text-white font-bold font-orbitron text-sm truncate max-w-[120px]">
          {entry.user.name}
        </h3>
        <p className="text-[#90A1B9] text-xs mt-0.5">
          {entry.orgUnitName || 'Galaxy Member'}
        </p>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-1 text-[#FFD700]">
          <Zap className="w-3.5 h-3.5" />
          <span className="text-sm font-bold font-orbitron">{entry.xp.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-1 text-[#6366F1]">
          <Star className="w-3.5 h-3.5 fill-[#6366F1]" />
          <span className="text-sm font-bold font-orbitron">Lv.{entry.level}</span>
        </div>
      </div>

      {/* Podium Base */}
      <div
        className={cn(
          'w-28 rounded-t-xl backdrop-blur-sm',
          'border-t-2 border-x-2',
          styles.bg,
          styles.border,
          styles.glow,
          styles.height
        )}
      >
        <div className="flex items-center justify-center h-full">
          <span
            className={cn(
              'text-3xl font-black font-orbitron',
              'bg-gradient-to-r bg-clip-text text-transparent',
              styles.gradient
            )}
          >
            #{position}
          </span>
        </div>
      </div>
    </div>
  );
}

export function TopThree({ entries }: TopThreeProps) {
  // Ensure we have exactly 3 entries, fill with null if needed
  const [first, second, third] = [
    entries[0],
    entries[1],
    entries[2],
  ];

  if (!first) return null;

  return (
    <div className="flex items-end justify-center gap-4 mb-8 px-4">
      {second && <PodiumCard entry={second} position={2} />}
      {first && <PodiumCard entry={first} position={1} />}
      {third && <PodiumCard entry={third} position={3} />}
    </div>
  );
}

export default TopThree;
