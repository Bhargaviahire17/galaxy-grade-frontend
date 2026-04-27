'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { TopThree } from '@/components/leaderboard/TopThree';
import { LeaderboardList } from '@/components/leaderboard/LeaderboardList';
import { FilterTabs } from '@/components/leaderboard/FilterTabs';
import { GalaxyBackground } from '@/components/ui/GalaxyBackground';
import { Trophy, Star, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LeaderboardRange } from '@/services/leaderboard.service';

// Map UI tab values to API range values
const tabToRange: Record<'all_time' | 'quarter' | 'month', LeaderboardRange> = {
  'all_time': 'all',
  'quarter': 'quarter',
  'month': 'month',
};

// Current user rank display component
function CurrentUserRank({ rank }: { rank?: number }) {
  if (!rank) return null;
  
  return (
    <div className="flex items-center justify-center gap-2 mt-4 text-[#90A1B9]">
      <Star className="w-4 h-4 text-[#6366F1]" />
      <span className="font-space-grotesk text-sm">
        Your rank: <span className="text-white font-bold font-orbitron">#{rank}</span>
      </span>
    </div>
  );
}

export default function ConstellationPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'all_time' | 'quarter' | 'month'>('all_time');

  // Fetch dynamic leaderboard data from API with auto-refresh
  const { data: leaderboard, loading: isLoading, error } = useLeaderboard({
    range: tabToRange[activeTab],
    autoRefresh: true,
    refreshInterval: 15000, // 15 seconds
  });

  // Split into top 3 and rest
  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  return (
    <div>
      {/* Galaxy Background */}
      <GalaxyBackground />

      {/* Main Content */}
      <div className="relative z-10 p-6 lg:p-10">
        {/* Page Header */}
        <div className="text-center mb-8 space-y-2">
          <div className="flex items-center justify-center gap-3">
            <Trophy className="w-8 h-8 text-[#FFD700]" />
            <h1 className="text-3xl md:text-4xl font-bold text-white font-orbitron tracking-wide">
              Constellation Leaderboard
            </h1>
          </div>
          <p className="text-[#90A1B9] font-space-grotesk text-lg">
            Where stars shine brightest in the Apptware Galaxy
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-8">
          <FilterTabs activeTab={activeTab} onChange={setActiveTab} />
        </div>

        {/* Leaderboard Content */}
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Loading State */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="w-10 h-10 text-[#6366F1] animate-spin mb-4" />
              <p className="text-[#90A1B9] font-space-grotesk">Loading constellation data...</p>
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
                <Star className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Failed to load leaderboard</h3>
              <p className="text-[#90A1B9] font-space-grotesk text-sm max-w-md">{error}</p>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !error && leaderboard.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-[#6366F1]/10 flex items-center justify-center mb-4">
                <Trophy className="w-8 h-8 text-[#6366F1]" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No data available</h3>
              <p className="text-[#90A1B9] font-space-grotesk text-sm">
                Start earning XP to appear on the leaderboard!
              </p>
            </div>
          )}

          {/* Top 3 Podium */}
          {!isLoading && !error && top3.length > 0 && (
            <TopThree entries={top3} />
          )}

          {/* Current User Rank (for employees) */}
          {!isLoading && !error && (
            <CurrentUserRank rank={user?.xp ? undefined : undefined} />
          )}

          {/* Remaining Leaderboard List */}
          {!isLoading && !error && rest.length > 0 && (
            <LeaderboardList entries={rest} currentUserId={user?.id} />
          )}
        </div>
      </div>
    </div>
  );
}
