'use client';

import useSWR from 'swr';
import { starsApi } from '@/lib/api/stars';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export const STAR_CAPACITY_KEY = 'star-quota';

const STAR_META = {
  PLATINUM: { label: 'Platinum', color: '#C27AFF', glow: 'rgba(194,122,255,0.35)' },
  GOLD:     { label: 'Gold',     color: '#F59E0B', glow: 'rgba(245,158,11,0.35)' },
  SILVER:   { label: 'Silver',   color: '#90A1B9', glow: 'rgba(144,161,185,0.35)' },
} as const;

type StarTypeKey = keyof typeof STAR_META;

interface StarCapacityCardProps {
  /** compact = dashboard stat card; full = profile section card */
  variant?: 'compact' | 'full';
  className?: string;
}

export function StarCapacityCard({ variant = 'compact', className }: StarCapacityCardProps) {
  const { data: res, isLoading } = useSWR(
    STAR_CAPACITY_KEY,
    () => starsApi.getMyQuota(),
    { revalidateOnFocus: false, dedupingInterval: 30000 }
  );

  const quota = res?.data?.quota;
  const hasQuota = quota && Object.keys(quota).length > 0;

  // ── Compact variant: matches StatCard exactly (h-[140px], same layout) ──
  if (variant === 'compact') {
    if (isLoading) {
      return (
        <Card className={cn(
          'rounded-3xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-xl overflow-hidden h-[140px]',
          className
        )}>
          <CardContent className="p-6 h-full">
            <div className="flex items-start justify-between h-full">
              <div className="flex flex-col justify-between h-full flex-1">
                <div>
                  <div className="h-4 w-24 bg-[#1E293B] rounded animate-pulse mb-1" />
                  <div className="h-5 w-full bg-[#1E293B] rounded animate-pulse" />
                </div>
                <div className="h-3 w-20 bg-[#1E293B] rounded animate-pulse" />
              </div>
              <div className="h-12 w-12 rounded-xl bg-[#1E293B] animate-pulse ml-4" />
            </div>
          </CardContent>
        </Card>
      );
    }

    if (!hasQuota) return null;

    const types = (['PLATINUM', 'GOLD', 'SILVER'] as StarTypeKey[]).filter(t => quota[t]);

    return (
      <Card className={cn(
        'rounded-3xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-xl overflow-hidden',
        'transition-all duration-300 hover:border-primary/40 hover:shadow-[0_0_30px_rgba(99,102,241,0.18)] hover:bg-primary/5 group cursor-default relative h-[140px]',
        className
      )}>
        <CardContent className="p-6 h-full">
          <div className="flex items-start justify-between h-full">
            <div className="flex flex-col justify-between h-full min-w-0 flex-1">
              <p className="text-sm font-medium text-[#90A1B9]">Star Usage</p>
              <div className="space-y-1 mt-1">
                {types.map(type => {
                  const { label, color, glow } = STAR_META[type];
                  const { used, limit } = quota[type];
                  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
                  return (
                    <div key={type} className="flex items-center gap-2">
                      <span className="text-[10px] w-14 shrink-0" style={{ color }}>{label}</span>
                      <div className="flex-1 h-1 bg-[#1E293B] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${glow}` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#62748E] shrink-0 font-orbitron">{used}/{limit}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#C27AFF] ml-4 shrink-0">
              <Star className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
        <div className="absolute inset-0 bg-gradient-to-br from-[#6366F1]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      </Card>
    );
  }

  // ── Full variant: profile section ──
  if (isLoading) {
    return (
      <Card className={cn('rounded-2xl border border-[#314158]/30 bg-[#0B1120]/60 backdrop-blur-xl', className)}>
        <CardContent className="p-6 space-y-4">
          <div className="h-5 w-36 bg-[#1E293B] rounded animate-pulse" />
          {[1, 2, 3].map(i => <div key={i} className="h-12 bg-[#1E293B] rounded-xl animate-pulse" />)}
        </CardContent>
      </Card>
    );
  }

  if (!hasQuota) return null;

  const types = (['PLATINUM', 'GOLD', 'SILVER'] as StarTypeKey[]).filter(t => quota[t]);

  return (
    <Card className={cn('rounded-2xl border border-[#314158]/30 bg-[#0B1120]/60 backdrop-blur-xl', className)}>
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#C27AFF] flex items-center justify-center shrink-0">
            <Star className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-base font-semibold text-white font-orbitron">Star Management</p>
            <p className="text-xs text-[#62748E]">Allocation quota this quarter</p>
          </div>
        </div>

        <div className="space-y-3">
          {types.map(type => {
            const { label, color, glow } = STAR_META[type];
            const { used, limit, remaining } = quota[type];
            const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
            const isNearLimit = pct >= 90;
            return (
              <div key={type} className="rounded-xl border border-[#314158]/30 bg-[#0F172A]/60 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium" style={{ color }}>{label}</span>
                  <span className="text-xs text-[#62748E] font-orbitron">{used} / {limit}</span>
                </div>
                <div className="h-2 w-full bg-[#1E293B] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, background: color, boxShadow: `0 0 10px ${glow}` }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span className={cn('font-medium', isNearLimit ? 'text-red-400' : 'text-[#62748E]')}>
                    {remaining} remaining
                  </span>
                  <span className="text-[#62748E]">{pct}% used</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
