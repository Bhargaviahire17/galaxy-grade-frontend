'use client';

import { useState, useMemo } from 'react';
import { useUsers, ROLE_HIERARCHY } from '@/stores/users.store';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ManagerSelect } from '@/components/common/ManagerSelect';
import { UserCheck, AlertCircle, Users, CheckCircle2, X, Crown, Shield, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserWithManager } from '@/services/user.service';
import type { UserRole } from '@/lib/types';

interface AssignManagerModalProps {
  user: UserWithManager | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AssignManagerModal({ user, isOpen, onClose }: AssignManagerModalProps) {
  const { assignManager, getManagers, users } = useUsers();
  
  const [selectedManagerId, setSelectedManagerId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Get available managers based on user's role (HEAD, ADMIN, LEAD roles)
  const availableManagers = useMemo<Array<{ id: string; name: string; role: UserRole }>>(() => {
    if (!user) return [];
    
    return getManagers().filter(m => {
      // Don't show the user themselves
      if (m.id === user.id) return false;
      // Only show eligible manager roles
      return (m.role === 'HEAD' || m.role === 'ADMIN' || m.role === 'LEAD') && m.isActive;
    }).map(m => ({
      id: m.id,
      name: m.name,
      role: m.role,
    }));
  }, [getManagers, user]);

  // Helper to get role display config
  const getRoleConfig = (role: string) => {
    const configs: Record<string, { label: string; color: string; icon: React.ElementType }> = {
      ADMIN: { label: 'Admin', color: 'text-purple-400', icon: Crown },
      HEAD: { label: 'Head', color: 'text-blue-400', icon: Shield },
      LEAD: { label: 'Lead', color: 'text-emerald-400', icon: Users },
      EMPLOYEE: { label: 'Employee', color: 'text-gray-400', icon: Users },
    };
    return configs[role] || configs.EMPLOYEE;
  };

  // Reset form when modal opens/closes
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedManagerId(null);
      setFormError(null);
      setSuccess(false);
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    setFormError(null);

    const result = await assignManager(user.id, selectedManagerId);
    
    setIsSubmitting(false);

    if (result.success) {
      setSuccess(true);
      // Auto close after success
      setTimeout(() => {
        handleOpenChange(false);
      }, 1500);
    } else {
      setFormError(result.error || 'Failed to assign manager');
    }
  };

  if (!user) return null;

  // Success state
  if (success) {
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col bg-[rgba(17,24,39,0.95)] border border-[rgba(99,102,241,0.2)] backdrop-blur-xl p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold">Manager Assigned</DialogTitle>
                <DialogDescription className="text-muted-foreground mt-1">
                  {selectedManagerId 
                    ? `${availableManagers.find(m => m.id === selectedManagerId)?.name} is now managing ${user.name}`
                    : `Manager removed from ${user.name}`
                  }
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  // Determine if this is a change or initial assignment
  const hasExistingManager = !!user?.manager;
  const isSelectionChanged = selectedManagerId !== (user?.manager?.id || null);
  const canSubmit = isSelectionChanged && !isSubmitting;

  // Get helper text based on user role
  const getHelperText = () => {
    switch (user?.role) {
      case 'EMPLOYEE': return 'Only Leads or Heads can manage Employees';
      case 'LEAD': return 'Only Heads can manage Leads';
      case 'HEAD': return 'Only Admins can manage Heads';
      default: return '';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col bg-[rgba(17,24,39,0.95)] border border-[rgba(99,102,241,0.2)] backdrop-blur-xl p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-white/10">
          <DialogTitle className="gradient-text text-xl">
            {hasExistingManager ? 'Change Manager' : 'Assign Manager'}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground mt-1">
            {hasExistingManager 
              ? `Update reporting manager for ${user.name}`
              : `Select a manager for ${user.name}`
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <DialogBody className="flex-1 overflow-y-auto space-y-6 py-6 px-6 min-h-0">
            
            {/* ── Team Member Section ── */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Team Member
              </h3>
              <div className="p-4 bg-[#1E293B] rounded-xl border border-[#314158]">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#314158]/50 flex items-center justify-center">
                    <Users className="h-4 w-4 text-[#90A1B9]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{user.name}</p>
                    <p className="text-xs text-[#62748E] truncate">{user.email}</p>
                  </div>
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full shrink-0',
                    'bg-[#314158]/50 text-[#90A1B9]'
                  )}>
                    {user.role}
                  </span>
                </div>
              </div>
            </div>

            {/* ── Current Manager Section ── */}
            {hasExistingManager && (
              <div className="space-y-4 pt-4 border-t border-white/5">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Current Manager
                </h3>
                <div className="p-4 bg-[#1E293B] rounded-xl border border-[#314158]">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#6366F1]/10 flex items-center justify-center">
                      {(() => {
                        const RoleIcon = getRoleConfig(user.manager!.role).icon;
                        return <RoleIcon className="h-4 w-4 text-[#6366F1]" />;
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{user.manager!.name}</p>
                      <p className="text-xs text-[#62748E] truncate">{user.manager!.email}</p>
                    </div>
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full shrink-0',
                      getRoleConfig(user.manager!.role).color.replace('text-', 'bg-').replace('400', '500/20'),
                      getRoleConfig(user.manager!.role).color
                    )}>
                      {getRoleConfig(user.manager!.role).label}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ── New Manager Section ── */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-[#90A1B9]">
                  {hasExistingManager ? 'New Manager' : 'Select Manager'}
                </Label>
                {selectedManagerId && (
                  <button
                    type="button"
                    onClick={() => setSelectedManagerId(null)}
                    className="text-xs text-muted-foreground hover:text-white transition-colors"
                  >
                    Clear selection
                  </button>
                )}
              </div>
              
              <ManagerSelect
                value={selectedManagerId || ''}
                managers={availableManagers}
                hint={user.role === 'EMPLOYEE' ? 'Must be a Lead or Head' : user.role === 'LEAD' ? 'Must be a Head' : 'Must be an Admin'}
                onChange={(id) => setSelectedManagerId(id || null)}
              />

              {/* Helper Text */}
              <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <AlertCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-400/80">
                  {getHelperText()}
                </p>
              </div>
            </div>

            {/* ── Error Alert ── */}
            {formError && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                <p className="text-sm text-red-400">{formError}</p>
              </div>
            )}
          </DialogBody>

          <DialogFooter className="px-6 py-4 border-t border-white/10 gap-3">
            {/* Left: Remove Manager (only if has manager) */}
            {hasExistingManager && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedManagerId(null);
                  setTimeout(() => {
                    const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
                    handleSubmit(fakeEvent);
                  }, 0);
                }}
                disabled={isSubmitting || selectedManagerId === null}
                className={cn(
                  'border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 mr-auto',
                  (isSubmitting || selectedManagerId === null) && 'opacity-50 cursor-not-allowed'
                )}
              >
                <X className="h-4 w-4 mr-2" />
                Remove Manager
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
              className="border-[#314158] hover:border-[#6366F1]/50 hover:bg-white/5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                'bg-[#6366F1] hover:bg-[#5558E3] text-white transition-all',
                !canSubmit && 'opacity-50 cursor-not-allowed'
              )}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {hasExistingManager ? 'Updating...' : 'Assigning...'}
                </>
              ) : (
                <>
                  <UserCheck className="h-4 w-4 mr-2" />
                  {hasExistingManager 
                    ? (selectedManagerId ? 'Update Manager' : 'Remove Manager')
                    : 'Assign Manager'
                  }
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
