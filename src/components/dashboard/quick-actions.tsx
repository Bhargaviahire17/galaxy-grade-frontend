'use client';

import { Plus, Zap, Rocket, ClipboardList, Users } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface QuickActionsProps {
  onQuickLaunch: () => void;
  pendingApprovalsCount: number;
}

export function QuickActions({ onQuickLaunch, pendingApprovalsCount }: QuickActionsProps) {
  return (
    <div className="bg-[#0B1120]/60 border border-[#314158]/60 backdrop-blur-sm rounded-xl p-6 transition-all duration-500 hover:border-[#6366F1]/40 hover:shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_100px_rgba(99,102,241,0.2)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white font-[family-name:var(--font-orbitron)]">
          Quick Actions
        </h3>
        <Rocket className="h-5 w-5 text-[#7C86FF]" />
      </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onQuickLaunch}
            className={cn(
              'h-auto py-4 px-4 flex flex-col items-center gap-2 rounded-xl',
              'bg-white/5 border border-white/10 text-white',
              'hover:border-white/10 hover:bg-white/5',
              'transition-all duration-200'
            )}
          >
            <div className="p-2 rounded-lg bg-[#6366F1]/10">
              <Zap className="h-5 w-5 text-[#7C86FF]" />
            </div>
            <span className="font-medium text-sm">Quick Launch</span>
            <span className="text-xs text-[#90A1B9]">Award star instantly</span>
          </button>

          <Link href="/tasks" className={cn(
            'h-auto py-4 px-4 flex flex-col items-center gap-2 rounded-xl',
            'bg-white/5 border border-white/10 text-white',
            'hover:border-white/10 hover:bg-white/5',
            'transition-all duration-200'
          )}>
            <div className="p-2 rounded-lg bg-[#6366F1]/10">
              <ClipboardList className="h-5 w-5 text-[#7C86FF]" />
            </div>
            <span className="font-medium text-sm">Assign Task</span>
            <span className="text-xs text-[#90A1B9]">Create new mission</span>
          </Link>

          <Link href="/tasks" className={cn(
            'h-auto py-4 px-4 flex flex-col items-center gap-2 rounded-xl',
            'bg-white/5 border border-white/10 text-white',
            'hover:border-white/10 hover:bg-white/5',
            'transition-all duration-200'
          )}>
            <div className={cn(
              'p-2 rounded-lg',
              pendingApprovalsCount > 0 ? 'bg-[#F59E0B]/10' : 'bg-[#314158]/30'
            )}>
              <Plus className={cn(
                'h-5 w-5',
                pendingApprovalsCount > 0 ? 'text-[#F59E0B]' : 'text-[#90A1B9]'
              )} />
            </div>
            <span className="font-medium text-sm">Review Tasks</span>
            <span className="text-xs text-[#90A1B9]">
              {pendingApprovalsCount > 0 ? `${pendingApprovalsCount} pending` : 'No pending'}
            </span>
          </Link>

          <Link href="/teams" className={cn(
            'h-auto py-4 px-4 flex flex-col items-center gap-2 rounded-xl',
            'bg-white/5 border border-white/10 text-white',
            'hover:border-white/10 hover:bg-white/5',
            'transition-all duration-200'
          )}>
            <div className="p-2 rounded-lg bg-[#6366F1]/10">
              <Users className="h-5 w-5 text-[#7C86FF]" />
            </div>
            <span className="font-medium text-sm">Team</span>
            <span className="text-xs text-[#90A1B9]">View members</span>
          </Link>
        </div>
    </div>
  );
}
