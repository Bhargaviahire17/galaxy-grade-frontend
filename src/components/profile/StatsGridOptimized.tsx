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

interface StarCardProps {
  value: number;
  label: string;
  color: string;
  glowColor: string;
  isLoading?: boolean;
}

function StarCard({ value, label, color, glowColor, isLoading }: StarCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-2xl p-5 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border',
        glowColor
      )}
    >
      <div className="flex items-center gap-3">
        <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', color)}>
          <Star className="h-5 w-5 fill-current" />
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
  const stars = stats?.stars;

  const platinumStars = stars?.platinumStars ?? 0;
  const goldStars = stars?.goldStars ?? 0;
  const silverStars = stars?.silverStars ?? 0;
  const totalStars = stars?.totalStars ?? (platinumStars + goldStars + silverStars);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Section Title */}
      <div className="flex items-center gap-2">
        <Star className="h-5 w-5 text-[#FFD700] fill-[#FFD700]" />
        <h2 className="text-lg font-bold text-white font-orbitron">Reward Stars</h2>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StarCard
          value={goldStars}
          label="Gold Stars"
          color="bg-[#FFD700]/10 text-[#FFD700]"
          glowColor="border-[#FFD700]/20 hover:border-[#FFD700]/40"
          isLoading={isLoading}
        />
        <StarCard
          value={silverStars}
          label="Silver Stars"
          color="bg-[#C0C0C0]/10 text-[#C0C0C0]"
          glowColor="border-[#C0C0C0]/20 hover:border-[#C0C0C0]/40"
          isLoading={isLoading}
        />
        <StarCard
          value={platinumStars}
          label="Platinum Stars"
          color="bg-[#E5E4E2]/10 text-[#E5E4E2]"
          glowColor="border-[#E5E4E2]/20 hover:border-[#E5E4E2]/40"
          isLoading={isLoading}
        />
        <StarCard
          value={totalStars}
          label="Total Stars"
          color="bg-[#6366F1]/10 text-[#6366F1]"
          glowColor="border-[#6366F1]/20 hover:border-[#6366F1]/40"
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

export default StatsGridOptimized;
