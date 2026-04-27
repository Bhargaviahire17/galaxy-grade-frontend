'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProgressBar } from '@/components/leaderboard/ProgressBar';
import { Zap, Target, Star, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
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
  const level = stats?.level;
  const stars = stats?.stars;

  const isLoading = !stats;

  return (
    <div className="space-y-4">
      {/* Task Stats — from API */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Tasks" value={tasks?.total ?? 0} icon={Target} color="bg-[#6366F1]/10 text-[#6366F1]" isLoading={isLoading} />
        <StatCard title="In Progress" value={tasks?.inProgress ?? 0} icon={Clock} color="bg-[#3B82F6]/10 text-[#3B82F6]" isLoading={isLoading} />
        <StatCard title="Completed" value={tasks?.completed ?? 0} icon={CheckCircle2} color="bg-[#10B981]/10 text-[#10B981]" isLoading={isLoading} />
        <StatCard title="Overdue" value={taskDetails?.overdue ?? 0} icon={AlertCircle} color="bg-[#EF4444]/10 text-[#EF4444]" isLoading={isLoading} />
      </div>

      {/* XP Progress & Stars — from API */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="glass-card rounded-2xl border-[#314158]/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#FFD700]" />
              XP Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full bg-[#1E293B]" />
                <Skeleton className="h-2 w-full bg-[#1E293B]" />
              </div>
            ) : (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-[#90A1B9]">Level {level?.level ?? 1}</span>
                  <span className="text-white font-bold">{(level?.progress ?? 0).toFixed(0)}%</span>
                </div>
                <ProgressBar progress={level?.progress ?? 0} />
                <div className="flex justify-between text-xs text-[#62748E]">
                  <span>{(level?.xp ?? 0).toLocaleString()} XP</span>
                  <span>{(level?.xpToNext ?? 0).toLocaleString()} XP to next</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card rounded-2xl border-[#314158]/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
              <Star className="h-4 w-4 text-[#FFD700] fill-[#FFD700]" />
              Stars
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 bg-[#1E293B]" />)}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-xl bg-[#FFD700]/5 border border-[#FFD700]/20">
                  <p className="text-xl font-bold text-[#FFD700] font-orbitron">{stars?.goldStars ?? 0}</p>
                  <p className="text-xs text-[#62748E]">Gold</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-[#C0C0C0]/5 border border-[#C0C0C0]/20">
                  <p className="text-xl font-bold text-[#C0C0C0] font-orbitron">{stars?.silverStars ?? 0}</p>
                  <p className="text-xs text-[#62748E]">Silver</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-[#E5E4E2]/5 border border-[#E5E4E2]/20">
                  <p className="text-xl font-bold text-[#E5E4E2] font-orbitron">{stars?.platinumStars ?? 0}</p>
                  <p className="text-xs text-[#62748E]">Platinum</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default EmployeeSectionOptimized;
