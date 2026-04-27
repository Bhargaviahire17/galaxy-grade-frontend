'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Mail, Crown, Shield, User, Users } from 'lucide-react';
import type { UserRole } from '@/lib/types';

interface OrgUser {
  id: string;
  name: string;
  email: string;
  role: UserRole | string;
  avatar_url?: string;
}

interface UserCardProps {
  user: OrgUser;
  variant?: 'default' | 'compact' | 'detailed';
  isManager?: boolean;
  className?: string;
  onClick?: () => void;
}

const roleConfig: Record<string, { icon: typeof User; color: string; bgColor: string; label: string }> = {
  ADMIN: {
    icon: Shield,
    color: 'text-[#C27AFF]',
    bgColor: 'bg-[#C27AFF]/10',
    label: 'Admin',
  },
  HEAD: {
    icon: Crown,
    color: 'text-[#F59E0B]',
    bgColor: 'bg-[#F59E0B]/10',
    label: 'Head',
  },
  LEAD: {
    icon: Users,
    color: 'text-[#6366F1]',
    bgColor: 'bg-[#6366F1]/10',
    label: 'Lead',
  },
  EMPLOYEE: {
    icon: User,
    color: 'text-[#90A1B9]',
    bgColor: 'bg-[#90A1B9]/10',
    label: 'Employee',
  },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function UserCard({
  user,
  variant = 'default',
  isManager = false,
  className,
  onClick,
}: UserCardProps) {
  const role = user.role.toUpperCase();
  const config = roleConfig[role] || roleConfig.EMPLOYEE;
  const RoleIcon = config.icon;

  if (variant === 'compact') {
    return (
      <div
        onClick={onClick}
        className={cn(
          'flex items-center gap-2 p-2 rounded-lg',
          'bg-[#0B1120]/40 backdrop-blur-sm',
          'border border-[#314158]/30',
          'hover:border-[#6366F1]/30 hover:bg-[#0B1120]/60',
          'transition-all duration-200',
          onClick && 'cursor-pointer',
          className
        )}
      >
        <Avatar className="h-7 w-7">
          <AvatarFallback
            className={cn(
              'text-xs font-medium',
              config.bgColor,
              config.color
            )}
          >
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white font-medium truncate">{user.name}</p>
        </div>
        <RoleIcon className={cn('h-3.5 w-3.5', config.color)} />
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div
        onClick={onClick}
        className={cn(
          'group relative flex flex-col gap-3 p-4 rounded-xl',
          'bg-[#0B1120]/60 backdrop-blur-md',
          'border border-[#314158]/40',
          'hover:border-[#6366F1]/40 hover:bg-[#0B1120]/80',
          'shadow-[0_4px_20px_rgba(0,0,0,0.2)]',
          'hover:shadow-[0_8px_30px_rgba(99,102,241,0.15)]',
          'transition-all duration-300',
          onClick && 'cursor-pointer',
          isManager && 'ring-1 ring-[#6366F1]/30',
          className
        )}
      >
        {/* Manager Badge */}
        {isManager && (
          <div className="absolute -top-2 left-4 px-2 py-0.5 rounded-full bg-[#6366F1] text-white text-xs font-medium">
            Manager
          </div>
        )}

        {/* Header */}
        <div className="flex items-start gap-3">
          <Avatar className="h-12 w-12 ring-2 ring-[#314158]/50 group-hover:ring-[#6366F1]/30 transition-all">
            <AvatarFallback
              className={cn(
                'text-sm font-semibold',
                config.bgColor,
                config.color
              )}
            >
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-semibold font-orbitron truncate">
              {user.name}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant="outline"
                className={cn(
                  'text-xs border-0 px-2 py-0.5',
                  config.bgColor,
                  config.color
                )}
              >
                <RoleIcon className="h-3 w-3 mr-1" />
                {config.label}
              </Badge>
            </div>
          </div>
        </div>

        {/* Email */}
        <div className="flex items-center gap-2 text-sm text-[#90A1B9]">
          <Mail className="h-4 w-4 text-[#62748E]" />
          <span className="truncate">{user.email}</span>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 p-3 rounded-xl',
        'bg-[#0B1120]/60 backdrop-blur-sm',
        'border border-[#314158]/40',
        'hover:border-[#6366F1]/30 hover:bg-[#0B1120]/80',
        'hover:shadow-[0_4px_20px_rgba(99,102,241,0.1)]',
        'transition-all duration-300',
        onClick && 'cursor-pointer',
        isManager && 'ring-1 ring-[#6366F1]/30',
        className
      )}
    >
      <Avatar className="h-10 w-10">
        <AvatarFallback
          className={cn(
            'text-sm font-medium',
            config.bgColor,
            config.color
          )}
        >
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <h4 className="text-white font-medium text-sm truncate">{user.name}</h4>
        <div className="flex items-center gap-2 mt-0.5">
          <RoleIcon className={cn('h-3 w-3', config.color)} />
          <span className={cn('text-xs', config.color)}>{config.label}</span>
        </div>
      </div>
    </div>
  );
}
