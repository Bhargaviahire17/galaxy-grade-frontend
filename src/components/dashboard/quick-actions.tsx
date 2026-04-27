'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Zap, Rocket, ClipboardList, Users } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface QuickActionsProps {
  onQuickLaunch: () => void;
  pendingApprovalsCount: number;
}

export function QuickActions({ onQuickLaunch, pendingApprovalsCount }: QuickActionsProps) {
  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white font-[family-name:var(--font-orbitron)]">
            Quick Actions
          </h3>
          <Rocket className="h-5 w-5 text-[#7C86FF]" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={onQuickLaunch}
            className={cn(
              'h-auto py-4 px-4 flex flex-col items-center gap-2',
              'bg-gradient-to-r from-[#6366F1] to-[#C27AFF]',
              'hover:from-[#5558E0] hover:to-[#B366F0]',
              'text-white shadow-lg shadow-[#6366F1]/25',
              'hover:shadow-xl hover:shadow-[#6366F1]/30',
              'transition-all duration-300'
            )}
          >
            <div className="p-2 rounded-lg bg-white/20">
              <Zap className="h-5 w-5" />
            </div>
            <span className="font-medium">Quick Launch</span>
            <span className="text-xs text-white/70">Award star instantly</span>
          </Button>

          <Link href="/tasks">
            <Button
              variant="outline"
              className={cn(
                'h-auto py-4 px-4 flex flex-col items-center gap-2 w-full',
                'border-[#314158] text-white hover:bg-[#1E293B]',
                'hover:border-[#6366F1]/50 transition-all duration-300'
              )}
            >
              <div className="p-2 rounded-lg bg-[#6366F1]/10">
                <ClipboardList className="h-5 w-5 text-[#7C86FF]" />
              </div>
              <span className="font-medium">Assign Task</span>
              <span className="text-xs text-[#90A1B9]">Create new mission</span>
            </Button>
          </Link>

          <Link href="/tasks">
            <Button
              variant="outline"
              className={cn(
                'h-auto py-4 px-4 flex flex-col items-center gap-2 w-full',
                'border-[#314158] text-white hover:bg-[#1E293B]',
                'hover:border-[#6366F1]/50 transition-all duration-300'
              )}
            >
              <div className={cn(
                'p-2 rounded-lg',
                pendingApprovalsCount > 0 ? 'bg-[#F59E0B]/10' : 'bg-[#314158]/30'
              )}>
                <Plus className={cn(
                  'h-5 w-5',
                  pendingApprovalsCount > 0 ? 'text-[#F59E0B]' : 'text-[#90A1B9]'
                )} />
              </div>
              <span className="font-medium">Review Tasks</span>
              <span className="text-xs text-[#90A1B9]">
                {pendingApprovalsCount > 0 ? `${pendingApprovalsCount} pending` : 'No pending'}
              </span>
            </Button>
          </Link>

          <Link href="/teams">
            <Button
              variant="outline"
              className={cn(
                'h-auto py-4 px-4 flex flex-col items-center gap-2 w-full',
                'border-[#314158] text-white hover:bg-[#1E293B]',
                'hover:border-[#6366F1]/50 transition-all duration-300'
              )}
            >
              <div className="p-2 rounded-lg bg-[#6366F1]/10">
                <Users className="h-5 w-5 text-[#7C86FF]" />
              </div>
              <span className="font-medium">Team</span>
              <span className="text-xs text-[#90A1B9]">View members</span>
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
