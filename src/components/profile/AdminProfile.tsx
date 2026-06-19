'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAdminProfile } from '@/hooks/useAdminProfile';
import { ChangePasswordCard } from '@/components/profile/shared/ChangePasswordCard';
import { 
  User, 
  Mail, 
  Building2, 
  Shield, 
  Clock, 
  Lock,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { safeRelativeTime, safeFullDate } from '@/lib/date';

interface SectionCardProps {
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
}

function SectionCard({ title, description, icon: Icon, children, className }: SectionCardProps) {
  return (
    <Card className={cn("glass-card rounded-xl border-[#314158]/30", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-[#6366F1]/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-[#6366F1]" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-white">{title}</CardTitle>
            {description && <CardDescription className="text-xs text-[#62748E]">{description}</CardDescription>}
          </div>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}


export function AdminProfile() {
  const { data, loading, error, refresh } = useAdminProfile();

  if (error && !data) {
    return (
      <div className="glass-card rounded-xl border-[#EF4444]/30 bg-[#EF4444]/10 p-8 text-center">
        <AlertCircle className="h-12 w-12 text-[#EF4444] mx-auto mb-4" />
        <h3 className="text-lg font-bold text-white mb-2">Failed to Load Admin Profile</h3>
        <p className="text-[#90A1B9] mb-4">{error}</p>
        <Button onClick={refresh} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    );
  }

  const identity = data?.identity;

  return (
    <div className="space-y-4">
      {/* SECTION 1: Admin Identity */}
      <SectionCard 
        title="Admin Identity" 
        description="System administrator account information"
        icon={Shield}
        className="border-l-4 border-l-[#6366F1]"
      >
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-xl bg-linear-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shrink-0">
            <User className="h-8 w-8 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              {loading ? (
                <Skeleton className="h-6 w-40 bg-[#1E293B]" />
              ) : (
                <h2 className="text-xl font-bold text-white font-orbitron">{identity?.name}</h2>
              )}
              <Badge 
                variant={identity?.accountStatus === 'Active' ? 'default' : 'destructive'}
                className={cn(
                  "border",
                  identity?.accountStatus === 'Active' 
                    ? "bg-[#10B981]/20 text-[#10B981] border-[#10B981]/30" 
                    : "bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/30"
                )}
              >
                {identity?.accountStatus || 'Active'}
              </Badge>
              <Badge className="bg-[#6366F1]/20 text-[#6366F1] border-[#6366F1]/30">
                {identity?.role || 'ADMIN'}
              </Badge>
            </div>
            
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-[#90A1B9]">
                <Mail className="h-4 w-4 text-[#62748E]" />
                {loading ? <Skeleton className="h-4 w-32 bg-[#1E293B]" /> : identity?.email}
              </div>
              <div className="flex items-center gap-2 text-[#90A1B9]">
                <Building2 className="h-4 w-4 text-[#62748E]" />
                {loading ? <Skeleton className="h-4 w-32 bg-[#1E293B]" /> : identity?.organization}
              </div>
              {(loading || identity?.lastLoginAt) && (
                <div className="flex items-center gap-2 text-[#90A1B9]">
                  <Clock className="h-4 w-4 text-[#62748E]" />
                  {loading ? (
                    <Skeleton className="h-4 w-32 bg-[#1E293B]" />
                  ) : (
                    <span>Last login: <span className="text-white">{safeRelativeTime(identity?.lastLoginAt)}</span></span>
                  )}
                </div>
              )}
              {(loading || identity?.createdAt) && (
                <div className="flex items-center gap-2 text-[#90A1B9]">
                  <Shield className="h-4 w-4 text-[#62748E]" />
                  {loading ? (
                    <Skeleton className="h-4 w-32 bg-[#1E293B]" />
                  ) : (
                    <span>Created: <span className="text-white">{safeFullDate(identity?.createdAt)}</span></span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 2: Security & Access Control */}
      <SectionCard 
        title="Security & Access Control" 
        description="Account security settings"
        icon={Lock}
        className="border-l-4 border-l-[#EF4444]"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <ChangePasswordCard />
        </div>
      </SectionCard>

      
      {/* Data Freshness */}
      <div className="flex items-center justify-end text-xs text-[#62748E] px-1">
        <Button variant="ghost" size="sm" onClick={refresh} className="h-6 gap-1 text-[#90A1B9] hover:text-white">
          <RefreshCw className="h-3 w-3" />
          Refresh
        </Button>
      </div>
    </div>
  );
}

export default AdminProfile;
