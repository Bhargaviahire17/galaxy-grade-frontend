'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Users,
  Mail,
  Zap,
  Star,
  ChevronDown,
  ChevronRight,
  UserCog,
  User,
  Crown,
  Building2,
} from 'lucide-react';
import { useState } from 'react';
import type { TeamMember, LeadWithTeam } from '@/lib/api/team';

// ─── Role config ────────────────────────────────────────────────────────────

export const ROLE_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; border: string; icon: React.ElementType }
> = {
  HEAD: {
    label: 'Head',
    color: 'text-[#22C55E]',
    bg: 'bg-[#22C55E]/10',
    border: 'border-[#22C55E]/30',
    icon: Crown,
  },
  LEAD: {
    label: 'Lead',
    color: 'text-[#F59E0B]',
    bg: 'bg-[#F59E0B]/10',
    border: 'border-[#F59E0B]/30',
    icon: UserCog,
  },
  EMPLOYEE: {
    label: 'Employee',
    color: 'text-[#90A1B9]',
    bg: 'bg-[#90A1B9]/10',
    border: 'border-[#90A1B9]/30',
    icon: User,
  },
};

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

// ─── MemberCard ─────────────────────────────────────────────────────────────

interface MemberCardProps {
  member: TeamMember;
  compact?: boolean;
}

export function MemberCard({ member, compact = false }: MemberCardProps) {
  const cfg = ROLE_CONFIG[member.role] ?? ROLE_CONFIG.EMPLOYEE;
  const Icon = cfg.icon;

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border transition-all duration-200',
        'bg-[#0B1120]/60 border-[#314158]/30 hover:border-[#6366F1]/30',
        'hover:bg-[#0B1120]/80 hover:shadow-[0_4px_20px_rgba(99,102,241,0.08)]',
        compact ? 'p-3' : 'p-4',
      )}
    >
      <Avatar className={cn('border-2 shrink-0', cfg.border, compact ? 'h-9 w-9' : 'h-11 w-11')}>
        <AvatarFallback className={cn('text-sm font-semibold', cfg.color, cfg.bg)}>
          {getInitials(member.name)}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold truncate text-sm">{member.name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Mail className="h-3 w-3 text-[#62748E] shrink-0" />
          <span className="text-[#62748E] text-xs truncate">{member.email}</span>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <Badge
          variant="outline"
          className={cn('text-xs border-0 px-2 py-0', cfg.bg, cfg.color)}
        >
          <Icon className="h-3 w-3 mr-1" />
          {cfg.label}
        </Badge>
        {member.progress && (
          <div className="flex items-center gap-1 text-xs text-[#62748E]">
            <Zap className="h-3 w-3 text-[#6366F1]" />
            <span>{member.progress.totalXP.toLocaleString()} XP</span>
            <span className="text-[#314158]">·</span>
            <Star className="h-3 w-3 text-[#F59E0B]" />
            <span>Lv {member.progress.level}</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── LeadCard ────────────────────────────────────────────────────────────────

interface LeadCardProps {
  lead: LeadWithTeam;
}

export function LeadCard({ lead }: LeadCardProps) {
  const [expanded, setExpanded] = useState(true);
  const count = lead.subordinates.length;

  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/30 overflow-hidden">
      {/* Lead header */}
      <CardHeader
        className={cn(
          'p-4 border-b border-[#314158]/30 cursor-pointer select-none',
          'hover:bg-[#0B1120]/80 transition-colors',
        )}
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-3">
          <Avatar className="h-11 w-11 border-2 border-[#F59E0B]/30 bg-[#F59E0B]/10 shrink-0">
            <AvatarFallback className="text-sm font-semibold text-[#F59E0B] bg-[#F59E0B]/10">
              {getInitials(lead.name)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-white font-semibold truncate">{lead.name}</p>
              <Badge
                variant="outline"
                className="text-xs border-0 px-2 py-0 bg-[#F59E0B]/10 text-[#F59E0B] shrink-0"
              >
                <UserCog className="h-3 w-3 mr-1" />
                Lead
              </Badge>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Mail className="h-3 w-3 text-[#62748E]" />
              <span className="text-[#62748E] text-xs truncate">{lead.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {lead.progress && (
              <div className="hidden sm:flex items-center gap-1 text-xs text-[#62748E]">
                <Zap className="h-3 w-3 text-[#6366F1]" />
                <span>{lead.progress.totalXP.toLocaleString()} XP</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-xs text-[#62748E]">
              <Users className="h-3.5 w-3.5" />
              <span>{count} member{count !== 1 ? 's' : ''}</span>
            </div>
            {expanded ? (
              <ChevronDown className="h-4 w-4 text-[#62748E]" />
            ) : (
              <ChevronRight className="h-4 w-4 text-[#62748E]" />
            )}
          </div>
        </div>
      </CardHeader>

      {/* Subordinates */}
      {expanded && (
        <CardContent className="p-4">
          {count === 0 ? (
            <p className="text-[#62748E] text-sm text-center py-4">No team members assigned</p>
          ) : (
            <div className="space-y-2">
              {lead.subordinates.map((m) => (
                <MemberCard key={m.id} member={m} compact />
              ))}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

// ─── ManagerCard ────────────────────────────────────────────────────────────

interface ManagerCardProps {
  manager: TeamMember & { orgUnit?: { name: string; type: string } | null };
}

export function ManagerCard({ manager }: ManagerCardProps) {
  const initials = manager.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const roleLabel = ROLE_CONFIG[manager.role]?.label ?? manager.role;
  const roleColor = ROLE_CONFIG[manager.role]?.color ?? 'text-[#90A1B9]';
  const roleBg = ROLE_CONFIG[manager.role]?.bg ?? 'bg-[#90A1B9]/10';
  const RoleIcon = ROLE_CONFIG[manager.role]?.icon ?? User;

  return (
    <div className="relative rounded-2xl border border-[#6366F1]/30 bg-gradient-to-br from-[#0B1120]/80 via-[#0F172A]/60 to-[#0B1120]/80 p-5 overflow-hidden group hover:border-[#6366F1]/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(99,102,241,0.12)]">
      {/* Glow accent */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#6366F1]/50 to-transparent" />

      <div className="flex items-start gap-4">
        <div className="relative shrink-0">
          <Avatar className="h-16 w-16 border-2 border-[#6366F1]/40">
            <AvatarFallback className="text-lg font-bold text-[#6366F1] bg-[#6366F1]/10">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-[#6366F1]/20 border border-[#6366F1]/40 flex items-center justify-center">
            <Crown className="h-2.5 w-2.5 text-[#6366F1]" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-white font-bold text-base">{manager.name}</p>
            <Badge variant="outline" className={cn('text-xs border-0 px-2 py-0', roleBg, roleColor)}>
              <RoleIcon className="h-3 w-3 mr-1" />
              {roleLabel}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 mt-1">
            <Mail className="h-3.5 w-3.5 text-[#62748E] shrink-0" />
            <span className="text-[#62748E] text-sm truncate">{manager.email}</span>
          </div>

          {(manager as any).orgUnit?.name && (
            <div className="flex items-center gap-1.5 mt-1">
              <Building2 className="h-3.5 w-3.5 text-[#62748E] shrink-0" />
              <span className="text-[#62748E] text-sm">{(manager as any).orgUnit.name}</span>
            </div>
          )}

          {manager.progress && (
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5">
                <div className="h-6 w-6 rounded-lg bg-[#6366F1]/10 flex items-center justify-center">
                  <Zap className="h-3.5 w-3.5 text-[#6366F1]" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm leading-none">
                    {manager.progress.totalXP.toLocaleString()}
                  </p>
                  <p className="text-[#62748E] text-xs">XP</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-6 w-6 rounded-lg bg-[#F59E0B]/10 flex items-center justify-center">
                  <Star className="h-3.5 w-3.5 text-[#F59E0B]" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm leading-none">
                    Level {manager.progress.level}
                  </p>
                  <p className="text-[#62748E] text-xs">Rank</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#314158]/30">
        <span className="text-xs text-[#62748E] uppercase tracking-widest">Reports To</span>
      </div>
    </div>
  );
}

// ─── TeammateCard ────────────────────────────────────────────────────────────

export function TeammateCard({ member }: { member: TeamMember }) {
  const cfg = ROLE_CONFIG[member.role] ?? ROLE_CONFIG.EMPLOYEE;
  const Icon = cfg.icon;
  const initials = member.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#314158]/30 bg-[#0B1120]/60 p-4 hover:border-[#6366F1]/30 hover:bg-[#0B1120]/80 hover:shadow-[0_4px_20px_rgba(99,102,241,0.08)] transition-all duration-200">
      <Avatar className={cn('h-10 w-10 border-2 shrink-0', cfg.border)}>
        <AvatarFallback className={cn('text-sm font-semibold', cfg.color, cfg.bg)}>
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm truncate">{member.name}</p>
        <div className="flex items-center gap-1 mt-0.5">
          <Icon className={cn('h-3 w-3 shrink-0', cfg.color)} />
          <span className={cn('text-xs', cfg.color)}>{cfg.label}</span>
        </div>
      </div>

      {member.progress && (
        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className="flex items-center gap-1 text-xs">
            <Zap className="h-3 w-3 text-[#6366F1]" />
            <span className="text-white font-medium">{member.progress.totalXP.toLocaleString()}</span>
            <span className="text-[#62748E]">XP</span>
          </div>
          <div className="flex items-center gap-1 text-xs">
            <Star className="h-3 w-3 text-[#F59E0B]" />
            <span className="text-[#62748E]">Lv {member.progress.level}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── TeamStats ───────────────────────────────────────────────────────────────

interface TeamStatsProps {
  totalMembers: number;
  totalLeads?: number;
  avgXP?: number;
  avgLevel?: number;
}

export function TeamStats({ totalMembers, totalLeads, avgXP, avgLevel }: TeamStatsProps) {
  const stats = [
    { label: 'Total Members', value: totalMembers, icon: Users, color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10' },
    ...(totalLeads !== undefined
      ? [{ label: 'Leads', value: totalLeads, icon: UserCog, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' }]
      : []),
    ...(avgXP !== undefined
      ? [{ label: 'Avg XP', value: avgXP.toLocaleString(), icon: Zap, color: 'text-[#6366F1]', bg: 'bg-[#6366F1]/10' }]
      : []),
    ...(avgLevel !== undefined
      ? [{ label: 'Avg Level', value: avgLevel, icon: Star, color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/10' }]
      : []),
  ];

  const gridClass =
    stats.length === 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : stats.length === 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-2';

  return (
    <div className={cn('grid gap-4', gridClass)}>
      {stats.map((s) => {
        const Icon = s.icon;
        return (
          <Card key={s.label} className="bg-[#0B1120]/60 border-[#314158]/30">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center shrink-0', s.bg)}>
                <Icon className={cn('h-5 w-5', s.color)} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white font-orbitron">{s.value}</p>
                <p className="text-xs text-[#62748E]">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// ─── EmptyState ──────────────────────────────────────────────────────────────

export function TeamEmptyState({ message = 'No team members found' }: { message?: string }) {
  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/30">
      <CardContent className="p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#6366F1]/10 flex items-center justify-center">
          <Users className="h-8 w-8 text-[#6366F1]" />
        </div>
        <h3 className="text-lg font-semibold text-white font-orbitron mb-2">{message}</h3>
        <p className="text-[#62748E] text-sm">
          Team members will appear here once they are assigned.
        </p>
      </CardContent>
    </Card>
  );
}

// ─── Skeletons ───────────────────────────────────────────────────────────────

export function TeamPageSkeleton({ statCount = 3 }: { statCount?: number }) {
  const gridClass =
    statCount === 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : statCount === 3
      ? 'grid-cols-1 md:grid-cols-3'
      : 'grid-cols-2';

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className={cn('grid gap-4', gridClass)}>
        {Array.from({ length: statCount }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-xl bg-[#1E293B]" />
        ))}
      </div>
      {/* Cards */}
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-16 rounded-xl bg-[#1E293B]" />
          <div className="pl-4 space-y-2">
            <Skeleton className="h-12 rounded-xl bg-[#1E293B]" />
            <Skeleton className="h-12 rounded-xl bg-[#1E293B]" />
          </div>
        </div>
      ))}
    </div>
  );
}
