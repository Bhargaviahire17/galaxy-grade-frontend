'use client';

import { TrendingUp, Star, Target, Users, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'primary' | 'gold' | 'accent' | 'pink';
}

function StatCard({ title, value, subtitle, icon: Icon, trend, variant = 'primary' }: StatCardProps) {
  const variantStyles = {
    primary: 'text-[#6366F1]',
    gold: 'text-[#F59E0B]',
    accent: 'text-[#7C86FF]',
    pink: 'text-[#C27AFF]',
  };

  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-[#62748E] uppercase tracking-wider font-rajdhani mb-1">
              {title}
            </p>
            <p className={cn('text-3xl font-bold font-orbitron', variantStyles[variant])}>
              {value}
            </p>
            <p className="text-xs text-[#62748E] mt-1 font-space-grotesk">
              {subtitle}
            </p>
          </div>
          <div className={cn('p-2 rounded-lg bg-opacity-10', variantStyles[variant].replace('text-', 'bg-'))}>
            <Icon className={cn('h-5 w-5', variantStyles[variant])} />
          </div>
        </div>
        {trend && (
          <div className="flex items-center gap-1 mt-3">
            <TrendingUp className="h-3 w-3 text-emerald-400" />
            <span className="text-xs text-emerald-400 font-medium">{trend.value}</span>
            <span className="text-xs text-[#62748E]">{trend.label}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface StatsCardsProps {
  stats: {
    totalXp: number;
    xpChange: number;
    starsLaunched: number;
    starProgress: number;
    activeMissions: number;
    nearingDeadline: number;
    teamMembers: number;
    leveledUp: number;
  } | null;
  isLoading?: boolean;
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="bg-[#0B1120]/40 border-[#314158]/20">
            <CardContent className="p-5">
              <div className="animate-pulse space-y-3">
                <div className="h-3 w-20 bg-[#1E293B] rounded" />
                <div className="h-8 w-24 bg-[#1E293B] rounded" />
                <div className="h-3 w-32 bg-[#1E293B] rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total XP This Quarter"
        value={stats.totalXp.toLocaleString()}
        subtitle={`${stats.xpChange >= 0 ? '+' : ''}${stats.xpChange.toLocaleString()} from last quarter`}
        icon={Sparkles}
        trend={stats.xpChange !== 0 ? { value: Math.abs(stats.xpChange), label: 'from last quarter' } : undefined}
        variant="primary"
      />
      <StatCard
        title="Stars Launched"
        value={stats.starsLaunched}
        subtitle={`Level ${stats.starProgress}`}
        icon={Star}
        variant="gold"
      />
      <StatCard
        title="Active Missions"
        value={stats.activeMissions}
        subtitle={`${stats.nearingDeadline} nearing deadline`}
        icon={Target}
        variant="accent"
      />
      <StatCard
        title="Team Members"
        value={stats.teamMembers}
        subtitle={`${stats.leveledUp} leveled up this month`}
        icon={Users}
        variant="pink"
      />
    </div>
  );
}
