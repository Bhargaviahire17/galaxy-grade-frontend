'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAdminDashboard } from '@/hooks/useAdminDashboard';
import { Users, Zap, Star, Crown, Activity, Settings, Shield } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  isLoading?: boolean;
}

function StatCard({ title, value, subtitle, icon: Icon, color, isLoading }: StatCardProps) {
  return (
    <Card className="glass-card rounded-2xl border-[#314158]/30">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            {isLoading ? (
              <Skeleton className="h-7 w-16 bg-[#1E293B] mb-1" />
            ) : (
              <p className="text-2xl font-bold text-white font-orbitron">{value}</p>
            )}
            <p className="text-sm text-[#62748E] font-space-grotesk">{title}</p>
            {subtitle && <p className="text-xs text-[#90A1B9] mt-1">{subtitle}</p>}
          </div>
          <div className={cn('h-10 w-10 rounded-xl flex items-center justify-center', color)}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminSection() {
  const { data, loading } = useAdminDashboard();

  return (
    <div className="space-y-6">
      {/* Admin Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Users"
          value={data?.overview?.total_users || 0}
          icon={Users}
          color="bg-[#6366F1]/10 text-[#6366F1]"
          isLoading={loading}
        />
        <StatCard
          title="Total XP"
          value={(data?.overview?.xp_awarded_total || 0).toLocaleString()}
          subtitle="System-wide"
          icon={Zap}
          color="bg-[#FFD700]/10 text-[#FFD700]"
          isLoading={loading}
        />
        <StatCard
          title="Total Stars"
          value={data?.overview?.stars_awarded_total || 0}
          subtitle="Awarded"
          icon={Star}
          color="bg-[#C27AFF]/10 text-[#C27AFF]"
          isLoading={loading}
        />
        <StatCard
          title="Active Tasks"
          value={data?.overview?.in_progress_tasks || 0}
          subtitle="In progress"
          icon={Activity}
          color="bg-[#10B981]/10 text-[#10B981]"
          isLoading={loading}
        />
      </div>

      {/* Admin Management Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* System Overview */}
        <Card className="glass-card rounded-2xl border-[#314158]/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
              <Crown className="h-5 w-5 text-[#FFD700]" />
              System Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full bg-[#1E293B]" />
                <Skeleton className="h-12 w-full bg-[#1E293B]" />
                <Skeleton className="h-12 w-full bg-[#1E293B]" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#6366F1]/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-[#6366F1]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">User Management</p>
                      <p className="text-xs text-[#62748E]">Manage system users</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#FFD700]/10 flex items-center justify-center">
                      <Star className="h-5 w-5 text-[#FFD700]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Star Awards</p>
                      <p className="text-xs text-[#62748E]">Configure star types & limits</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#10B981]/10 flex items-center justify-center">
                      <Zap className="h-5 w-5 text-[#10B981]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">XP & Levels</p>
                      <p className="text-xs text-[#62748E]">Configure progression</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security & Settings */}
        <Card className="glass-card rounded-2xl border-[#314158]/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#C27AFF]" />
              Security & Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full bg-[#1E293B]" />
                <Skeleton className="h-12 w-full bg-[#1E293B]" />
                <Skeleton className="h-12 w-full bg-[#1E293B]" />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#EF4444]/10 flex items-center justify-center">
                      <Shield className="h-5 w-5 text-[#EF4444]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">Security Settings</p>
                      <p className="text-xs text-[#62748E]">Authentication & access control</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#3B82F6]/10 flex items-center justify-center">
                      <Settings className="h-5 w-5 text-[#3B82F6]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">System Configuration</p>
                      <p className="text-xs text-[#62748E]">Global settings & parameters</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#0B1120]/60 border border-[#314158]/30">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#F59E0B]/10 flex items-center justify-center">
                      <Activity className="h-5 w-5 text-[#F59E0B]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">System Logs</p>
                      <p className="text-xs text-[#62748E]">View activity logs</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="glass-card rounded-2xl border-[#314158]/30">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-white">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button className="p-4 rounded-xl bg-[#6366F1]/10 border border-[#6366F1]/30 text-[#6366F1] hover:bg-[#6366F1]/20 transition-colors text-sm font-medium">
              Add User
            </button>
            <button className="p-4 rounded-xl bg-[#FFD700]/10 border border-[#FFD700]/30 text-[#FFD700] hover:bg-[#FFD700]/20 transition-colors text-sm font-medium">
              Award Star
            </button>
            <button className="p-4 rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981] hover:bg-[#10B981]/20 transition-colors text-sm font-medium">
              Create Task
            </button>
            <button className="p-4 rounded-xl bg-[#C27AFF]/10 border border-[#C27AFF]/30 text-[#C27AFF] hover:bg-[#C27AFF]/20 transition-colors text-sm font-medium">
              View Reports
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
