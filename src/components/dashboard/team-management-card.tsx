'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Users, Inbox, CheckCircle2, PlayCircle, Hourglass, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface TeamManagementData {
  pendingSubmissions: number;
  pendingProposals: number;
  activeTasks: number;
  completedTasks: number;
  totalTasks: number;
}

interface TeamManagementCardProps {
  data: TeamManagementData;
  isLoading: boolean;
}

export function TeamManagementCard({ data, isLoading }: TeamManagementCardProps) {
  if (isLoading) {
    return (
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader><Skeleton className="h-6 w-40 bg-[#1E293B]" /></CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 w-full bg-[#1E293B]" />)}
        </CardContent>
      </Card>
    );
  }

  const totalPending = data.pendingSubmissions + data.pendingProposals;

  const rows = [
    {
      label: 'Pending Submissions',
      value: data.pendingSubmissions,
      icon: Inbox,
      color: 'text-[#F59E0B]',
      bg: 'bg-[#F59E0B]/10',
      border: 'border-[#F59E0B]/20',
      urgent: data.pendingSubmissions > 0,
    },
    {
      label: 'Proposal Requests',
      value: data.pendingProposals,
      icon: Hourglass,
      color: 'text-[#6366F1]',
      bg: 'bg-[#6366F1]/10',
      border: 'border-[#6366F1]/20',
      urgent: false,
    },
    {
      label: 'Active Tasks',
      value: data.activeTasks,
      icon: PlayCircle,
      color: 'text-[#22C55E]',
      bg: 'bg-[#22C55E]/10',
      border: 'border-[#22C55E]/20',
      urgent: false,
    },
    {
      label: 'Completed Tasks',
      value: data.completedTasks,
      icon: CheckCircle2,
      color: 'text-[#7C86FF]',
      bg: 'bg-[#7C86FF]/10',
      border: 'border-[#7C86FF]/20',
      urgent: false,
    },
  ];

  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/30">
              <Users className="h-5 w-5 text-[#F59E0B]" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-white font-orbitron">Team Management</CardTitle>
              <p className="text-sm text-[#90A1B9] mt-0.5">Your team's task activity</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {totalPending > 0 && (
              <Badge className="bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/30 animate-pulse">
                <AlertCircle className="h-3 w-3 mr-1" />
                {totalPending} pending
              </Badge>
            )}
            <Link href="/tasks" className="text-xs text-[#6366F1] hover:text-[#7C86FF] transition-colors">
              View all →
            </Link>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {rows.map(({ label, value, icon: Icon, color, bg, border, urgent }) => (
          <div
            key={label}
            className={cn(
              'flex items-center justify-between p-3 rounded-xl border',
              'bg-[#1E293B]/40 hover:bg-[#1E293B]/70 transition-colors',
              border,
              urgent && 'ring-1 ring-[#F59E0B]/30'
            )}
          >
            <div className="flex items-center gap-3">
              <div className={cn('p-1.5 rounded-lg', bg)}>
                <Icon className={cn('h-4 w-4', color)} />
              </div>
              <span className="text-sm text-[#90A1B9]">{label}</span>
            </div>
            <span className={cn('text-lg font-bold font-orbitron', color)}>
              {value}
            </span>
          </div>
        ))}

        <div className="pt-2 border-t border-[#314158]/30 flex items-center justify-between px-1">
          <span className="text-xs text-[#62748E]">Total team tasks</span>
          <span className="text-sm font-semibold text-white">{data.totalTasks}</span>
        </div>
      </CardContent>
    </Card>
  );
}
