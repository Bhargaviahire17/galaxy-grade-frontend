'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Users } from 'lucide-react';
import type { UserWithManager } from '@/services/user.service';

interface DeactivateConfirmModalProps {
  user: UserWithManager | null;
  subordinateCount: number;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function DeactivateConfirmModal({
  user,
  subordinateCount,
  isOpen,
  onClose,
  onConfirm,
  isLoading = false
}: DeactivateConfirmModalProps) {
  if (!user) return null;

  const hasSubordinates = subordinateCount > 0;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-[#0B1120] border-[#314158]/50 text-white">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-500/20 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-red-400" />
            </div>
            <div>
              <DialogTitle className="text-white">
                {user.isActive ? 'Deactivate User?' : 'Activate User?'}
              </DialogTitle>
              <DialogDescription className="text-[#90A1B9]">
                {user.isActive 
                  ? `This will deactivate ${user.name}`
                  : `This will activate ${user.name}`
                }
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {hasSubordinates && user.isActive && (
          <div className="mx-6 mt-4 p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/10">
            <div className="flex items-start gap-3">
              <Users className="h-5 w-5 text-yellow-400 mt-0.5 shrink-0" />
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-yellow-200">
                  Manager with {subordinateCount} subordinate{subordinateCount !== 1 ? 's' : ''}
                </p>
                <p className="text-sm text-yellow-300/80 leading-relaxed">
                  This user manages {subordinateCount} user{subordinateCount !== 1 ? 's' : ''}. 
                  They will be unassigned and will have no manager after deactivation.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="px-6 py-4 border-t border-white/10 flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="h-10 px-5 border-[#314158]/50 text-[#90A1B9] hover:bg-[#1E293B] hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className={user.isActive 
              ? "h-10 px-5 bg-red-500 hover:bg-red-600 text-white"
              : "h-10 px-5 bg-emerald-500 hover:bg-emerald-600 text-white"
            }
          >
            {isLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : user.isActive ? (
              'Deactivate'
            ) : (
              'Activate'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
