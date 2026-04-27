'use client';

import { Calendar, Clock, ShieldCheck } from 'lucide-react';
import { safeRelativeTime, safeFullDate } from '@/lib/date';
import { roleDisplayNames } from '@/lib/navigation';
import type { UserRole } from '@/lib/types';

interface QuickStatsRowProps {
  user: {
    role: UserRole;
    createdAt?: string;
    lastLoginAt?: string;
  } | null;
  logsTotal?: number;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  accent: string;
}

function StatCard({ icon, label, value, sub, accent }: StatCardProps) {
  return (
    <div className={`
      relative flex items-start gap-4 p-5 rounded-2xl
      bg-[#0B1120]/60 border border-[#314158]/40 backdrop-blur-sm
      hover:border-[#314158]/70 transition-colors duration-200
    `}>
      {/* Left accent bar */}
      <div className={`absolute left-0 top-4 bottom-4 w-0.5 rounded-full ${accent}`} />

      <div className="flex-1 min-w-0 pl-2">
        <p className="text-xs text-[#62748E] uppercase tracking-wider font-medium mb-1">{label}</p>
        <p className="text-sm font-semibold text-white truncate">{value}</p>
        {sub && <p className="text-xs text-[#62748E] mt-0.5 truncate">{sub}</p>}
      </div>

      <div className="shrink-0 mt-0.5">
        {icon}
      </div>
    </div>
  );
}

export function QuickStatsRow({ user, logsTotal }: QuickStatsRowProps) {
  if (!user) return null;

  const stats: StatCardProps[] = [
    {
      icon: <Calendar className="h-5 w-5 text-indigo-400" />,
      label: 'Account Created',
      value: safeRelativeTime(user.createdAt),
      sub: safeFullDate(user.createdAt),
      accent: 'bg-indigo-500',
    },
    {
      icon: <Clock className="h-5 w-5 text-cyan-400" />,
      label: 'Last Login',
      value: user.lastLoginAt ? safeRelativeTime(user.lastLoginAt) : 'No record',
      sub: user.lastLoginAt ? safeFullDate(user.lastLoginAt) : undefined,
      accent: 'bg-cyan-500',
    },
    {
      icon: <ShieldCheck className="h-5 w-5 text-amber-400" />,
      label: 'System Role',
      value: roleDisplayNames[user.role],
      sub: user.role,
      accent: 'bg-amber-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map(s => <StatCard key={s.label} {...s} />)}
    </div>
  );
}
