'use client';

import { useEffect, useState } from 'react';
import type { UserWithManager } from '@/services/user.service';
import { userApi } from '@/services/user.service';
import { RoleGuard } from '@/components/auth/role-guard';
import { useUsers } from '@/stores/users.store';
import { useAuth } from '@/stores/auth.store';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { UsersFilters } from './components/users-filters';
import { UsersTable } from './components/users-table';
import { UsersTableSkeleton } from './components/users-table-skeleton';
import { CreateUserModal } from './components/create-user-modal';
import { EditUserModal } from './components/edit-user-modal';
import { DeleteUserModal } from './components/delete-user-modal';
import { AssignManagerModal } from './components/assign-manager-modal';
import { ImportUsersModal } from './components/import-users-modal';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, Users as UsersIcon, Plus, Download, Upload, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

function UsersPageContent() {
  const { user } = useAuth();
  const {
    filteredUsers,
    isLoading,
    isInitialized,
    error,
    fetchUsers,
    refreshUsers,
    clearError,
    openCreateModal,
  } = useUsers();

  // Assign Manager Modal State
  const [assignManagerUser, setAssignManagerUser] = useState<UserWithManager | null>(null);
  const [isAssignManagerOpen, setIsAssignManagerOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    const { error } = await userApi.exportUsers();
    setIsExporting(false);
    if (error) {
      toast.error('Export failed', { description: error });
    } else {
      toast.success('Export complete', { description: 'users CSV downloaded successfully' });
    }
  };

  // Initial data fetch - ONLY ONCE on mount
  useEffect(() => {
    console.log('[UsersPage] Initial mount - calling fetchUsers if needed');
    if (!isInitialized && !isLoading) {
      fetchUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - only run once on mount


  // Show loading skeleton on first load
  if (!isInitialized && isLoading) {
    return (
      <>
        <DashboardHeader pageTitle="User Management" />
        <div className="space-y-6">
          <UsersTableSkeleton />
        </div>
      </>
    );
  }

  // Show error state
  if (error) {
    return (
      <>
        <DashboardHeader pageTitle="User Management" />
        <div className="space-y-6">

          <Card className="glass-card border-destructive/30">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-12 w-12 text-destructive mb-4" />
              <h3 className="text-lg font-semibold text-destructive mb-2">Failed to load users</h3>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                {error}
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={clearError}
                >
                  Dismiss
                </Button>
                <Button
                  onClick={fetchUsers}
                  className="bg-(--galaxy-purple) hover:bg-(--galaxy-purple)/80 text-white"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader
        pageTitle="User Management"
        badge={
          <Badge
            variant="outline"
            className="border-[#6366F1]/30 text-[#7C86FF] bg-[#6366F1]/10 font-rajdhani uppercase tracking-wider"
          >
            <UsersIcon className="h-3 w-3 mr-1" />
            {Array.isArray(filteredUsers) ? filteredUsers.length : 0}
          </Badge>
        }
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
              className="hidden sm:flex border-[#314158] bg-[#0B1120]/60 text-[#90A1B9] hover:bg-[#1E293B] hover:text-white"
            >
              {isExporting
                ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Exporting…</>
                : <><Download className="h-4 w-4 mr-2" />Export</>}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex border-[#314158] bg-[#0B1120]/60 text-[#90A1B9] hover:bg-[#1E293B] hover:text-white"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
            <Button
              onClick={() => openCreateModal()}
              size="sm"
              className="bg-linear-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E0] hover:to-[#7C3AED] text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add User
            </Button>
          </div>
        }
      />

      <div className="space-y-6">

        {/* Filters */}
        <UsersFilters />

        {/* Users Table */}
        {(!Array.isArray(filteredUsers) || filteredUsers.length === 0) ? (
          <Card className="glass-card">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="p-4 rounded-full bg-(--galaxy-purple)/10 mb-4">
                <UsersIcon className="h-8 w-8 text-(--galaxy-purple)" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No users found</h3>
              <p className="text-muted-foreground text-center max-w-md">
                {Array.isArray(filteredUsers) && filteredUsers.length === 0 && isInitialized
                  ? "Try adjusting your filters or search criteria"
                  : "Get started by adding your first team member"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <UsersTable
            users={filteredUsers}
            isLoading={isLoading}
            onAssignManager={(user) => {
              setAssignManagerUser(user);
              setIsAssignManagerOpen(true);
            }}
          />
        )}

        {/* Modals */}
        <CreateUserModal />
        <EditUserModal />
        <DeleteUserModal />
        <AssignManagerModal
          user={assignManagerUser}
          isOpen={isAssignManagerOpen}
          onClose={() => {
            setIsAssignManagerOpen(false);
            setAssignManagerUser(null);
          }}
        />
        <ImportUsersModal
          isOpen={isImportOpen}
          onClose={() => setIsImportOpen(false)}
        />
      </div>
    </div>
  );
}

export default function UsersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN', 'HEAD']}>
      <UsersPageContent />
    </RoleGuard>
  );
}
