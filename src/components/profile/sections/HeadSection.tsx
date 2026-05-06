'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import {
  Users,
  Rocket,
  Star,
  ClipboardCheck,
  Trophy,
  TrendingUp,
  Calendar,
  Building2,
  AlertCircle,
} from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { useHeadDashboard } from '@/hooks/useHeadDashboard';
import type { UnifiedProfileResponse } from '@/services/profile.service';

interface HeadSectionProps {
  profile: UnifiedProfileResponse['profile'] | null;
  isLoading: boolean;
}

function formatDate(date: string | null | undefined): string {
  if (!date) return '';
  try {
    const parsed = parseISO(date);
    return isValid(parsed) ? format(parsed, 'MMM d, yyyy') : '';
  } catch {
    return '';
  }
}

function KpiCard({
  label,
  value,
  icon: Icon,
  color,
  isLoading,
}: {
  label: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  isLoading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition">
      <div className="flex items-center gap-3">
        <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center shrink-0', color)}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          {isLoading ? (
            <div><Skeleton className="h-6 w-12 bg-[#1E293B]" /></div>
          ) : (
            <p className="text-2xl font-bold text-white font-orbitron">{value}</p>
          )}
          <p className="text-xs text-white/50 font-space-grotesk">{label}</p>
        </div>
      </div>
    </div>
  );
}

export function HeadSection({ profile, isLoading: profileLoading }: HeadSectionProps) {
  const { data, loading: dashLoading } = useHeadDashboard();
  const isLoading = profileLoading || dashLoading;

  const summary = data.dashboardSummary;
  const topPerformer = data.topPerformers[0];
  const starDist = data.starDistribution;
  const totalStars = starDist.reduce((acc, s) => acc + s.count, 0);
  const avgStarsPerMember = summary?.activeMembers
    ? (totalStars / summary.activeMembers).toFixed(1)
    : null;

  // Most active star category
  const topCategory = starDist.length
    ? [...starDist].sort((a, b) => b.count - a.count)[0]
    : null;

  const kpis = [
    {
      label: 'Team Size',
      value: summary?.activeMembers ?? data.topPerformers.length,
      icon: Users,
      color: 'bg-[#6366F1]/10 text-[#6366F1]',
    },
    {
      label: 'Active Missions',
      value: data.stats?.inProgress ?? 0,
      icon: Rocket,
      color: 'bg-[#10B981]/10 text-[#10B981]',
    },
    {
      label: 'Stars Given (Month)',
      value: summary?.starsGivenThisMonth ?? 0,
      icon: Star,
      color: 'bg-[#F59E0B]/10 text-[#F59E0B]',
    },
    {
      label: 'Pending Approvals',
      value: summary?.pendingApprovalsCount ?? data.pendingApprovals.length,
      icon: ClipboardCheck,
      color: 'bg-[#EF4444]/10 text-[#EF4444]',
    },
  ];

  const joinDate = formatDate(profile?.createdAt);
  const department = profile?.orgUnit?.name;

  return (
    <div className="space-y-4">
      {/* Account Details */}
      {(joinDate || department) && (
        <Card className="glass-card rounded-2xl border-[#314158]/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#6366F1]" />
              Account Details
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {joinDate && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                <div className="h-8 w-8 rounded-lg bg-[#6366F1]/10 flex items-center justify-center shrink-0">
                  <Calendar className="h-4 w-4 text-[#6366F1]" />
                </div>
                <div>
                  <p className="text-xs text-[#62748E]">Member Since</p>
                  {profileLoading ? (
                    <div><Skeleton className="h-4 w-28 bg-[#1E293B] mt-1" /></div>
                  ) : (
                    <p className="text-sm font-medium text-white">{joinDate}</p>
                  )}
                </div>
              </div>
            )}
            {department && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                <div className="h-8 w-8 rounded-lg bg-[#10B981]/10 flex items-center justify-center shrink-0">
                  <Building2 className="h-4 w-4 text-[#10B981]" />
                </div>
                <div>
                  <p className="text-xs text-[#62748E]">Department / Team</p>
                  {profileLoading ? (
                    <div><Skeleton className="h-4 w-28 bg-[#1E293B] mt-1" /></div>
                  ) : (
                    <p className="text-sm font-medium text-white">{department}</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* HEAD KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <KpiCard key={kpi.label} {...kpi} isLoading={isLoading} />
        ))}
      </div>

      {/* Team Performance Snapshot */}
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#6366F1]" />
            Team Performance Snapshot
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i}><Skeleton className="h-14 w-full bg-[#1E293B]" /></div>
              ))}
            </div>
          ) : !topPerformer && !avgStarsPerMember && !topCategory ? (
            <div className="text-center py-6">
              <AlertCircle className="h-8 w-8 text-[#62748E] mx-auto mb-2" />
              <p className="text-sm text-[#90A1B9]">No performance data yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {topPerformer && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="h-9 w-9 rounded-xl bg-[#F59E0B]/10 flex items-center justify-center shrink-0">
                    <Trophy className="h-4 w-4 text-[#F59E0B]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#62748E]">Top Performer</p>
                    <p className="text-sm font-semibold text-white truncate">{topPerformer.name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#06B6D4] font-orbitron">
                      {topPerformer.xp.toLocaleString()} XP
                    </p>
                    <p className="text-xs text-[#62748E]">Level {topPerformer.level}</p>
                  </div>
                </div>
              )}

              {avgStarsPerMember !== null && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="h-9 w-9 rounded-xl bg-[#6366F1]/10 flex items-center justify-center shrink-0">
                    <Star className="h-4 w-4 text-[#6366F1]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-[#62748E]">Avg Stars / Member</p>
                    <p className="text-sm font-semibold text-white">{avgStarsPerMember}</p>
                  </div>
                </div>
              )}

              {topCategory && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="h-9 w-9 rounded-xl bg-[#10B981]/10 flex items-center justify-center shrink-0">
                    <TrendingUp className="h-4 w-4 text-[#10B981]" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-[#62748E]">Most Active Category</p>
                    <p className="text-sm font-semibold text-white capitalize">
                      {topCategory.type} Stars
                      <span className="text-[#62748E] font-normal ml-1">({topCategory.count} awarded)</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Performers List */}
      {!isLoading && data.topPerformers.length > 1 && (
        <Card className="glass-card rounded-2xl border-[#314158]/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-[#C27AFF]" />
              Top Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.topPerformers.slice(0, 5).map((p, i) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30"
                >
                  <span className="text-xs font-bold text-[#62748E] w-4 shrink-0">{i + 1}</span>
                  <Avatar className="h-8 w-8 border border-[#6366F1]/20 shrink-0">
                    <AvatarFallback className="bg-[#6366F1]/10 text-[#6366F1] text-xs font-bold">
                      {p.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{p.name}</p>
                    <p className="text-xs text-[#62748E]">Level {p.level}</p>
                  </div>
                  <p className="text-sm font-bold text-[#06B6D4] font-orbitron shrink-0">
                    {p.xp.toLocaleString()} XP
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
