'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProgressBar } from './ProgressBar';
import { cn } from '@/lib/utils';
import { Crown, Medal, Star } from 'lucide-react';
import { getXpProgress } from '@/lib/types';

interface TopUserCardProps {
  name: string;
  role: string;
  email: string;
  xp: number;
  rank: number;
  avatar?: string;
  className?: string;
}

const rankConfig = {
  1: {
    icon: Crown,
    color: 'text-[#FFD700]',
    bg: 'bg-linear-to-br from-[#FFD700] to-[#FFA500]',
    border: 'border-[#FFD700]/50',
    glow: 'shadow-[0_0_30px_rgba(255,215,0,0.3)]',
    badge: 'Captain',
  },
  2: {
    icon: Medal,
    color: 'text-[#C0C0C0]',
    bg: 'bg-linear-to-br from-[#C0C0C0] to-[#A0A0A0]',
    border: 'border-[#C0C0C0]/50',
    glow: 'shadow-[0_0_30px_rgba(192,192,192,0.3)]',
    badge: 'Commander',
  },
  3: {
    icon: Medal,
    color: 'text-[#CD7F32]',
    bg: 'bg-linear-to-br from-[#CD7F32] to-[#B87333]',
    border: 'border-[#CD7F32]/50',
    glow: 'shadow-[0_0_30px_rgba(205,127,50,0.3)]',
    badge: 'Commander',
  },
};

const roleDisplayNames: Record<string, string> = {
  admin: 'Admin',
  head: 'Commander',
  lead: 'Lead',
  employee: 'Member',
};

export function TopUserCard({
  name,
  role,
  email,
  xp,
  rank,
  avatar,
  className,
}: TopUserCardProps) {
  const config = rankConfig[rank as keyof typeof rankConfig];
  const RankIcon = config?.icon || Star;
  const progress = getXpProgress(xp);

  return (
    <div
      className={cn(
        'relative rounded-2xl p-6 bg-[#0B1120]/80 backdrop-blur-xl border',
        'transition-all duration-300 hover:scale-[1.02]',
        config?.border || 'border-[#314158]/30',
        config?.glow || 'shadow-[0_0_20px_rgba(99,102,241,0.1)]',
        className
      )}
    >
      {/* Rank Badge */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2">
        <div
          className={cn(
            'flex items-center justify-center w-10 h-10 rounded-full',
            config?.bg || 'bg-[#6366F1]'
          )}
        >
          <RankIcon className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Content */}
      <div className="pt-4 space-y-4">
        {/* Avatar */}
        <div className="flex justify-center">
          <Avatar
            className={cn(
              'w-20 h-20 border-4',
              config?.border || 'border-[#6366F1]/50'
            )}
          >
            <AvatarImage src={avatar} alt={name} />
            <AvatarFallback
              className={cn(
                'text-xl font-bold font-orbitron text-white',
                config?.bg || 'bg-linear-to-br from-[#6366F1] to-[#8B5CF6]'
              )}
            >
              {name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* User Info */}
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-2">
            <h3 className="text-lg font-bold text-white font-orbitron">{name}</h3>
            <Star className="w-4 h-4 text-[#FFD700] fill-[#FFD700]" />
          </div>
          <p className="text-sm text-[#C27AFF] font-rajdhani font-semibold uppercase tracking-wider">
            {config?.badge || roleDisplayNames[role] || role}
          </p>
          <p className="text-xs text-[#62748E] font-space-grotesk">{email}</p>
        </div>

        {/* XP Display */}
        <div className="flex items-center justify-between">
          <div className="text-left">
            <p className="text-2xl font-bold text-white font-orbitron">
              {xp.toLocaleString()}
            </p>
            <p className="text-xs text-[#62748E] font-space-grotesk">Total XP</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-[#90A1B9] font-rajdhani">
              {progress.toFixed(0)}% to Admiral
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <ProgressBar progress={progress} />
      </div>
    </div>
  );
}
