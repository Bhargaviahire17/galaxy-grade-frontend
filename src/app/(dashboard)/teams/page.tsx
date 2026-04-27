'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth.store';
import { useTeam } from '@/hooks/use-team';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  MemberCard,
  LeadCard,
  TeamStats,
  TeamEmptyState,
  TeamPageSkeleton,
  ROLE_CONFIG,
} from '@/components/team';
import { cn } from '@/lib/utils';
import {
  RefreshCw,
  Search,
  Users,
  AlertCircle,
  Mail,
  Zap,
  Star,
  UserCog,
} from 'lucide-react';

// ─── Error state ─────────────────────────────────────────────────────────────

function TeamErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <Card className="bg-[#0B1120]/60 border-red-500/30">
      <CardContent className="p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-500/10 flex items-center justify-center">
          <AlertCircle className="h-8 w-8 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-white font-orbitron mb-2">Failed to Load Team</h3>
        <p className="text-red-400 text-sm mb-6">{error}</p>
        <Button
          variant="outline"
          onClick={onRetry}
          className="border-[#314158] text-white hover:bg-[#1E293B]"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      </CardContent>
    </Card>
  );
}

// ─── Search + Filter bar ─────────────────────────────────────────────────────

interface FilterBarProps {
  search: string;
  onSearch: (v: string) => void;
  roleFilter: string;
  onRoleFilter: (v: string) => void;
  roleOptions: string[];
  onRefresh: () => void;
  isLoading: boolean;
}

function FilterBar({
  search,
  onSearch,
  roleFilter,
  onRoleFilter,
  roleOptions,
  onRefresh,
  isLoading,
}: FilterBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="pl-9 h-10 bg-[#1E293B] border-[#314158] text-white placeholder:text-[#62748E] focus:border-[#6366F1]"
        />
      </div>
      {roleOptions.length > 1 && (
        <Select value={roleFilter} onValueChange={onRoleFilter}>
          <SelectTrigger className="w-full sm:w-40 h-10 bg-[#1E293B] border-[#314158] text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#0F172A] border-[#314158]">
            <SelectItem value="ALL" className="text-white">All Roles</SelectItem>
            {roleOptions.map((r) => (
              <SelectItem key={r} value={r} className="text-white">
                {ROLE_CONFIG[r]?.label ?? r}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <Button
        variant="ghost"
        size="sm"
        onClick={onRefresh}
        disabled={isLoading}
        className="h-10 text-[#90A1B9] hover:text-white shrink-0"
      >
        <RefreshCw className={cn('h-4 w-4 mr-2', isLoading && 'animate-spin')} />
        Refresh
      </Button>
    </div>
  );
}

// ─── HEAD view ───────────────────────────────────────────────────────────────

function HeadView() {
  const { leads, search, setSearch, roleFilter, setRoleFilter, isLoading, error, refresh } =
    useTeam();

  const totalMembers = leads.reduce((s, l) => s + l.subordinates.length, 0);
  const allXP = leads
    .flatMap((l) => l.subordinates)
    .map((m) => m.progress?.totalXP ?? 0);
  const avgXP = allXP.length ? Math.round(allXP.reduce((a, b) => a + b, 0) / allXP.length) : 0;
  const allLevels = leads
    .flatMap((l) => l.subordinates)
    .map((m) => m.progress?.level ?? 1);
  const avgLevel = allLevels.length
    ? Math.round(allLevels.reduce((a, b) => a + b, 0) / allLevels.length)
    : 1;

  if (error) return <TeamErrorState error={error} onRetry={refresh} />;

  return (
    <div className="space-y-6">
      <TeamStats
        totalMembers={totalMembers}
        totalLeads={leads.length}
        avgXP={avgXP}
        avgLevel={avgLevel}
      />

      <FilterBar
        search={search}
        onSearch={setSearch}
        roleFilter={roleFilter}
        onRoleFilter={setRoleFilter}
        roleOptions={['LEAD', 'EMPLOYEE']}
        onRefresh={refresh}
        isLoading={isLoading}
      />

      {leads.length === 0 ? (
        <TeamEmptyState message="No leads found under your command" />
      ) : (
        <div className="space-y-4">
          {leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── LEAD view ───────────────────────────────────────────────────────────────

function LeadView() {
  const { team, search, setSearch, roleFilter, setRoleFilter, isLoading, error, refresh } =
    useTeam();

  const allXP = team.map((m) => m.progress?.totalXP ?? 0);
  const avgXP = allXP.length ? Math.round(allXP.reduce((a, b) => a + b, 0) / allXP.length) : 0;
  const allLevels = team.map((m) => m.progress?.level ?? 1);
  const avgLevel = allLevels.length
    ? Math.round(allLevels.reduce((a, b) => a + b, 0) / allLevels.length)
    : 1;

  if (error) return <TeamErrorState error={error} onRetry={refresh} />;

  return (
    <div className="space-y-6">
      <TeamStats totalMembers={team.length} avgXP={avgXP} avgLevel={avgLevel} />

      <FilterBar
        search={search}
        onSearch={setSearch}
        roleFilter={roleFilter}
        onRoleFilter={setRoleFilter}
        roleOptions={['EMPLOYEE']}
        onRefresh={refresh}
        isLoading={isLoading}
      />

      {team.length === 0 ? (
        <TeamEmptyState message="No team members found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {team.map((m) => (
            <MemberCard key={m.id} member={m} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── EMPLOYEE view ───────────────────────────────────────────────────────────

function EmployeeView() {
  const { me, manager, error, refresh, isLoading } = useTeam();

  if (error) return <TeamErrorState error={error} onRetry={refresh} />;

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Manager card */}
      <div>
        <h2 className="text-sm font-medium text-[#62748E] uppercase tracking-widest mb-3 flex items-center gap-2">
          <UserCog className="h-4 w-4" />
          Your Manager
        </h2>
        {manager ? (
          <MemberCard member={manager} />
        ) : (
          <Card className="bg-[#0B1120]/60 border-[#314158]/30">
            <CardContent className="p-6 text-center text-[#62748E] text-sm">
              No manager assigned yet
            </CardContent>
          </Card>
        )}
      </div>

      {/* Self card */}
      <div>
        <h2 className="text-sm font-medium text-[#62748E] uppercase tracking-widest mb-3 flex items-center gap-2">
          <Users className="h-4 w-4" />
          Your Profile
        </h2>
        {me ? (
          <Card className="bg-[#0B1120]/60 border-[#6366F1]/20">
            <CardContent className="p-5 flex items-center gap-4">
              <Avatar className="h-14 w-14 border-2 border-[#6366F1]/40 bg-[#6366F1]/10 shrink-0">
                <AvatarFallback className="text-base font-bold text-[#6366F1] bg-[#6366F1]/10">
                  {me.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-base">{me.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Mail className="h-3.5 w-3.5 text-[#62748E]" />
                  <span className="text-[#62748E] text-sm truncate">{me.email}</span>
                </div>
                {me.progress && (
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center gap-1 text-xs text-[#62748E]">
                      <Zap className="h-3.5 w-3.5 text-[#6366F1]" />
                      <span className="text-white font-medium">{me.progress.totalXP.toLocaleString()}</span>
                      <span>XP</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#62748E]">
                      <Star className="h-3.5 w-3.5 text-[#F59E0B]" />
                      <span className="text-white font-medium">Level {me.progress.level}</span>
                    </div>
                  </div>
                )}
              </div>
              <Badge
                variant="outline"
                className="border-0 bg-[#90A1B9]/10 text-[#90A1B9] shrink-0"
              >
                Employee
              </Badge>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-[#0B1120]/60 border-[#314158]/30">
            <CardContent className="p-6 text-center text-[#62748E] text-sm">
              Profile not available
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const ROLE_DESCRIPTIONS: Record<string, string> = {
  HEAD: 'Full hierarchy — all leads and their teams',
  LEAD: 'Your direct team members',
  EMPLOYEE: 'Your manager and your profile',
};

export default function TeamsPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, isAuthenticated, hasHydrated } = useAuth();
  const { role, isLoading, raw } = useTeam();
  const effectiveRole = (role || user?.role || '') as string;

  // Auth guard
  useEffect(() => {
    if (hasHydrated && !authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [hasHydrated, authLoading, isAuthenticated, router]);

  if (!hasHydrated || authLoading) {
    return (
      <>
        <DashboardHeader pageTitle="Team" />
        <div className="space-y-6">
          <TeamPageSkeleton statCount={effectiveRole === 'HEAD' ? 4 : 3} />
        </div>
      </>
    );
  }

  if (!user) return (
    <>
      <DashboardHeader pageTitle="Team" />
      <div className="space-y-6">
        <TeamPageSkeleton statCount={3} />
      </div>
    </>
  );
  const description = ROLE_DESCRIPTIONS[effectiveRole] ?? '';

  // Count badge
  let memberCount = 0;
  if (effectiveRole === 'HEAD') {
    memberCount =
      raw.leads.length +
      raw.leads.reduce((s, l) => s + (l.subordinates?.length ?? 0), 0);
  } else if (effectiveRole === 'LEAD') {
    memberCount = raw.team.length;
  }

  return (
    <div className="space-y-6">
      <DashboardHeader
        pageTitle="Team"
        description={description}
        badge={
          memberCount > 0 ? (
            <Badge className="bg-[#6366F1]/20 text-[#6366F1] border-[#6366F1]/30 text-xs">
              {memberCount} member{memberCount !== 1 ? 's' : ''}
            </Badge>
          ) : undefined
        }
      />

      <div className="space-y-6">
        {isLoading ? (
          <TeamPageSkeleton statCount={effectiveRole === 'HEAD' ? 4 : 3} />
        ) : effectiveRole === 'HEAD' ? (
          <HeadView />
        ) : effectiveRole === 'LEAD' ? (
          <LeadView />
        ) : effectiveRole === 'EMPLOYEE' ? (
          <EmployeeView />
        ) : (
          <TeamEmptyState message="Team view is not available for your role" />
        )}
      </div>
    </div>
  );
}
