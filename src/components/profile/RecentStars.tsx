'use client';

import { cn } from '@/lib/utils';
import { Star, Zap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import type { StarAward } from '@/lib/types';

interface RecentStarsProps {
  stars: StarAward[];
  isLoading?: boolean;
  className?: string;
}

export function RecentStars({ stars, isLoading, className }: RecentStarsProps) {
  return (
    <div
      className={cn(
        'relative rounded-2xl p-6 transition-all duration-300',
        'bg-[#0B1120]/80 backdrop-blur-xl border border-[#314158]/50',
        'hover:border-[#6366F1]/30',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-5">
        <Star className="h-5 w-5 text-[#FFD700] fill-[#FFD700]" />
        <h3 className="text-lg font-bold text-white font-orbitron">Recent Stars Earned</h3>
      </div>

      {/* Stars List */}
      <div className="space-y-4">
        {isLoading ? (
          // Loading skeletons
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-[#1E293B]/30">
                <Skeleton className="h-10 w-10 rounded-full bg-[#1E293B]" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48 bg-[#1E293B]" />
                  <Skeleton className="h-3 w-32 bg-[#1E293B]" />
                </div>
              </div>
            ))}
          </>
        ) : stars.length === 0 ? (
          // Empty state
          <div className="text-center py-8">
            <Star className="h-12 w-12 text-[#62748E] mx-auto mb-3" />
            <p className="text-[#90A1B9] font-space-grotesk">No stars earned yet</p>
            <p className="text-[#62748E] text-sm mt-1">Complete quests to earn stars!</p>
          </div>
        ) : (
          // Stars list
          stars.slice(0, 5).map((star) => (
            <div
              key={star.id}
              className={cn(
                'flex items-center gap-4 p-4 rounded-xl transition-all duration-300',
                'bg-[#0B1120]/60 border border-[#314158]/30',
                'hover:border-[#6366F1]/30 hover:bg-[#0B1120]/80'
              )}
            >
              {/* Star Icon */}
              <div
                className={cn(
                  'h-10 w-10 rounded-full flex items-center justify-center shrink-0',
                  star.type === 'gold'
                    ? 'bg-[#FFD700]/10'
                    : star.type === 'platinum'
                      ? 'bg-[#E5E4E2]/10'
                      : 'bg-[#C0C0C0]/10'
                )}
              >
                <Star
                  className={cn(
                    'h-5 w-5',
                    star.type === 'gold'
                      ? 'text-[#FFD700] fill-[#FFD700]'
                      : star.type === 'platinum'
                        ? 'text-[#E5E4E2] fill-[#E5E4E2]'
                        : 'text-[#C0C0C0] fill-[#C0C0C0]'
                  )}
                />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-white font-space-grotesk truncate">
                    {star.reason}
                  </h4>
                </div>
                <p className="text-xs text-[#62748E] font-space-grotesk mt-0.5">Leadership</p>
                <p className="text-xs text-[#90A1B9] font-space-grotesk mt-1">
                  Awarded by {star.from_user?.name || 'Taylor Kim'} • {new Date(star.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', })}
                </p>
              </div>

              {/* XP */}
              <div className="shrink-0 text-right">
                <div className="flex items-center gap-1 text-[#FFD700]">
                  <Zap className="h-3 w-3" />
                  <span className="text-sm font-bold font-orbitron">+50 XP</span>
                </div>
                <p className="text-xs text-[#62748E]">Epic</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
