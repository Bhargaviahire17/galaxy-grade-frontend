'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useTenants } from '@/hooks/use-tenants';
import type { UpdateTenantDto } from '@/services/tenants.service';
import { TenantTable } from '@/components/super-admin/tenants/tenant-table';
import { TenantStatsCards } from '@/components/super-admin/tenants/tenant-stats-cards';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Building2, 
  Plus, 
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/stores/auth.store';
import { AccessDenied } from '@/components/auth/access-denied';
import { SuperAdminRoute } from '@/components/auth/super-admin-route';

const ITEMS_PER_PAGE = 10;

function TenantsPageContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);

  // Stabilize params with useMemo to prevent cache key changes
  const tenantQueryParams = useMemo(() => ({
    search,
    status: statusFilter,
    page: currentPage,
    limit: ITEMS_PER_PAGE,
  }), [search, statusFilter, currentPage]);

  const { 
    tenants, 
    totalTenants, 
    totalPages, 
    isLoading, 
    suspendTenant, 
    activateTenant, 
    deleteTenant,
    updateTenant,
    refresh 
  } = useTenants(tenantQueryParams);

  // Compute stats from tenants data (single API call instead of 2)
  const stats = useMemo(() => {
    if (!tenants.length) return null;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const totalUsers = tenants.reduce((sum, t) => sum + (t.userCount || 0), 0);
    return {
      totalTenants,
      activeTenants: tenants.filter((t) => t.status === 'ACTIVE').length,
      totalUsers,
      averageUsersPerTenant: totalTenants > 0 ? totalUsers / totalTenants : 0,
      newTenantsThisMonth: tenants.filter((t) => t.createdAt && new Date(t.createdAt) >= startOfMonth).length,
    };
  }, [tenants, totalTenants]);

  // Security check
  if (user && user.role !== 'SUPER_ADMIN') {
    return (
      <AccessDenied 
        title="Access Denied" 
        description="Only SUPER_ADMIN can access tenant management." 
      />
    );
  }

  const handleEdit = async (id: string, data: UpdateTenantDto) => {
    const result = await updateTenant(id, data);
    if (result.success) {
      toast.success('Organization updated');
    } else {
      toast.error(result.error || 'Failed to update organization');
    }
    return result;
  };

  const handleSuspend = async (id: string) => {
    const result = await suspendTenant(id);
    if (result.success) {
      toast.success('Organization suspended');
    } else {
      toast.error(result.error || 'Failed to suspend organization');
    }
  };

  const handleActivate = async (id: string) => {
    const result = await activateTenant(id);
    if (result.success) {
      toast.success('Organization activated');
    } else {
      toast.error(result.error || 'Failed to activate organization');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this organization? This action cannot be undone.')) {
      return;
    }
    const result = await deleteTenant(id);
    if (result.success) {
      toast.success('Organization deleted');
    } else {
      toast.error(result.error || 'Failed to delete organization');
    }
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value === 'all' ? '' : value);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        pageTitle="Organization Management"
        actions={
          <Button
            onClick={() => router.push('/super-admin/tenants/create')}
            className="bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
          >
            <Plus className="mr-2 h-4 w-4" /> Create Organization
          </Button>
        }
      />

      <div className="space-y-6">
        {/* Stats Cards */}
        <TenantStatsCards stats={stats} isLoading={isLoading} />

        {/* Actions Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            {/* Search */}
            <div className="relative w-full sm:w-80 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#90A1B9] group-focus-within:text-blue-400 transition-colors" />
              <Input 
                placeholder="Search organizations..." 
                className="pl-10 bg-[#0F172A]/40 border-[#314158]/50 focus:border-blue-500/50 focus:ring-blue-500/20 transition-all"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>

            {/* Filters */}
            <Select value={statusFilter || 'all'} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-full sm:w-40 bg-[#0F172A]/40 border-[#314158]/50">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-[#1E293B] border-[#314158]">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Tenants Table */}
        <div className="bg-[#0B1120]/60 border border-[#314158]/40 backdrop-blur-sm rounded-lg overflow-hidden">
          <TenantTable 
            tenants={tenants} 
            isLoading={isLoading} 
            onSuspend={handleSuspend}
            onActivate={handleActivate}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#90A1B9]">
              Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, totalTenants)} of {totalTenants} organizations
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1 || isLoading}
                className="border-white/10 text-white hover:bg-white/5 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-white px-4">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || isLoading}
                className="border-white/10 text-white hover:bg-white/5 disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TenantsPage() {
  return (
    <SuperAdminRoute>
      <TenantsPageContent />
    </SuperAdminRoute>
  );
}
