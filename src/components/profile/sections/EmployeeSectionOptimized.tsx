'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Clock, CheckCircle2, XCircle, AlertCircle, RotateCcw, Send } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { UnifiedProfileResponse } from '@/services/profile.service';

interface EmployeeSectionOptimizedProps {
  stats: UnifiedProfileResponse['stats'] | null;
}

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  isLoading?: boolean;
}

function StatCard({ title, value, icon: Icon, color, isLoading }: StatCardProps) {
  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', color)}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            {isLoading ? (
              <Skeleton className="h-6 w-12 bg-[#1E293B]" />
            ) : (
              <p className="text-xl font-bold text-white font-orbitron">{value}</p>
            )}
            <p className="text-xs text-[#62748E] font-space-grotesk">{title}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function EmployeeSectionOptimized({ stats }: EmployeeSectionOptimizedProps) {
  const tasks = stats?.tasks;
  const taskDetails = stats?.taskDetails;
  const isLoading = !stats;

  return (
    <div className="space-y-4">
      {/* Section Title */}
      <div className="flex items-center gap-2">
        <Target className="h-5 w-5 text-[#6366F1]" />
        <h2 className="text-lg font-bold text-white font-orbitron">Task Analytics</h2>
      </div>

      {/* Task Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
          title="Total Tasks" 
          value={tasks?.total ?? 0} 
          icon={Target} 
          color="bg-[#6366F1]/10 text-[#6366F1]" 
          isLoading={isLoading} 
        />
        <StatCard 
          title="Assigned" 
          value={tasks?.pending ?? 0} 
          icon={AlertCircle} 
          color="bg-[#F59E0B]/10 text-[#F59E0B]" 
          isLoading={isLoading} 
        />
        <StatCard 
          title="In Progress" 
          value={tasks?.inProgress ?? 0} 
          icon={Clock} 
          color="bg-[#3B82F6]/10 text-[#3B82F6]" 
          isLoading={isLoading} 
        />
        <StatCard 
          title="Submitted" 
          value={tasks?.submitted ?? 0} 
          icon={Send} 
          color="bg-[#8B5CF6]/10 text-[#8B5CF6]" 
          isLoading={isLoading} 
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard 
          title="Completed" 
          value={tasks?.completed ?? 0} 
          icon={CheckCircle2} 
          color="bg-[#10B981]/10 text-[#10B981]" 
          isLoading={isLoading} 
        />
        <StatCard 
          title="Revision" 
          value={tasks?.revision ?? 0} 
          icon={RotateCcw} 
          color="bg-[#F97316]/10 text-[#F97316]" 
          isLoading={isLoading} 
        />
        <StatCard 
          title="Rejected" 
          value={tasks?.rejected ?? 0} 
          icon={XCircle} 
          color="bg-[#EF4444]/10 text-[#EF4444]" 
          isLoading={isLoading} 
        />
      </div>

      {/* Overdue Warning (if exists) */}
      {taskDetails && taskDetails.overdue > 0 && (
        <Card className="glass-card rounded-2xl border-[#EF4444]/30 bg-[#EF4444]/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-[#EF4444]" />
              <div>
                <p className="text-sm font-bold text-[#EF4444] font-orbitron">
                  {taskDetails.overdue} Overdue Task{taskDetails.overdue > 1 ? 's' : ''}
                </p>
                <p className="text-xs text-[#90A1B9]">Please review and complete pending tasks</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default EmployeeSectionOptimized;
