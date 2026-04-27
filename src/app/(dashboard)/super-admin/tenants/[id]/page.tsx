'use client';

import { useParams, useRouter } from 'next/navigation';
import { useTenant, useTenants } from '@/hooks/use-tenants';
import { TenantDetailCard } from '@/components/super-admin/tenants/tenant-detail-card';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { SuperAdminRoute } from '@/components/auth/super-admin-route';
import { Skeleton } from '@/components/ui/skeleton';
import { roleDisplayNames } from '@/lib/navigation';
import { useAuth } from '@/stores/auth.store';
import { toast } from 'sonner';

function TenantDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const tenantId = params.id as string;

  const { tenant, isLoading, error, refresh } = useTenant(tenantId);
  const { suspendTenant, activateTenant, deleteTenant, updateTenant } = useTenants();

  const handleSuspend = async () => {
    const result = await suspendTenant(tenantId);
    if (result.success) {
      toast.success('Organization suspended');
    } else {
      toast.error(result.error || 'Failed to suspend organization');
    }
  };

  const handleActivate = async () => {
    const result = await activateTenant(tenantId);
    if (result.success) {
      toast.success('Organization activated');
    } else {
      toast.error(result.error || 'Failed to activate organization');
    }
  };

  const handleDelete = async () => {
    const result = await deleteTenant(tenantId);
    if (result.success) {
      toast.success('Organization deleted');
      router.push('/super-admin/tenants');
    } else {
      toast.error(result.error || 'Failed to delete organization');
    }
  };

  const handleEdit = async (id: string, data: import('@/services/tenants.service').UpdateTenantDto) => {
    const result = await updateTenant(id, data);
    if (result.success) {
      toast.success('Organization updated');
      await refresh();
    } else {
      toast.error(result.error || 'Failed to update organization');
    }
    return result;
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="px-10 py-4 border-b border-[#314158]/30 bg-[#0F172A]/80 backdrop-blur-xl sticky top-0 z-30 -mx-6 -mt-6 mb-6">
          <DashboardHeader 
            pageTitle="Organization Details" 
            userRole={user?.role ? roleDisplayNames[user.role] : 'System Overlord'}
            userRoleType="SUPER_ADMIN"
          />
        </div>
        <div className="px-6 space-y-6">
          <Skeleton className="h-32 bg-slate-800/50" />
          <div className="grid grid-cols-3 gap-6">
            <Skeleton className="h-24 bg-slate-800/50" />
            <Skeleton className="h-24 bg-slate-800/50" />
            <Skeleton className="h-24 bg-slate-800/50" />
          </div>
          <Skeleton className="h-96 bg-slate-800/50" />
        </div>
      </div>
    );
  }

  if (error || !tenant) {
    return (
      <div className="space-y-8">
        <div className="px-10 py-4 border-b border-[#314158]/30 bg-[#0F172A]/80 backdrop-blur-xl sticky top-0 z-30 -mx-6 -mt-6 mb-6">
          <DashboardHeader 
            pageTitle="Organization Details" 
            userRole={user?.role ? roleDisplayNames[user.role] : 'System Overlord'}
            userRoleType="SUPER_ADMIN"
          />
        </div>
        <div className="px-6 py-20 text-center">
          <p className="text-red-400">{error || 'Organization not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="px-10 py-4 border-b border-[#314158]/30 bg-[#0F172A]/80 backdrop-blur-xl sticky top-0 z-30 -mx-6 -mt-6 mb-6">
        <DashboardHeader 
          pageTitle={tenant.name} 
          userRole={user?.role ? roleDisplayNames[user.role] : 'System Overlord'}
          userRoleType="SUPER_ADMIN"
        />
      </div>

      <div className="px-6 pb-10">
        <TenantDetailCard 
          tenant={tenant} 
          onSuspend={handleSuspend}
          onActivate={handleActivate}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
      </div>
    </div>
  );
}

export default function TenantDetailPage() {
  return (
    <SuperAdminRoute>
      <TenantDetailPageContent />
    </SuperAdminRoute>
  );
}
