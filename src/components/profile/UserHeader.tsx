'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { User } from '@/lib/types';
import { roleDisplayNames } from '@/lib/navigation';
import { format, parseISO, isValid } from 'date-fns';
import { ProgressBar } from '@/components/leaderboard/ProgressBar';
import { TrendingUp } from 'lucide-react';

interface UserHeaderProps {
  user: User & {
    orgUnit?: { id: string; name: string; type: string } | null;
    createdAt?: string;
    xp?: number;
    level?: number;
    grade?: string;
    xpToNext?: number;
    progress?: number;
  };
  className?: string;
}

export function UserHeader({ user, className }: UserHeaderProps) {
  const initials = user?.name
    ?.split(' ')
    ?.map((n) => n?.[0])
    ?.join('')
    ?.toUpperCase()
    ?.slice(0, 2) || 'U';

  const hasProgression = user.level !== undefined && user.xp !== undefined;

  return (
    <div
      className={cn(
        'relative rounded-2xl p-6 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border border-[#314158]/50',
        'hover:border-[#6366F1]/30',
        className
      )}
    >
      <div className="flex items-start gap-5">
        <Avatar className="w-20 h-20 shrink-0 border-4 border-[#6366F1]/30 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
          <AvatarImage src={user?.avatar_url} alt={user?.name || 'User'} />
          <AvatarFallback className="bg-linear-to-br from-[#6366F1] to-[#8B5CF6] text-white text-2xl font-bold font-orbitron">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white font-orbitron">{user?.name || 'Unknown User'}</h1>
              <p className="text-sm text-[#90A1B9] font-space-grotesk">{user?.email || 'No email'}</p>
            </div>
            {hasProgression && (
              <div className="text-right shrink-0">
                <div className="flex items-center gap-1 justify-end text-[#10B981]">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span className="text-sm font-bold font-orbitron">{(user.xpToNext ?? 0).toLocaleString()} XP to next</span>
                </div>
                <p className="text-xs text-[#62748E] font-rajdhani">Level {user.level} · {user.grade}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="bg-[#6366F1]/20 text-white border-[#6366F1]/30 px-3 py-1 font-rajdhani font-semibold uppercase tracking-wider"
            >
              {roleDisplayNames[user?.role] || user?.role || 'User'}
            </Badge>
            {user?.orgUnit?.name && (
              <Badge variant="outline" className="bg-[#10B981]/10 text-[#10B981] border-[#10B981]/30 px-3 py-1 text-xs">
                {user.orgUnit.name}
              </Badge>
            )}
            {hasProgression && (
              <Badge variant="outline" className="bg-[#3B82F6]/10 text-[#3B82F6] border-[#3B82F6]/30 px-3 py-1 text-xs font-orbitron">
                {(user.xp ?? 0).toLocaleString()} XP
              </Badge>
            )}
          </div>

          {user?.createdAt && (() => {
            try {
              const parsed = parseISO(user.createdAt);
              return isValid(parsed) ? (
                <p className="text-xs text-[#62748E] font-space-grotesk">
                  Joined {format(parsed, 'MMM yyyy')}
                </p>
              ) : null;
            } catch { return null; }
          })()}

          {hasProgression && (
            <div className="pt-1 space-y-1">
              <div className="flex justify-between text-xs text-[#62748E]">
                <span className="font-space-grotesk">Level {user.level} Progress</span>
                <span className="font-orbitron font-bold text-white">{(user.progress ?? 0).toFixed(0)}%</span>
              </div>
              <ProgressBar progress={user.progress ?? 0} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
