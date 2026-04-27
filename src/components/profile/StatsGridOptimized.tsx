'use client';

import { cn } from '@/lib/utils';
import { Star } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import type { UnifiedProfileResponse } from '@/services/profile.service';

interface StatsGridOptimizedProps {
  stats: UnifiedProfileResponse['stats'] | null;
  isLoading?: boolean;
  className?: string;
}

interface StatCardProps {
  icon: typeof Star;
  iconColor: string;
  value: number;
  label: string;
  isLoading?: boolean;
}

function StatCard({ icon: Icon, iconColor, value, label, isLoading }: StatCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-2xl p-5 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border border-[#314158]/50',
        'hover:border-[#6366F1]/30'
      )}
    >
      <div className="flex items-center gap-3">
        <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', iconColor)}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          {isLoading ? (
            <Skeleton className="h-7 w-12 bg-[#1E293B]" />
          ) : (
            <p className="text-2xl font-bold text-white font-orbitron">{value}</p>
          )}
          <p className="text-sm text-[#62748E] font-space-grotesk">{label}</p>
        </div>
      </div>
    </div>
  );
}

export function StatsGridOptimized({ stats, isLoading, className }: StatsGridOptimizedProps) {
  // Get data from unified stats - NO hardcoded values
  const stars = stats?.stars;
  
  const platinumStars = stars?.platinumStars ?? 0;
  const goldStars = stars?.goldStars ?? 0;
  const silverStars = stars?.silverStars ?? 0;
  const totalStars = stars?.totalStars ?? (platinumStars + goldStars + silverStars);

  return (
    <div className={cn('grid grid-cols-2 lg:grid-cols-4 gap-4', className)}>
      <StatCard
        icon={Star}
        iconColor="bg-[#E5E4E2]/10 text-[#E5E4E2]"
        value={platinumStars}
        label="Platinum Stars"
        isLoading={isLoading}
      />
      <StatCard
        icon={Star}
        iconColor="bg-[#FFD700]/10 text-[#FFD700]"
        value={goldStars}
        label="Gold Stars"
        isLoading={isLoading}
      />
      <StatCard
        icon={Star}
        iconColor="bg-[#C0C0C0]/10 text-[#C0C0C0]"
        value={silverStars}
        label="Silver Stars"
        isLoading={isLoading}
      />
      <StatCard
        icon={Star}
        iconColor="bg-[#6366F1]/10 text-[#6366F1]"
        value={totalStars}
        label="Total Stars"
        isLoading={isLoading}
      />
    </div>
  );
}

export default StatsGridOptimized;
