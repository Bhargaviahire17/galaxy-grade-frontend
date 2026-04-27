'use client';

import { useEffect } from 'react';
import { useAuth } from '@/stores/auth.store';
import { useConfig } from '@/stores/config.store';
import { AccessDenied } from '@/components/auth/access-denied';
import { StarLimitsSection } from './components/star-limits-section';
import { StarUsageSection } from './components/star-usage-section';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Eye } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

export default function CommandCenterPage() {
  const { user, isLoading: isUserLoading, hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');
  const isHead = hasRole('HEAD');
  const canAccess = isAdmin || isHead;
  const canConfigure = isAdmin;

  const {
    organizedLimits,
    starUsage,
    isLoadingLimits,
    isLoadingUsage,
    limitsError,
    usageError,
    fetchStarLimits,
    fetchStarUsage,
    clearErrors,
  } = useConfig();

  useEffect(() => {
    if (canAccess) {
      fetchStarLimits();
      fetchStarUsage();
    }
  }, [canAccess, fetchStarLimits, fetchStarUsage]);

  if (isUserLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 bg-[#1E293B]" />
        <Skeleton className="h-96 bg-[#1E293B]" />
      </div>
    );
  }

  // Guard: No user
  if (!user) {
    return null;
  }

  // Guard: Admin and Head only
  if (!canAccess) {
    return (
      <AccessDenied
        title="Command Center Access Denied"
        description="The Command Center is restricted to Galaxy Controllers (ADMIN) and Commanders (HEAD). This area contains system-level configuration settings."
      />
    );
  }

  const hasErrors = limitsError || usageError;

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div>
        <h1 className="text-3xl font-bold text-white font-orbitron tracking-tight">Command Center</h1>
        <p className="text-[#90A1B9] mt-1 text-sm">
          {canConfigure
            ? "Configure star limits and monitor usage across your organization"
            : "View star limits and usage data across your organization"}
        </p>
      </div>

      {!canConfigure && (
        <Alert className="bg-blue-500/10 border-blue-500/20">
          <Eye className="h-4 w-4 text-blue-400" />
          <AlertTitle className="text-blue-400">View Only Mode</AlertTitle>
          <AlertDescription className="text-blue-300/80">
            As a Commander (HEAD), you can view star limits and usage data but cannot modify configuration. Contact a Galaxy Controller (ADMIN) to make changes.
          </AlertDescription>
        </Alert>
      )}

      {hasErrors && (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error Loading Data</AlertTitle>
          <AlertDescription className="flex flex-col gap-2">
            {limitsError && <span>Star Limits: {limitsError}</span>}
            {usageError && <span>Star Usage: {usageError}</span>}
            <Button
              variant="outline"
              size="sm"
              className="w-fit mt-2"
              onClick={() => {
                clearErrors();
                fetchStarLimits();
                fetchStarUsage();
              }}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <StarLimitsSection
        limits={organizedLimits}
        isLoading={isLoadingLimits}
        readOnly={!canConfigure}
      />

      <StarUsageSection
        usage={starUsage}
        isLoading={isLoadingUsage}
      />
    </div>
  );
}
