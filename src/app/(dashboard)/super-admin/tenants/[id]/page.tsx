'use client';

import { useParams, useRouter } from 'next/navigation';
import { useTenant, useTenants } from '@/hooks/use-tenants';
import { TenantDetailCard } from '@/components/super-admin/tenants/tenant-detail-card';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { SuperAdminRoute } from '@/components/auth/super-admin-route';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Edit2, PauseCircle, PlayCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { EditTenantModal } from '@/components/super-admin/tenants/edit-tenant-modal';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

function TenantDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const tenantId = params.id as string;

  const { tenant, isLoading, error, refresh } = useTenant(tenantId);
  const { suspendTenant, activateTenant, deleteTenant, updateTenant } = useTenants();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleSuspend = async () => {
    const result = await suspendTenant(tenantId);
    if (result.success) {
      toast.success('Organization suspended');
      await refresh();
    } else {
      toast.error(result.error || 'Failed to suspend organization');
    }
  };

  const handleActivate = async () => {
    const result = await activateTenant(tenantId);
    if (result.success) {
      toast.success('Organization activated');
      await refresh();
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

  const backNav = (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => router.push('/super-admin/tenants')}
      className="text-[#90A1B9] hover:text-white hover:bg-white/5 -ml-2"
    >
      <ArrowLeft className="h-4 w-4 mr-1.5" />
      Organizations
    </Button>
  );

  if (isLoading) {
    return (
      <>
        <DashboardHeader pageTitle="Organization Details" actions={backNav} />
        <div className="space-y-6">
          <Skeleton className="h-32 bg-slate-800/50" />
          <div className="grid grid-cols-3 gap-6">
            <Skeleton className="h-24 bg-slate-800/50" />
            <Skeleton className="h-24 bg-slate-800/50" />
            <Skeleton className="h-24 bg-slate-800/50" />
          </div>
          <Skeleton className="h-96 bg-slate-800/50" />
        </div>
      </>
    );
  }

  if (error || !tenant) {
    return (
      <>
        <DashboardHeader pageTitle="Organization Details" actions={backNav} />
        <div className="py-20 text-center">
          <p className="text-red-400">{error || 'Organization not found'}</p>
        </div>
      </>
    );
  }

  const navbarActions = (
    <div className="flex items-center gap-2">
      {backNav}
      <div className="w-px h-5 bg-white/10" />
      <Button
        variant="outline"
        size="sm"
        className="border-white/10 text-white hover:bg-white/5"
        onClick={() => setEditOpen(true)}
      >
        <Edit2 className="h-3.5 w-3.5 mr-1.5" /> Edit
      </Button>
      {tenant.status === 'ACTIVE' ? (
        <Button
          variant="outline"
          size="sm"
          className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
          onClick={handleSuspend}
        >
          <PauseCircle className="h-3.5 w-3.5 mr-1.5" /> Suspend
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
          onClick={handleActivate}
        >
          <PlayCircle className="h-3.5 w-3.5 mr-1.5" /> Activate
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        className="border-red-500/30 text-red-400 hover:bg-red-500/10"
        onClick={() => setDeleteOpen(true)}
      >
        <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
      </Button>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <DashboardHeader pageTitle={tenant.name} actions={navbarActions} />

      <TenantDetailCard
        tenant={tenant}
        onSuspend={handleSuspend}
        onActivate={handleActivate}
        onDelete={handleDelete}
        onEdit={handleEdit}
      />

      <EditTenantModal
        tenant={tenant}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleEdit}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="bg-[#0F172A] border-[#314158] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Organization</AlertDialogTitle>
            <AlertDialogDescription className="text-[#90A1B9]">
              Are you sure you want to permanently delete{' '}
              <span className="text-white font-semibold">{tenant.name}</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white hover:bg-white/5 bg-transparent">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-500 text-white"
              onClick={() => { setDeleteOpen(false); handleDelete(); }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
