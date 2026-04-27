'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Server, Globe, Calendar, Shield, CheckCircle2,
  Cpu, Database, Lock, Clock,
} from 'lucide-react';
import { roleDisplayNames, roleDescriptions } from '@/lib/navigation';
import { safeFullDate, safeRelativeTime } from '@/lib/date';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';

interface SystemInfoCardProps {
  user: {
    role: UserRole;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
  } | null;
}

const ACCESS_ITEMS = [
  { icon: Globe,    label: 'Scope',    value: 'Global',   color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  { icon: Database, label: 'Tenants',  value: 'All',      color: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
  { icon: Cpu,      label: 'System',   value: 'Full',     color: 'text-purple-400',  bg: 'bg-purple-500/10',  border: 'border-purple-500/20' },
  { icon: Lock,     label: 'Security', value: 'Override', color: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
];

export function SystemInfoCard({ user }: SystemInfoCardProps) {
  if (!user) return null;

  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm rounded-2xl overflow-hidden">
      <CardHeader className="border-b border-white/5 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10">
            <Server className="h-5 w-5 text-cyan-400" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-white">System Information</CardTitle>
            <p className="text-xs text-[#62748E] mt-0.5">Role, permissions and account timeline</p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Top grid: Role Info + Access Level */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Role Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#62748E]" />
              <span className="text-xs font-medium text-[#62748E] uppercase tracking-wider">Role Info</span>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#90A1B9]">Identifier</span>
                <Badge variant="outline" className="bg-indigo-500/10 text-indigo-300 border-indigo-500/30 font-mono text-xs uppercase">
                  {user.role}
                </Badge>
              </div>
              <div className="flex items-start gap-3 pt-1 border-t border-white/5">
                <div className="p-1.5 rounded-lg bg-indigo-500/20 shrink-0 mt-0.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{roleDisplayNames[user.role]}</p>
                  <p className="text-xs text-[#62748E] mt-0.5 leading-relaxed">{roleDescriptions[user.role]}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Access Level */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#62748E]" />
              <span className="text-xs font-medium text-[#62748E] uppercase tracking-wider">Access Level</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ACCESS_ITEMS.map(({ icon: Icon, label, value, color, bg, border }) => (
                <div
                  key={label}
                  className={cn(
                    'flex items-center gap-2.5 p-3 rounded-xl border transition-colors hover:border-white/10',
                    'bg-[#0D1829]/60',
                    border,
                  )}
                >
                  <div className={cn('p-1.5 rounded-lg shrink-0', bg)}>
                    <Icon className={cn('h-3.5 w-3.5', color)} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#62748E] leading-none">{label}</p>
                    <p className={cn('text-xs font-semibold mt-0.5', color)}>{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-white/5" />

        {/* Account Timeline — full width */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#62748E]" />
            <span className="text-xs font-medium text-[#62748E] uppercase tracking-wider">Account Timeline</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                icon: Calendar,
                label: 'Created',
                value: safeRelativeTime(user.createdAt),
                sub: safeFullDate(user.createdAt),
              },
              {
                icon: Clock,
                label: 'Last Updated',
                value: safeRelativeTime(user.updatedAt),
                sub: safeFullDate(user.updatedAt),
              },
              {
                icon: CheckCircle2,
                label: 'Status',
                value: user.isActive ? 'Active' : 'Inactive',
                isStatus: true,
              },
            ].map(({ icon: Icon, label, value, sub, isStatus }) => (
              <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-[#0D1829]/60 border border-[#314158]/30">
                <Icon className="h-4 w-4 text-[#62748E] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs text-[#62748E]">{label}</p>
                  {isStatus ? (
                    <Badge variant="outline" className={cn(
                      'mt-1 text-xs',
                      user.isActive
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-red-500/10 text-red-400 border-red-500/30',
                    )}>
                      <span className={cn('mr-1.5 inline-block h-1.5 w-1.5 rounded-full', user.isActive ? 'bg-emerald-400' : 'bg-red-400')} />
                      {value}
                    </Badge>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-white mt-0.5 truncate">{value}</p>
                      {sub && <p className="text-xs text-[#3D5068] mt-0.5 truncate">{sub}</p>}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
