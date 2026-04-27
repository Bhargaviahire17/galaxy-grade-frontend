'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useUsers } from '@/stores/users.store';
import { ROLE_DISPLAY } from '@/services/user.service';
import { Loader2, AlertTriangle, UserCheck, UserX } from 'lucide-react';

export function DeleteUserModal() {
  const {
    isDeleteModalOpen,
    closeDeleteModal,
    toggleUserStatus,
    deletingUser,
    error: storeError,
  } = useUsers();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!deletingUser) return;

    setIsSubmitting(true);
    await toggleUserStatus(deletingUser.id, !deletingUser.isActive);
    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (!isSubmitting) {
      closeDeleteModal();
    }
  };

  if (!deletingUser) return null;

  const isDeactivating = deletingUser.isActive;
  const roleDisplay = ROLE_DISPLAY[deletingUser.role] ?? {
    color: '#94A3B8',
    label: deletingUser.role,
  };

  return (
    <Dialog open={isDeleteModalOpen} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-hidden flex flex-col sm:max-w-md glass-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isDeactivating ? (
              <>
                <UserX className="h-5 w-5 text-red-400" />
                <span className="gradient-text">Deactivate User</span>
              </>
            ) : (
              <>
                <UserCheck className="h-5 w-5 text-emerald-400" />
                <span className="gradient-text">Activate User</span>
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {isDeactivating
              ? 'This user will no longer be able to access the system.'
              : 'This user will regain access to the system.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 px-6 py-4">
          {storeError && (
            <Alert variant="destructive">
              <AlertDescription>{storeError}</AlertDescription>
            </Alert>
          )}

          {/* User Info Card */}
          <div className="p-4 rounded-lg bg-secondary/50 space-y-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border border-border/50">
                <AvatarFallback
                  className="text-lg font-medium"
                  style={{
                    backgroundColor: roleDisplay?.color
                      ? `${roleDisplay.color}20`
                      : '#334155',
                    color: roleDisplay?.color ?? '#94A3B8',
                  }}
                >
                  {deletingUser.name.split(' ').map((n) => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{deletingUser.name}</p>
                <p className="text-sm text-muted-foreground">{deletingUser.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Role:</span>
              <span
                className="font-medium px-2 py-0.5 rounded-full text-xs"
                style={{
                  backgroundColor: roleDisplay?.color
                    ? `${roleDisplay.color}20`
                    : '#334155',
                  color: roleDisplay?.color ?? '#94A3B8',
                }}
              >
                {roleDisplay?.label ?? deletingUser.role}
              </span>
            </div>
          </div>

          {isDeactivating && (
            <Alert className="bg-yellow-500/10 border-yellow-500/20">
              <AlertTriangle className="h-4 w-4 text-yellow-400" />
              <AlertDescription className="text-yellow-400">
                Deactivating this user will prevent them from logging in. Their data will be preserved.
              </AlertDescription>
            </Alert>
          )}

          <DialogFooter className="gap-2 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isSubmitting}
              className={
                isDeactivating
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-emerald-500 hover:bg-emerald-600 text-white'
              }
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {isDeactivating ? 'Deactivating...' : 'Activating...'}
                </>
              ) : isDeactivating ? (
                'Deactivate User'
              ) : (
                'Activate User'
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
