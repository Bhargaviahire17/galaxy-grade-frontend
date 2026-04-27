'use client';

import { useTenants } from '@/hooks/use-tenants';
import { CreateTenantForm } from '@/components/super-admin/tenants/create-tenant-form';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { SuperAdminRoute } from '@/components/auth/super-admin-route';

function CreateTenantPageContent() {
  const { createTenant } = useTenants();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <DashboardHeader pageTitle="Create Organization" />
      <div className="px-6 md:px-8 lg:px-10 pb-8">
        <CreateTenantForm onSubmit={createTenant} />
      </div>
    </div>
  );
}

export default function CreateTenantPage() {
  return (
    <SuperAdminRoute>
      <CreateTenantPageContent />
    </SuperAdminRoute>
  );
}
