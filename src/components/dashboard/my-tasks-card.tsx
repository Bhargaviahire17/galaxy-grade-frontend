'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ClipboardCheck, PlayCircle, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface MyTasksData {
  active: number;
  pendingReview: number;
  due: number;
  completed: number;
  total: number;
}

interface MyTasksCardProps {
  data: MyTasksData;
  isLoading: boolean;
}

const rows = [
  { key: 'active' as const, label: 'Active Tasks', icon: PlayCircle, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10', border: 'border-[#F59E0B]/20' },
  { key: 'pendingReview' as const, label: 'Pending Review', icon: Clock, color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10', border: 'border-[#6366F1]/20' },
  { key: 'due' as const, label: 'Due Soon', icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/20' },
  { key: 'completed' as const, label: 'Completed', icon: CheckCircle2, color: 'text-[#22C55E]', bg: 'bg-[#22C55E]/10', border: 'border-[#22C55E]/20' },
];

export function MyTasksCard({ data, isLoading }: MyTasksCardProps) {
  if (isLoading) {
    return (
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader><Skeleton className="h-6 w-32 bg-[#1E293B]" /></CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 w-full bg-[#1E293B]" />)}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/30">
              <ClipboardCheck className="h-5 w-5 text-[#7C86FF]" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-white font-orbitron">My Tasks</CardTitle>
              <p className="text-sm text-[#90A1B9] mt-0.5">Tasks assigned to you</p>
            </div>
          </div>
          <Link href="/tasks" className="text-xs text-[#6366F1] hover:text-[#7C86FF] transition-colors">
            View all →
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {rows.map(({ key, label, icon: Icon, color, bg, border }) => (
          <div
            key={key}
            className={cn(
              'flex items-center justify-between p-3 rounded-xl border',
              'bg-[#1E293B]/40 hover:bg-[#1E293B]/70 transition-colors',
              border
            )}
          >
            <div className="flex items-center gap-3">
              <div className={cn('p-1.5 rounded-lg', bg)}>
                <Icon className={cn('h-4 w-4', color)} />
              </div>
              <span className="text-sm text-[#90A1B9]">{label}</span>
            </div>
            <span className={cn('text-lg font-bold font-orbitron', color)}>
              {data[key]}
            </span>
          </div>
        ))}

        <div className="pt-2 border-t border-[#314158]/30 flex items-center justify-between px-1">
          <span className="text-xs text-[#62748E]">Total assigned</span>
          <span className="text-sm font-semibold text-white">{data.total}</span>
        </div>
      </CardContent>
    </Card>
  );
}
