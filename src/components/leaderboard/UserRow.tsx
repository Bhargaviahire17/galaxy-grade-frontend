'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProgressBar } from './ProgressBar';
import { cn } from '@/lib/utils';
import { Zap } from 'lucide-react';
import { getXpProgress } from '@/lib/types';

interface UserRowProps {
  rank: number;
  name: string;
  role: string;
  email: string;
  xp: number;
  avatar?: string;
  isCurrentUser?: boolean;
  className?: string;
}

const roleDisplayNames: Record<string, string> = {
  admin: 'Admin',
  head: 'Commander',
  lead: 'Lead',
  employee: 'Member',
};

const roleColors: Record<string, string> = {
  admin: 'text-[#7C86FF]',
  head: 'text-[#C27AFF]',
  lead: 'text-[#90A1B9]',
  employee: 'text-[#62748E]',
};

export function UserRow({
  rank,
  name,
  role,
  email,
  xp,
  avatar,
  isCurrentUser,
  className,
}: UserRowProps) {
  const progress = getXpProgress(xp);

  return (
    <div
      className={cn(
        'flex items-center gap-4 p-4 rounded-xl transition-all duration-300',
        'bg-[#0B1120]/60 backdrop-blur-sm border border-[#314158]/30',
        'hover:bg-[#0B1120]/80 hover:border-[#6366F1]/30',
        isCurrentUser && 'bg-[#6366F1]/10 border-[#6366F1]/50',
        className
      )}
    >
      {/* Rank Number */}
      <div className="shrink-0 w-10 text-center">
        <span className="text-lg font-bold text-[#62748E] font-orbitron">
          #{rank}
        </span>
      </div>

      {/* Avatar */}
      <Avatar className="w-12 h-12 border-2 border-[#6366F1]/30 shrink-0">
        <AvatarImage src={avatar} alt={name} />
        <AvatarFallback className="bg-linear-to-br from-[#6366F1] to-[#8B5CF6] text-white font-bold font-orbitron">
          {name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2)}
        </AvatarFallback>
      </Avatar>

      {/* User Info */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2">
          <h4 className="text-base font-semibold text-white font-space-grotesk truncate">
            {name}
          </h4>
          <span
            className={cn(
              'text-xs font-rajdhani uppercase tracking-wider',
              roleColors[role] || 'text-[#62748E]'
            )}
          >
            {roleDisplayNames[role] || role}
          </span>
        </div>
        <p className="text-xs text-[#62748E] font-space-grotesk truncate">{email}</p>
        <ProgressBar progress={progress} className="mt-2" />
      </div>

      {/* XP */}
      <div className="shrink-0 text-right">
        <div className="flex items-center gap-1 text-[#FFD700]">
          <Zap className="w-4 h-4" />
          <span className="text-lg font-bold font-orbitron">{xp.toLocaleString()}</span>
        </div>
        <p className="text-xs text-[#62748E] font-space-grotesk">Total XP</p>
      </div>
    </div>
  );
}
