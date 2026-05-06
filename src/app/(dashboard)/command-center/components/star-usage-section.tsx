'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  BarChart3, 
  Crown, 
  Medal, 
  Award, 
  Search,
  User,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StarUsageData } from '@/stores/config.store';

interface StarUsageSectionProps {
  usage: StarUsageData[];
  isLoading: boolean;
}

// Only HEAD and LEAD roles are shown in Command Center
// ADMIN and EMPLOYEE are excluded from star limit analytics
const ROLE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  HEAD: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
  LEAD: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
};

export function StarUsageSection({ usage, isLoading }: StarUsageSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Filter users by search query
  const filteredUsage = (Array.isArray(usage) ? usage : []).filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculate totals for summary
  const safeUsage = Array.isArray(usage) ? usage : [];
  const totalUsers = safeUsage.length;
  const totalPlatinum = safeUsage.reduce((sum, u) => sum + u.platinumUsed, 0);
  const totalGold = safeUsage.reduce((sum, u) => sum + u.goldUsed, 0);
  const totalSilver = safeUsage.reduce((sum, u) => sum + u.silverUsed, 0);

  if (isLoading) {
    return (
      <Card className="border-[#314158]/30 bg-[#0F172A]/60 backdrop-blur-xl">
        <CardHeader>
          <Skeleton className="h-8 w-48 bg-[#1E293B]" />
          <Skeleton className="h-4 w-64 bg-[#1E293B]" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-96 bg-[#1E293B]" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-[#314158]/30 bg-[#0F172A]/60 backdrop-blur-xl overflow-hidden">
      <CardHeader className="border-b border-[#314158]/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-linear-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20">
              <BarChart3 className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-white">
                Star Usage Analytics
              </CardTitle>
              <CardDescription className="text-[#90A1B9]">
                Track star awards across all users this quarter
              </CardDescription>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20">
              <Crown className="h-3 w-3 text-purple-400" />
              <span className="text-sm font-medium text-purple-400">{totalPlatinum}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <Medal className="h-3 w-3 text-amber-400" />
              <span className="text-sm font-medium text-amber-400">{totalGold}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-500/10 border border-slate-500/20">
              <Award className="h-3 w-3 text-slate-400" />
              <span className="text-sm font-medium text-slate-400">{totalSilver}</span>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#90A1B9]" />
          <Input
            placeholder="Search users by name, email, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-[#0B1120]/50 border-[#314158]/50 text-white placeholder:text-[#90A1B9]/50 focus:border-emerald-500/50"
          />
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {filteredUsage.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="p-4 rounded-full bg-[#1E293B]/50 mb-4">
              <AlertCircle className="h-8 w-8 text-[#90A1B9]" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No data available</h3>
            <p className="text-sm text-[#90A1B9] max-w-sm">
              {searchQuery
                ? 'No users match your search criteria. Try a different query.'
                : 'No star usage data available for the current quarter.'}
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <div className="max-w-[1400px] mx-auto w-full">
            <Table className="w-full text-left border-collapse">
              <TableHeader>
                <TableRow className="border-[#314158]/20 hover:bg-transparent">
                  <TableHead className="px-6 py-4 text-sm text-[#90A1B9] font-medium">User</TableHead>
                  <TableHead className="px-6 py-4 text-sm text-[#90A1B9] font-medium">Role</TableHead>
                  <TableHead className="px-6 py-4 text-sm text-[#90A1B9] font-medium text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Crown className="h-3 w-3 text-purple-400" />
                      Platinum
                    </div>
                  </TableHead>
                  <TableHead className="px-6 py-4 text-sm text-[#90A1B9] font-medium text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Medal className="h-3 w-3 text-amber-400" />
                      Gold
                    </div>
                  </TableHead>
                  <TableHead className="px-6 py-4 text-sm text-[#90A1B9] font-medium text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Award className="h-3 w-3 text-slate-400" />
                      Silver
                    </div>
                  </TableHead>
                  <TableHead className="px-6 py-4 text-sm text-[#90A1B9] font-medium text-right">Total</TableHead>
                  <TableHead className="px-6 py-4 text-sm text-[#90A1B9] font-medium">Remaining</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsage.map((user, index) => {
                  const roleColors = ROLE_COLORS[user.role] || ROLE_COLORS.LEAD;
                  // Calculate overall usage percentage for progress bar
                  const usagePercentage = user.totalLimit > 0
                    ? Math.min(100, (user.totalUsed / user.totalLimit) * 100)
                    : 0;

                  // Determine status color based on usage percentage
                  // Green = safe (< 80%), Yellow = near limit (80-100%), Red = limit reached (100%)
                  const getStatusColor = (percentage: number) => {
                    if (percentage >= 100) return 'text-red-400';
                    if (percentage >= 80) return 'text-amber-400';
                    return 'text-emerald-400';
                  };

                  const getProgressColor = (percentage: number) => {
                    if (percentage >= 100) return 'bg-red-500';
                    if (percentage >= 80) return 'bg-amber-500';
                    return 'bg-emerald-500';
                  };

                  // Check if near limit for any star type (>80%)
                  const isNearLimit = user.platinumPercentage >= 80 || user.goldPercentage >= 80 || user.silverPercentage >= 80;
                  const isAtLimit = user.remaining === 0;

                  return (
                    <motion.tr
                      key={user.userId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={cn(
                        'border-[#314158]/10 hover:bg-[#1E293B]/30 transition-colors',
                        index % 2 === 0 ? 'bg-transparent' : 'bg-[#0B1120]/30',
                        isAtLimit && 'bg-red-500/5'
                      )}
                    >
                      <TableCell className="px-6 py-4 flex items-center gap-3">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "p-2 rounded-full",
                            isAtLimit ? "bg-red-500/20" : "bg-[#1E293B]/50"
                          )}>
                            <User className={cn(
                              "h-4 w-4",
                              isAtLimit ? "text-red-400" : "text-[#90A1B9]"
                            )} />
                          </div>
                          <div>
                            <p className="font-medium text-white flex items-center gap-2">
                              {user.name}
                              {isAtLimit && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-red-500/20 text-red-400">
                                  At Limit
                                </span>
                              )}
                              {!isAtLimit && isNearLimit && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/20 text-amber-400">
                                  Near Limit
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-[#90A1B9]">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-white">
                        <Badge
                          variant="outline"
                          className={cn(
                            'text-xs font-medium capitalize',
                            roleColors.border,
                            roleColors.text,
                            roleColors.bg
                          )}
                        >
                          {user.role.toLowerCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-white text-center">
                        <span className={cn(
                          'text-sm font-medium',
                          user.platinumUsed > 0 ? 'text-purple-400' : 'text-[#90A1B9]/50'
                        )}>
                          {user.platinumUsed}
                          <span className="text-xs text-[#90A1B9]/50 ml-1">
                            / {user.platinumLimit}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-white text-center">
                        <span className={cn(
                          'text-sm font-medium',
                          user.goldUsed > 0 ? 'text-amber-400' : 'text-[#90A1B9]/50'
                        )}>
                          {user.goldUsed}
                          <span className="text-xs text-[#90A1B9]/50 ml-1">
                            / {user.goldLimit}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-white text-center">
                        <span className={cn(
                          'text-sm font-medium',
                          user.silverUsed > 0 ? 'text-slate-400' : 'text-[#90A1B9]/50'
                        )}>
                          {user.silverUsed}
                          <span className="text-xs text-[#90A1B9]/50 ml-1">
                            / {user.silverLimit}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-white text-right">
                        <div className="flex items-center justify-end gap-2">
                          <TrendingUp className={cn(
                            "h-3 w-3",
                            getStatusColor(usagePercentage)
                          )} />
                          <span className={cn(
                            "font-semibold",
                            getStatusColor(usagePercentage)
                          )}>
                            {user.totalUsed}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-sm text-white">
                        <div className="w-full max-w-[120px]">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className={cn(
                              'font-medium',
                              getStatusColor(usagePercentage)
                            )}>
                              {user.remaining}
                            </span>
                            <span className={cn(
                              'text-[#90A1B9]/50',
                              usagePercentage >= 80 && 'text-amber-400',
                              usagePercentage >= 100 && 'text-red-400'
                            )}>
                              {Math.round(usagePercentage)}%
                            </span>
                          </div>
                          <div className="h-1.5 bg-[#1E293B] rounded-full overflow-hidden">
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-300",
                                getProgressColor(usagePercentage)
                              )}
                              style={{ width: `${Math.min(100, usagePercentage)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
            </div>
          </div>
        )}

        {/* Footer Stats */}
        {filteredUsage.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-t border-[#314158]/20 bg-[#0B1120]/30">
            <p className="text-sm text-[#90A1B9]">
              Showing <span className="font-medium text-white">{filteredUsage.length}</span> of{' '}
              <span className="font-medium text-white">{totalUsers}</span> users
              <span className="ml-2 text-[#90A1B9]/60">(HEAD & LEAD only)</span>
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-[#90A1B9]">
                  {(Array.isArray(usage) ? usage : []).filter((u) => u.remaining > 0).length} have quota
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-[#90A1B9]">
                  {(Array.isArray(usage) ? usage : []).filter((u) => u.remaining > 0 && (u.platinumPercentage >= 80 || u.goldPercentage >= 80 || u.silverPercentage >= 80)).length} near limit
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-[#90A1B9]">
                  {(Array.isArray(usage) ? usage : []).filter((u) => u.remaining === 0).length} at limit
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
