'use client';

import { useRouter } from 'next/navigation';
import { useTenants } from '@/hooks/use-tenants';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus, FileText, Building2, Users, TrendingUp } from 'lucide-react';
import { useAuth } from '@/stores/auth.store';
import { AccessDenied } from '@/components/auth/access-denied';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';

const parseDate = (date?: string | Date): Date | null => {
  if (!date) return null;
  const d = new Date(date);
  return isNaN(d.getTime()) ? null : d;
};

const getRelativeTime = (date?: string | Date) => {
  const d = parseDate(date);
  return d ? formatDistanceToNow(d, { addSuffix: true }) : '—';
};

// Simple stats card component using data from useTenants
function SimpleStatCard({ title, value, icon: Icon, isLoading }: { 
  title: string; 
  value: number | string; 
  icon: React.ElementType;
  isLoading?: boolean;
}) {
  return (
    <div className="bg-[#0B1120]/60 border border-[#314158]/40 backdrop-blur-sm rounded-lg p-4">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-blue-500/10">
          <Icon className="h-5 w-5 text-blue-400" />
        </div>
        <div>
          <p className="text-sm text-[#90A1B9]">{title}</p>
          {isLoading ? (
            <Skeleton className="h-6 w-16 bg-slate-800/50 mt-1" />
          ) : (
            <p className="text-xl font-bold text-white">{value}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function SuperAdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  const { tenants: safeTenants, totalTenants, isLoading: tenantsLoading } = useTenants();

  // Security check - only SUPER_ADMIN can access
  if (user && user.role !== 'SUPER_ADMIN') {
    return (
      <AccessDenied
        title="Restricted Sector"
        description="You've attempted to enter the System Oversight core without SUPER_ADMIN authorization."
      />
    );
  }

  const recentTenants = safeTenants
    .slice()
    .sort((a, b) => (parseDate(b.createdAt)?.getTime() ?? 0) - (parseDate(a.createdAt)?.getTime() ?? 0))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <DashboardHeader
        pageTitle="System Oversight"
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={() => router.push('/logs')}
              className="border-white/10 text-[#90A1B9] hover:text-white hover:bg-white/5"
            >
              <FileText className="mr-2 h-4 w-4" /> View Logs
            </Button>
            <Button asChild className="bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all">
              <Link href="/super-admin/tenants/create">
                <Plus className="mr-2 h-4 w-4" /> New Organization
              </Link>
            </Button>
          </div>
        }
      />

      {/* Stats Section - Computed from useTenants data */}
      {/* ✅ Stats calculated from safeTenants array */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SimpleStatCard 
          title="Total Organizations" 
          value={totalTenants} 
          icon={Building2}
          isLoading={tenantsLoading}
        />
        <SimpleStatCard
          title="Recent Created"
          value={safeTenants.length}
          icon={TrendingUp}
          isLoading={tenantsLoading}
        />
        <SimpleStatCard
          title="Total Users"
          value={safeTenants.reduce((sum, t) => sum + (t.userCount || 0), 0)}
          icon={Users}
          isLoading={tenantsLoading}
        />
        <SimpleStatCard
          title="Active Now"
          value={safeTenants.filter(t => t.status === 'ACTIVE').length}
          icon={Building2}
          isLoading={tenantsLoading}
        />
      </div>

      {/* Recent Organizations */}
      <Card className="bg-[#0B1120]/40 border-[#314158]/20">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm text-[#90A1B9] uppercase tracking-widest font-bold">Recent Organizations</CardTitle>
            <Button asChild variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300 hover:bg-blue-400/10 text-xs">
              <Link href="/super-admin/tenants">View All</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {tenantsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full bg-slate-800/50 rounded-lg" />
                ))}
              </div>
            ) : recentTenants.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-1">
                <p className="text-white font-medium">No organizations yet</p>
                <p className="text-slate-400 text-xs">Create your first organization</p>
              </div>
            ) : (
              recentTenants.map((tenant) => (
                <div
                  key={tenant.id}
                  onClick={() => router.push(`/super-admin/tenants/${tenant.id}`)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                >
                  {/* Avatar */}
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-300 font-bold text-sm uppercase">
                    {tenant.name.charAt(0)}
                  </div>

                  {/* Name + Domain */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold truncate">{tenant.name}</p>
                    <p className="text-[#90A1B9] text-xs truncate">{tenant.domain}</p>
                  </div>

                  {/* Users */}
                  <span className="text-slate-400 text-xs whitespace-nowrap">{tenant.userCount ?? 0} users</span>

                  {/* Status badge */}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${
                    tenant.status === 'ACTIVE'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-amber-500/15 text-amber-400'
                  }`}>
                    {tenant.status === 'ACTIVE' ? 'Active' : 'Suspended'}
                  </span>

                  {/* Relative time */}
                  <span className="text-slate-500 text-xs whitespace-nowrap">
                    {getRelativeTime(tenant.createdAt)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
    </div>
  );
}

export default SuperAdminDashboard;
