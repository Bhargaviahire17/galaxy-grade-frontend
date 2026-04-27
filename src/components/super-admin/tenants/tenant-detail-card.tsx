'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Building2, 
  Globe, 
  Users, 
  Calendar, 
  Edit2, 
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  PauseCircle,
  PlayCircle,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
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
import { EditTenantModal } from './edit-tenant-modal';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import type { Tenant, TenantStatus, UpdateTenantDto } from '@/services/tenants.service';

interface TenantDetailCardProps {
  tenant: Tenant;
  onSuspend: () => void;
  onActivate: () => void;
  onDelete: () => void;
  onEdit: (id: string, data: UpdateTenantDto) => Promise<{ success: boolean; error?: string }>;
}

export function TenantDetailCard({ tenant, onSuspend, onActivate, onDelete, onEdit }: TenantDetailCardProps) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!tenant) {
    return (
      <div className="flex items-center justify-center py-20 text-[#90A1B9]">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        className="text-[#90A1B9] hover:text-white"
        onClick={() => router.push('/super-admin/tenants')}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Organizations
      </Button>

      <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-xl bg-linear-to-br from-blue-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center text-2xl font-bold text-white">
                {tenant?.name?.[0] || '?'}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white uppercase tracking-tight">
                  {tenant?.name || 'Unknown'}
                </h1>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-sm text-[#90A1B9] flex items-center gap-1">
                    <Globe className="h-3 w-3" /> {tenant?.domain ? `${tenant.domain}.galaxygrade.com` : '-'}
                  </span>
                  <StatusBadge status={tenant?.status || 'ACTIVE'} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                className="border-white/10 text-white hover:bg-white/5"
                onClick={() => setEditOpen(true)}
              >
                <Edit2 className="mr-2 h-4 w-4" /> Edit
              </Button>
              {tenant?.status === 'ACTIVE' ? (
                <Button
                  variant="outline"
                  className="border-amber-500/30 text-amber-400 hover:bg-amber-500/10"
                  onClick={onSuspend}
                >
                  <PauseCircle className="mr-2 h-4 w-4" /> Suspend
                </Button>
              ) : (
                <Button
                  variant="outline"
                  className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                  onClick={onActivate}
                >
                  <PlayCircle className="mr-2 h-4 w-4" /> Activate
                </Button>
              )}
              <Button
                variant="outline"
                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={Users}
          label="Users"
          value={`${tenant?.userCount || 0}`}
          subtext={`Total users in organization`}
          color="text-blue-400"
          bgColor="bg-blue-400/10"
        />
        <StatCard
          icon={Building2}
          label="Organization"
          value={tenant?.domain || '-'}
          subtext="Domain identifier"
          color="text-purple-400"
          bgColor="bg-purple-400/10"
        />
        <StatCard
          icon={Calendar}
          label="Created"
          value={formatDate(tenant?.createdAt)}
          subtext={formatDateTime(tenant?.createdAt)}
          color="text-emerald-400"
          bgColor="bg-emerald-400/10"
        />
      </div>

      <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-lg font-medium text-white">Organization Details</CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <DetailRow label="ID" value={tenant?.id || '-'} />
          <Separator className="bg-white/5" />
          <DetailRow label="Name" value={tenant?.name || '-'} />
          <Separator className="bg-white/5" />
          <DetailRow label="Domain" value={tenant?.domain ? `${tenant.domain}.galaxygrade.com` : '-'} />
          <Separator className="bg-white/5" />
          <DetailRow label="Status" value={<StatusBadge status={tenant?.status || 'ACTIVE'} />} />
          <Separator className="bg-white/5" />
          <DetailRow label="Users" value={`${tenant?.userCount || 0} users`} />
          <Separator className="bg-white/5" />
          <DetailRow label="Tasks" value={`${tenant?.taskCount || 0} tasks`} />
          <Separator className="bg-white/5" />
          <DetailRow label="Org Units" value={`${tenant?.orgUnitCount || 0} units`} />
          <Separator className="bg-white/5" />
          <DetailRow label="Created At" value={formatDateTime(tenant?.createdAt)} />
          <Separator className="bg-white/5" />
          <DetailRow label="Updated At" value={formatDateTime(tenant?.updatedAt)} />
        </CardContent>
      </Card>

      <EditTenantModal
        tenant={tenant}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={onEdit}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="bg-[#0F172A] border-[#314158] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Delete Organization</AlertDialogTitle>
            <AlertDialogDescription className="text-[#90A1B9]">
              Are you sure you want to permanently delete{' '}
              <span className="text-white font-semibold">{tenant?.name}</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 text-white hover:bg-white/5 bg-transparent">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-500 text-white"
              onClick={() => {
                setDeleteOpen(false);
                onDelete();
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatusBadge({ status }: { status: TenantStatus }) {
  const config = {
    ACTIVE: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10', label: 'Active' },
    SUSPENDED: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', label: 'Suspended' },
  };

  const { icon: Icon, color, bg, label } = config[status as keyof typeof config] || config.ACTIVE;

  return (
    <Badge 
      variant="outline" 
      className={cn("font-medium", color, bg, "border-current")}
    >
      <Icon className="mr-1 h-3 w-3" />
      {label}
    </Badge>
  );
}

interface StatCardProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  subtext: string;
  color: string;
  bgColor: string;
}

function StatCard({ icon: Icon, label, value, subtext, color, bgColor }: StatCardProps) {
  return (
    <Card className="bg-[#0B1120]/60 border-[#314158]/40 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className={cn("p-2 rounded-lg", bgColor)}>
            <Icon className={cn("h-5 w-5", color)} />
          </div>
          <span className="text-sm text-[#90A1B9]">{label}</span>
        </div>
        <p className={cn("text-xl font-bold", color)}>{value}</p>
        <p className="text-xs text-[#90A1B9] mt-1">{subtext}</p>
      </CardContent>
    </Card>
  );
}

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <span className="text-sm text-[#90A1B9]">{label}</span>
      <span className="text-sm text-white font-medium">{value}</span>
    </div>
  );
}
