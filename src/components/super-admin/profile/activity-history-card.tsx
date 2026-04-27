'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { History, Shield, Key, User, Globe, Settings, type LucideIcon } from 'lucide-react';
import { safeRelativeTime } from '@/lib/date';
import { cn } from '@/lib/utils';
import type { SystemLog } from '@/services/logs.service';

interface ActivityHistoryCardProps {
  logs: SystemLog[];
}

const ACTION_CONFIG: Record<string, {
  icon: LucideIcon;
  iconColor: string;
  ringColor: string;
  dotColor: string;
  badgeClass: string;
}> = {
  LOGIN:           { icon: Globe,    iconColor: 'text-blue-400',   ringColor: 'border-blue-500/30 bg-blue-500/10',   dotColor: 'bg-blue-400',   badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  PASSWORD_CHANGE: { icon: Key,      iconColor: 'text-rose-400',   ringColor: 'border-rose-500/30 bg-rose-500/10',   dotColor: 'bg-rose-400',   badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30' },
  PROFILE_UPDATE:  { icon: User,     iconColor: 'text-indigo-400', ringColor: 'border-indigo-500/30 bg-indigo-500/10', dotColor: 'bg-indigo-400', badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' },
  SECURITY:        { icon: Shield,   iconColor: 'text-amber-400',  ringColor: 'border-amber-500/30 bg-amber-500/10',  dotColor: 'bg-amber-400',  badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  DEFAULT:         { icon: Settings, iconColor: 'text-purple-400', ringColor: 'border-purple-500/30 bg-purple-500/10', dotColor: 'bg-purple-400', badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
};

function getConfig(action: string) {
  return ACTION_CONFIG[action] ?? ACTION_CONFIG.DEFAULT;
}

export function ActivityHistoryCard({ logs }: ActivityHistoryCardProps) {
  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm rounded-2xl overflow-hidden">
      <CardHeader className="border-b border-white/5 px-6 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10">
              <History className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-white">Activity Timeline</CardTitle>
              <p className="text-xs text-[#62748E] mt-0.5">Recent system events for your account</p>
            </div>
          </div>
          <Badge variant="outline" className="bg-[#1E293B]/50 text-[#90A1B9] border-[#314158]/50 text-xs">
            {logs.length} events
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="p-3 rounded-xl bg-[#1E293B]/40 border border-white/5">
              <History className="h-6 w-6 text-[#3D5068]" />
            </div>
            <p className="text-sm text-[#62748E]">No recent activity</p>
          </div>
        ) : (
          <div className="relative">
            {/* Vertical timeline line */}
            <div className="absolute left-[19px] top-5 bottom-5 w-px bg-gradient-to-b from-[#314158]/60 via-[#314158]/30 to-transparent" />

            <div className="space-y-0">
              {logs.map((log, index) => {
                const cfg = getConfig(log.action);
                const Icon = cfg.icon;
                const isLast = index === logs.length - 1;

                return (
                  <div key={log.id} className={cn('relative flex gap-4', !isLast && 'pb-5')}>
                    {/* Icon node */}
                    <div className={cn(
                      'relative z-10 shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border',
                      cfg.ringColor,
                    )}>
                      <Icon className={cn('h-4 w-4', cfg.iconColor)} />
                      {/* Live dot */}
                      <span className={cn(
                        'absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B1120]',
                        cfg.dotColor,
                      )} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pt-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white leading-snug">
                            {log.message || '-'}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1">
                            <span className="text-xs text-[#62748E]">
                              {safeRelativeTime(log.createdAt)}
                            </span>
                            {log.userEmail && (
                              <>
                                <span className="text-xs text-[#3D5068]">·</span>
                                <span className="text-xs text-[#62748E] font-mono truncate max-w-[180px]">
                                  {log.userEmail}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={cn('text-xs shrink-0 capitalize whitespace-nowrap', cfg.badgeClass)}
                        >
                          {log.action.toLowerCase().replace(/_/g, ' ')}
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
