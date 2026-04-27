'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Building2, 
  MoreVertical, 
  ExternalLink,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  PauseCircle,
  PlayCircle,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator,
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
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
import { Skeleton } from '@/components/ui/skeleton';
import { EditTenantModal } from './edit-tenant-modal';
import { cn, formatDate } from '@/lib/utils';
import type { Tenant, TenantStatus, UpdateTenantDto } from '@/services/tenants.service';

interface TenantTableProps {
  tenants: Tenant[];
  isLoading: boolean;
  onSuspend: (id: string) => void;
  onActivate: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, data: UpdateTenantDto) => Promise<{ success: boolean; error?: string }>;
}

export function TenantTable({
  tenants: rawTenants,
  isLoading,
  onSuspend,
  onActivate,
  onDelete,
  onEdit,
}: TenantTableProps) {
  const router = useRouter();
  const tenants = Array.isArray(rawTenants) ? rawTenants : [];

  const [editTarget, setEditTarget] = useState<Tenant | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Tenant | null>(null);

  console.log('Tenant ID check:', tenants.map((t) => t.id));

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-16 w-full bg-slate-800/50" />
        ))}
      </div>
    );
  }

  if (tenants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-[#90A1B9]">
        <Building2 className="h-12 w-12 opacity-20 mb-4" />
        <p className="text-lg font-medium">No organizations found</p>
        <p className="text-sm">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 bg-white/5">
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-[#90A1B9]">Organization</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-[#90A1B9]">Domain</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-[#90A1B9]">Status</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-[#90A1B9]">Users</th>
              <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-[#90A1B9]">Created</th>
              <th className="px-6 py-4 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {tenants.map((tenant) => (
              <tr
                key={tenant.id}
                className="hover:bg-white/5 transition-colors group cursor-pointer"
                onClick={() => {
                  console.log('Tenant ID:', tenant.id);
                  router.push(`/super-admin/tenants/${tenant.id}`);
                }}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-linear-to-br from-blue-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center font-bold text-white">
                      {tenant.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight">
                        {tenant.name}
                      </p>
                      <p className="text-xs text-[#90A1B9] flex items-center gap-1">
                        <Globe className="h-3 w-3" /> {tenant.domain}.galaxygrade.com
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-[#90A1B9]">{tenant.domain}</span>
                </td>
                <td className="px-6 py-4">
                  <StatusBadge status={tenant.status} />
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm text-[#90A1B9]">{tenant.userCount || 0} users</span>
                </td>
                <td className="px-6 py-4 text-sm text-[#90A1B9]">
                  {formatDate(tenant.createdAt)}
                </td>
                <td className="px-6 py-4 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-white/10 text-[#90A1B9]">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-[#1E293B] border-[#314158] text-white">
                      <DropdownMenuItem
                        className="focus:bg-white/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log('Tenant ID:', tenant.id);
                          router.push(`/super-admin/tenants/${tenant.id}`);
                        }}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" /> View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="focus:bg-white/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditTarget(tenant);
                        }}
                      >
                        <Edit2 className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-white/10" />
                      {tenant.status === 'ACTIVE' ? (
                        <DropdownMenuItem
                          className="focus:bg-amber-500/20 text-amber-400"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSuspend(tenant.id);
                          }}
                        >
                          <PauseCircle className="mr-2 h-4 w-4" /> Suspend
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          className="focus:bg-emerald-500/20 text-emerald-400"
                          onClick={(e) => {
                            e.stopPropagation();
                            onActivate(tenant.id);
                          }}
                        >
                          <PlayCircle className="mr-2 h-4 w-4" /> Activate
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        className="focus:bg-red-500/20 text-red-400"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(tenant);
                        }}
                      >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      <EditTenantModal
        tenant={editTarget}
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        onSave={async (id, data) => {
          const result = await onEdit(id, data);
          return result;
        }}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-[#0F172A] border-[#314158] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Organization</AlertDialogTitle>
            <AlertDialogDescription className="text-[#90A1B9]">
              Are you sure you want to permanently delete{' '}
              <span className="text-white font-semibold">{deleteTarget?.name}</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white hover:bg-white/5 bg-transparent">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-500 text-white"
              onClick={() => {
                if (deleteTarget) {
                  onDelete(deleteTarget.id);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function StatusBadge({ status }: { status: TenantStatus }) {
  const config = {
    ACTIVE: { icon: CheckCircle2, color: 'text-emerald-400', label: 'Active' },
    SUSPENDED: { icon: AlertTriangle, color: 'text-amber-400', label: 'Suspended' },
  };

  const { icon: Icon, color, label } = config[status] || config.ACTIVE;

  return (
    <div className="flex items-center gap-2">
      <Icon className={cn('h-4 w-4', color)} />
      <span className={cn('text-sm font-medium', color)}>{label}</span>
    </div>
  );
}
