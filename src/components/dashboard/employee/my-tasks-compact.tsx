'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardList, Clock, Calendar, ArrowRight, Rocket } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { MappedTaskStats } from '@/hooks/useEmployeeDashboard';

interface MyTasksCompactProps {
  stats: MappedTaskStats | null;
  isLoading?: boolean;
}

export function MyTasksCompact({ stats, isLoading = false }: MyTasksCompactProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
        <CardHeader><div className="h-6 w-32 bg-[#1E293B] rounded animate-pulse" /></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map(i => <div key={i} className="h-16 bg-[#1E293B] rounded-xl animate-pulse" />)}
          </div>
          <div className="h-10 bg-[#1E293B] rounded-xl animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  const hasNoTasks = !stats || stats.total === 0;

  const items = [
    { label: 'Assigned', value: stats?.total ?? 0, icon: ClipboardList, color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10' },
    { label: 'Pending', value: stats?.pending ?? 0, icon: Clock, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' },
    { label: 'Due Today', value: stats?.dueToday ?? 0, icon: Calendar, color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/10' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
    >
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#6366F1]" />
            My Tasks
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {hasNoTasks ? (
            <div className="flex flex-col items-center py-6 text-center gap-2">
              <Rocket className="h-8 w-8 text-[#6366F1]" />
              <p className="text-sm font-medium text-white">No tasks assigned yet 🚀</p>
              <p className="text-xs text-[#62748E]">Check back later or explore quests</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {items.map(({ label, value, icon: Icon, color, bg }) => (
                <div key={label} className={cn('flex flex-col items-center gap-1.5 p-3 rounded-xl', bg)}>
                  <Icon className={cn('h-4 w-4', color)} />
                  <span className={cn('text-xl font-bold font-orbitron', color)}>{value}</span>
                  <span className="text-xs text-[#90A1B9]">{label}</span>
                </div>
              ))}
            </div>
          )}

          <Link href="/tasks">
            <button className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg text-sm font-medium tracking-wide text-white bg-gradient-to-r from-[#7C5CFF] to-[#5B3DF5] hover:from-[#6B4EFF] hover:to-[#4C2EF0] transition-all duration-200 shadow-md shadow-[#7C5CFF]/20 hover:shadow-[#7C5CFF]/30 active:scale-[0.97]">
              GO TO MY TASKS
              <ArrowRight className="h-4 w-4" />
            </button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}
