'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { User } from '@/lib/types';
import { roleDisplayNames } from '@/lib/navigation';

interface UserHeaderProps {
  user: User;
  className?: string;
}

export function UserHeader({ user, className }: UserHeaderProps) {
  const initials = user?.name
    ?.split(' ')
    ?.map((n) => n?.[0])
    ?.join('')
    ?.toUpperCase()
    ?.slice(0, 2) || 'U';

  return (
    <div
      className={cn(
        'relative rounded-2xl p-6 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border border-[#314158]/50',
        'hover:border-[#6366F1]/30',
        className
      )}
    >
      <div className="flex items-center gap-5">
        <Avatar className="w-20 h-20 border-4 border-[#6366F1]/30 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
          <AvatarImage src={user?.avatar_url} alt={user?.name || 'User'} />
          <AvatarFallback className="bg-linear-to-br from-[#6366F1] to-[#8B5CF6] text-white text-2xl font-bold font-orbitron">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 space-y-1.5">
          <h1 className="text-2xl font-bold text-white font-orbitron">{user?.name || 'Unknown User'}</h1>
          <p className="text-sm text-[#90A1B9] font-space-grotesk">{user?.email || 'No email'}</p>
          <Badge
            variant="outline"
            className="bg-[#6366F1]/20 text-white border-[#6366F1]/30 px-3 py-1 font-rajdhani font-semibold uppercase tracking-wider"
          >
            {roleDisplayNames[user?.role] || user?.role || 'User'}
          </Badge>
        </div>
      </div>
    </div>
  );
}
