'use client';

import { 
  Building2, 
  Globe, 
  Users, 
  Calendar, 
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn, formatDate, formatDateTime } from '@/lib/utils';
import type { Tenant, TenantStatus, UpdateTenantDto } from '@/services/tenants.service';

interface TenantDetailCardProps {
  tenant: Tenant;
  onSuspend: () => void;
  onActivate: () => void;
  onDelete: () => void;
  onEdit: (id: string, data: UpdateTenantDto) => Promise<{ success: boolean; error?: string }>;
}

export function TenantDetailCard({ tenant }: TenantDetailCardProps) {
  return (
    <div className="space-y-6">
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
