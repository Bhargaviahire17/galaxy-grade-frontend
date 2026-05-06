'use client';

import { Rocket, ClipboardList, Users, ListTodo } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface QuickActionsProps {
  pendingApprovalsCount?: number;
}

const actionBtn = cn(
  'h-auto py-4 px-4 flex flex-col items-center gap-2 rounded-xl',
  'bg-[#0B1120]/80 border border-[#314158]/60 text-white',
  'hover:bg-gradient-to-br hover:from-[#6366F1]/20 hover:to-[#7C86FF]/10',
  'hover:border-[#6366F1]/50 hover:shadow-[0_0_30px_rgba(99,102,241,0.25)]',
  'transition-all duration-300 cursor-pointer'
);

export function QuickActions({ pendingApprovalsCount = 0 }: QuickActionsProps) {
  const router = useRouter();

  return (
    <div className="bg-[#0B1120]/60 border border-[#314158]/60 backdrop-blur-sm rounded-xl p-6 transition-all duration-500 hover:border-[#6366F1]/40 hover:shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_100px_rgba(99,102,241,0.2)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white font-[family-name:var(--font-orbitron)]">
          Quick Actions
        </h3>
        <Rocket className="h-5 w-5 text-[#7C86FF]" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {/* 1. Create Task */}
        <button
          onClick={() => router.push('/quest-log?create=true')}
          className={actionBtn}
        >
          <div className="p-2 rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/30">
            <ClipboardList className="h-5 w-5 text-[#22C55E]" />
          </div>
          <span className="font-medium text-sm">Create Task</span>
          <span className="text-xs text-[#90A1B9]">Create new mission</span>
        </button>

        {/* 2. View Tasks */}
        <button
          onClick={() => router.push('/quest-log')}
          className={actionBtn}
        >
          <div className="p-2 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/30">
            <ListTodo className="h-5 w-5 text-[#7C86FF]" />
          </div>
          <span className="font-medium text-sm">View Tasks</span>
          <span className="text-xs text-[#90A1B9]">Review team missions</span>
        </button>

        {/* 3. Team */}
        <Link href="/teams" className={actionBtn}>
          <div className="p-2 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/30">
            <Users className="h-5 w-5 text-[#F59E0B]" />
          </div>
          <span className="font-medium text-sm">Team</span>
          <span className="text-xs text-[#90A1B9]">View members</span>
          {pendingApprovalsCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 bg-[#F59E0B] text-[#0B1120] text-xs font-bold rounded-full flex items-center justify-center">
              {pendingApprovalsCount}
            </span>
          )}
        </Link>
      </div>
    </div>
  );
}
