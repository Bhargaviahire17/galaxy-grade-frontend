'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { 
  ClipboardList,
  Clock,
  PlayCircle,
  CheckCircle2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MappedTaskStats } from '@/hooks/useEmployeeDashboard';

interface TaskOverviewProps {
  stats: MappedTaskStats | null;
  isLoading?: boolean;
}

const taskCategories = [
  { 
    key: 'total' as const, 
    label: 'Total', 
    icon: ClipboardList, 
    color: 'text-[#6366F1]', 
    bg: 'bg-[#6366F1]/10',
    borderColor: 'border-[#6366F1]/20'
  },
  { 
    key: 'pending' as const, 
    label: 'Pending', 
    icon: Clock, 
    color: 'text-[#F59E0B]', 
    bg: 'bg-[#F59E0B]/10',
    borderColor: 'border-[#F59E0B]/20'
  },
  { 
    key: 'inProgress' as const, 
    label: 'In Progress', 
    icon: PlayCircle, 
    color: 'text-[#7C86FF]', 
    bg: 'bg-[#7C86FF]/10',
    borderColor: 'border-[#7C86FF]/20'
  },
  { 
    key: 'completed' as const, 
    label: 'Completed', 
    icon: CheckCircle2, 
    color: 'text-[#22C55E]', 
    bg: 'bg-[#22C55E]/10',
    borderColor: 'border-[#22C55E]/20'
  },
];

export function TaskOverview({ stats, isLoading = false }: TaskOverviewProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
        <CardHeader>
          <div className="h-6 w-32 bg-[#1E293B] rounded animate-pulse" />
          <div className="h-4 w-48 bg-[#1E293B] rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#1E293B]/30">
                <div className="h-10 w-10 rounded-lg bg-[#1E293B] animate-pulse" />
                <div>
                  <div className="h-6 w-8 bg-[#1E293B] rounded animate-pulse mb-1" />
                  <div className="h-3 w-16 bg-[#1E293B] rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.6 }}
    >
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg font-semibold text-white">
                Task Overview
              </CardTitle>
              <p className="text-sm text-[#90A1B9]">
                Summary of your task assignments
              </p>
            </div>
            <Link href="/tasks">
              <Badge 
                variant="outline" 
                className="cursor-pointer hover:bg-[#6366F1]/10 hover:text-[#6366F1] hover:border-[#6366F1]/30 transition-colors"
              >
                View All
                <ArrowRight className="h-3 w-3 ml-1" />
              </Badge>
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {taskCategories.map((category, index) => {
              const Icon = category.icon;
              const value = stats?.[category.key] || 0;
              
              return (
                <motion.div
                  key={category.key}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.7 + index * 0.1 }}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border transition-all cursor-default',
                    'bg-[#1E293B]/30 border-white/5',
                    'hover:' + category.bg,
                    'hover:' + category.borderColor
                  )}
                >
                  <div className={cn('p-2.5 rounded-lg', category.bg)}>
                    <Icon className={cn('h-5 w-5', category.color)} />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white font-orbitron">
                      {value}
                    </p>
                    <p className="text-xs text-[#62748E]">{category.label}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>


          {/* Additional Stats */}
          {(stats?.overdue || stats?.highPriority) && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-3">
                {stats?.overdue > 0 && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EF4444]/10 border border-[#EF4444]/20">
                    <AlertCircle className="h-4 w-4 text-[#EF4444]" />
                    <span className="text-sm text-[#EF4444]">
                      {stats.overdue} overdue
                    </span>
                  </div>
                )}
                {stats?.highPriority > 0 && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F59E0B]/10 border border-[#F59E0B]/20">
                    <AlertCircle className="h-4 w-4 text-[#F59E0B]" />
                    <span className="text-sm text-[#F59E0B]">
                      {stats.highPriority} high priority
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default TaskOverview;
