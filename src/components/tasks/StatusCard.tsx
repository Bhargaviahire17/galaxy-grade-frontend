'use client';

import { cn } from '@/lib/utils';
import { Clock, PlayCircle, CheckCircle2 } from 'lucide-react';

interface StatusCardProps {
  status: 'pending' | 'in_progress' | 'completed';
  count: number;
  isLoading?: boolean;
}

const statusConfig = {
  pending: {
    label: 'Pending',
    icon: Clock,
    bgColor: 'bg-[#1E293B]/60',
    iconBg: 'bg-[#F59E0B]/20',
    iconColor: 'text-[#F59E0B]',
    borderColor: 'border-[#F59E0B]/30',
  },
  in_progress: {
    label: 'In Progress',
    icon: PlayCircle,
    bgColor: 'bg-[#1E293B]/60',
    iconBg: 'bg-[#3B82F6]/20',
    iconColor: 'text-[#3B82F6]',
    borderColor: 'border-[#3B82F6]/30',
  },
  completed: {
    label: 'Completed',
    icon: CheckCircle2,
    bgColor: 'bg-[#1E293B]/60',
    iconBg: 'bg-[#10B981]/20',
    iconColor: 'text-[#10B981]',
    borderColor: 'border-[#10B981]/30',
  },
};

export function StatusCard({ status, count, isLoading }: StatusCardProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'relative rounded-2xl p-5 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border border-[#314158]/50',
        'hover:border-[#6366F1]/30 hover:bg-[#0B1120]/90',
        config.borderColor
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-xl',
            config.iconBg
          )}
        >
          <Icon className={cn('h-6 w-6', config.iconColor)} />
        </div>
        <div>
          {isLoading ? (
            <div className="h-8 w-16 bg-[#1E293B] rounded animate-pulse" />
          ) : (
            <p className="text-3xl font-bold text-white font-orbitron">{count}</p>
          )}
          <p className="text-sm text-[#90A1B9] font-space-grotesk">{config.label}</p>
        </div>
      </div>
    </div>
  );
}
