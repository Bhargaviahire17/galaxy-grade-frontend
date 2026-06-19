'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth.store';
import { useHeadDashboard } from '@/hooks/useHeadDashboard';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { TopExplorers } from '@/components/dashboard/top-explorers';
import { AccessDenied } from '@/components/auth/access-denied';
import { HeadDashboardSkeleton } from '@/components/dashboard/head/head-dashboard-skeleton';
import { AsyncBoundary } from '@/components/ui/async-boundary';
import useSWR from 'swr';
import { starsApi } from '@/lib/api/stars';
import { STAR_CAPACITY_KEY } from '@/components/dashboard/star-capacity-card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  TrendingUp, Star,
  Zap, Building2, Sparkles, CheckSquare, Shield,
  Award, UserPlus,
} from 'lucide-react';

import { formatDistanceToNow } from 'date-fns';

const CARD_BASE = 'relative rounded-2xl border border-[#6366F1]/30 bg-[#0B1120]/80 backdrop-blur-xl overflow-hidden transition-all duration-300 hover:border-[#6366F1]/60 hover:shadow-[0_0_40px_rgba(99,102,241,0.2)]';
import { cn } from '@/lib/utils';
import type { HeadDashboardData } from '@/hooks/useHeadDashboard';
import type { LeaderboardEntry } from '@/lib/types';

export function HeadDashboard() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useHeadDashboard();

  if (user && !['HEAD', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return (
      <AccessDenied
        title="Unauthorized Access"
        description="You do not have the clearance levels required to access Company Oversight."
      />
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader pageTitle="Company Oversight" />
      <AsyncBoundary
        loading={loading}
        error={error}
        data={data}
        onRetry={refetch}
        skeleton={<HeadDashboardSkeleton />}
      >
        {(safeData) => <HeadDashboardContent data={safeData} currentUserId={user?.id} />}
      </AsyncBoundary>
    </div>
  );
}

// ─── HEAD Star Usage Card ─────────────────────────────────────────────────────

const HEAD_STAR_META = {
  PLATINUM: { label: 'Platinum', color: '#C27AFF', glow: 'rgba(194,122,255,0.4)',  track: 'rgba(194,122,255,0.08)' },
  GOLD:     { label: 'Gold',     color: '#F59E0B', glow: 'rgba(245,158,11,0.4)',   track: 'rgba(245,158,11,0.08)'  },
  SILVER:   { label: 'Silver',   color: '#90A1B9', glow: 'rgba(144,161,185,0.35)', track: 'rgba(144,161,185,0.06)' },
} as const;
type HeadStarKey = keyof typeof HEAD_STAR_META;

function HeadStarUsageCard() {
  const { data: res, isLoading } = useSWR(
    STAR_CAPACITY_KEY,
    () => starsApi.getMyQuota(),
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );
  const quota = res?.data?.quota;
  const types = quota ? (['PLATINUM', 'GOLD', 'SILVER'] as HeadStarKey[]).filter(t => quota[t]) : [];

  return (
    <div className="relative rounded-2xl border border-[#6366F1]/30 bg-[#0B1120]/80 backdrop-blur-xl overflow-hidden p-6 flex flex-col gap-5 transition-all duration-300 hover:border-[#6366F1]/60 hover:shadow-[0_0_40px_rgba(99,102,241,0.2)]">
      {/* ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1]/8 via-transparent to-[#C27AFF]/5 pointer-events-none" />

      {/* header */}
      <div className="flex items-center justify-between relative">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#C27AFF] shadow-[0_0_20px_rgba(99,102,241,0.4)] shrink-0">
            <Star className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white font-orbitron tracking-wide">Star Allocation</p>
            <p className="text-xs text-[#62748E] mt-0.5">Monthly quota usage</p>
          </div>
        </div>
        <span className="text-[10px] uppercase tracking-widest text-[#6366F1] border border-[#6366F1]/30 bg-[#6366F1]/10 px-2 py-1 rounded-full font-medium">
          Live
        </span>
      </div>

      {/* bars */}
      <div className="relative space-y-4">
        {isLoading ? (
          [1, 2, 3].map(i => <Skeleton key={i} className="h-10 bg-[#1E293B] rounded-xl" />)
        ) : types.length === 0 ? (
          <p className="text-sm text-[#62748E] text-center py-4">No quota assigned</p>
        ) : (
          types.map(type => {
            const { label, color, glow, track } = HEAD_STAR_META[type];
            const { used, limit } = quota![type];
            const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
            const isNear = pct >= 80;
            return (
              <div key={type} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${glow}` }} />
                    <span className="text-xs font-medium font-orbitron" style={{ color }}>{label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={cn('text-xs font-medium', isNear ? 'text-amber-400' : 'text-[#62748E]')}>
                      {pct}%
                    </span>
                    <span className="text-xs text-[#62748E] font-orbitron">{used}<span className="text-[#314158]">/{limit}</span></span>
                  </div>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: track }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${glow}` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Quick Action Card ────────────────────────────────────────────────────────

function ActionCard({
  icon: Icon, title, sub, onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  sub: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(139,92,246,0.2)] transition-all duration-300 cursor-pointer p-6 flex flex-col items-center justify-center text-center w-full gap-2"
    >
      <div className="p-2 rounded-lg bg-[#6366F1]/10">
        <Icon className="h-5 w-5 text-[#7C86FF]" />
      </div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="text-xs text-white/50">{sub}</p>
    </button>
  );
}

// ─── Activity Icon Map ────────────────────────────────────────────────────────

const activityMeta: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  star_given:     { icon: Star,        color: 'text-[#7C86FF]', bg: 'bg-[#7C86FF]/10' },
  star_received:  { icon: Star,        color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' },
  task_completed: { icon: CheckSquare, color: 'text-[#10B981]', bg: 'bg-[#10B981]/10' },
  level_up:       { icon: TrendingUp,  color: 'text-[#C27AFF]', bg: 'bg-[#C27AFF]/10' },
  user_joined:    { icon: UserPlus,    color: 'text-[#06B6D4]', bg: 'bg-[#06B6D4]/10' },
  achievement:    { icon: Award,       color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10' },
};

// ─── Main Content ─────────────────────────────────────────────────────────────

function HeadDashboardContent({ data, currentUserId }: { data: HeadDashboardData; currentUserId?: string }) {
  const router = useRouter();

  // Leaderboard entries
  const leaderboard: LeaderboardEntry[] = data.topPerformers.map((p, i) => ({
    rank: i + 1,
    user: {
      id: p.id, name: p.name || 'Unknown', email: p.email || '',
      role: 'EMPLOYEE', tenantId: '', isActive: true, isFirstLogin: false,
      avatar_url: p.avatar_url, grade: 'Nebula', level: p.level || 1,
      total_stars: p.stars_received || 0,
    },
    xp: p.xp ?? p.progress?.totalXP ?? 0,
    level: p.level || 1,
    tasks_completed: p.tasks_completed || 0,
  }));

  return (
    <div className="space-y-6">

      {/* ── Hero Row: Star Allocation (left) + Quick Actions (right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <HeadStarUsageCard />

        <div className={cn(CARD_BASE, 'p-6 flex flex-col gap-4')}>
          <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1]/5 via-transparent to-[#7C86FF]/5 pointer-events-none" />
          <div className="flex items-center justify-between relative">
            <h3 className="text-sm font-semibold text-white font-orbitron tracking-wide">Quick Actions</h3>
            <Zap className="h-4 w-4 text-[#7C86FF]" />
          </div>
          <div className="grid grid-cols-2 gap-3 flex-1 relative">
            <ActionCard icon={Building2} title="View Organization" sub="Browse team structure"       onClick={() => router.push('/organization')} />
            <ActionCard icon={Shield}    title="View Limits"        sub="Check star quotas and usage" onClick={() => router.push('/command-center')} />
          </div>
        </div>
      </div>

      {/* ── Recent Activity (full width) ── */}
      <div className={cn(CARD_BASE)}>
        <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1]/5 via-transparent to-[#C27AFF]/5 pointer-events-none" />
        <div className="relative flex items-center justify-between px-6 pt-5 pb-3">
          <h3 className="text-base font-orbitron font-semibold flex items-center gap-2 text-white">
            <Sparkles className="h-4 w-4 text-[#6366F1]" />
            Recent Activity
          </h3>
          <button
            onClick={() => router.push('/notifications')}
            className="text-sm font-medium text-white/60 hover:text-white flex items-center gap-1 transition-all duration-300 group"
          >
            View all
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
        <ScrollArea className="h-72 px-5 pb-4 relative">
          {data.recentActivity.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-56 text-center gap-2">
              <Sparkles className="h-8 w-8 text-[#314158]" />
              <p className="text-sm text-[#62748E]">No activity yet — start assigning stars 🚀</p>
            </div>
          ) : (
            <div className="space-y-1">
              {data.recentActivity.map((item) => {
                const meta = activityMeta[item.type] ?? activityMeta.achievement;
                const Icon = meta.icon;
                return (
                  <div key={item.id} className="flex items-center gap-3 py-2 px-2 rounded-lg hover:bg-[#1E293B]/40 transition-colors">
                    <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', meta.bg)}>
                      <Icon className={cn('h-4 w-4', meta.color)} />
                    </div>
                    <span className="flex-1 text-sm text-[#90A1B9] leading-snug">{item.message}</span>
                    <span className="text-xs text-white/30 shrink-0">
                      {formatDistanceToNow(new Date(item.time), { addSuffix: true })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* ── Top Explorers ── */}
      <TopExplorers entries={leaderboard} currentUserId={currentUserId} isLoading={false} />
    </div>
  );
}
