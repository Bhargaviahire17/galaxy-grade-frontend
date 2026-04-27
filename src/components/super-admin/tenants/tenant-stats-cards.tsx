'use client';

import { Building2, Users, TrendingUp, Activity } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { TenantStats } from '@/services/tenants.service';

interface TenantStatsCardsProps {
  stats: TenantStats | null;
  isLoading: boolean;
}

export function TenantStatsCards({ stats, isLoading }: TenantStatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 bg-slate-800/50 rounded-xl" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Organizations',
      value: stats?.totalTenants || 0,
      icon: Building2,
      trend: '+2 this month',
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
    },
    {
      title: 'Active Tenants',
      value: stats?.activeTenants || 0,
      icon: Activity,
      trend: 'Operational',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-400/10',
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      trend: `~${Math.round(stats?.averageUsersPerTenant || 0)} per tenant`,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10',
    },
    {
      title: 'New This Month',
      value: stats?.newTenantsThisMonth || 0,
      icon: TrendingUp,
      trend: 'Onboarding',
      color: 'text-amber-400',
      bgColor: 'bg-amber-400/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => (
        <StatCard key={card.title} {...card} />
      ))}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  trend: string;
  color: string;
  bgColor: string;
}

function StatCard({ title, value, icon: Icon, trend, color, bgColor }: StatCardProps) {
  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm hover:border-[#314158]/80 transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className={cn("p-3 rounded-xl", bgColor)}>
            <Icon className={cn("h-6 w-6", color)} />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-3xl font-bold text-white leading-tight">{value.toLocaleString()}</p>
          <p className="text-sm text-[#90A1B9] font-medium mt-1">{title}</p>
        </div>
        <p className="text-xs text-emerald-400 mt-4 font-medium flex items-center gap-1">
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}
