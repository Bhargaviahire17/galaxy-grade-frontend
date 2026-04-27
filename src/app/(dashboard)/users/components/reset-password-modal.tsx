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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useUsersStore } from '@/stores/users.store';
import { ROLE_DISPLAY } from '@/services/user.service';
import { Loader2, Key, CheckCircle, Copy, AlertCircle } from 'lucide-react';

export function ResetPasswordModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{
    id: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'HEAD' | 'LEAD' | 'EMPLOYEE';
  } | null>(null);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const resetUserPassword = useUsersStore((state) => state.resetUserPassword);

  // Listen for custom event from users-table
  useState(() => {
    const handleOpenModal = (event: CustomEvent) => {
      setSelectedUser(event.detail);
      setIsOpen(true);
      setTempPassword(null);
      setError(null);
      setCopied(false);
    };

    window.addEventListener('open-reset-password-modal' as any, handleOpenModal as any);
    return () => {
      window.removeEventListener('open-reset-password-modal' as any, handleOpenModal as any);
    };
  });

  const handleConfirm = async () => {
    if (!selectedUser) return;

    setIsSubmitting(true);
    setError(null);

    const result = await resetUserPassword(selectedUser.id);

    if (result.success && result.tempPassword) {
      setTempPassword(result.tempPassword);
    } else {
      setError(result.error || 'Failed to reset password');
    }

    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setIsOpen(false);
      setSelectedUser(null);
      setTempPassword(null);
      setError(null);
    }
  };

  const copyPassword = () => {
    if (tempPassword) {
      navigator.clipboard.writeText(tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!selectedUser) return null;

  const roleDisplay = ROLE_DISPLAY[selectedUser.role];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md glass-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Key className="h-5 w-5 text-(--galaxy-purple)" />
            <span className="gradient-text">Reset Password</span>
          </DialogTitle>
          <DialogDescription>
            Generate a new temporary password for this user
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* User Info Card */}
          <div className="p-4 rounded-lg bg-secondary/50 space-y-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border border-border/50">
                <AvatarFallback
                  className="text-lg font-medium"
                  style={{
                    backgroundColor: `${roleDisplay.color}20`,
                    color: roleDisplay.color,
                  }}
                >
                  {selectedUser.name.split(' ').map((n) => n[0]).join('').toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{selectedUser.name}</p>
                <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
              </div>
            </div>
          </div>

          {tempPassword ? (
            <div className="space-y-4">
              <Alert className="bg-emerald-500/10 border-emerald-500/20">
                <CheckCircle className="h-4 w-4 text-emerald-400" />
                <AlertDescription className="text-emerald-400">
                  Password reset successfully!
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label>New Temporary Password</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={tempPassword}
                    readOnly
                    className="bg-secondary font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyPassword}
                    className={copied ? 'text-emerald-400' : ''}
                  >
                    {copied ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Copy and share this temporary password with the user. They will be required to
                  change it on next login.
                </p>
              </div>

              <DialogFooter>
                <Button
                  onClick={handleClose}
                  className="bg-(--galaxy-purple) hover:bg-(--galaxy-purple)/80 text-white w-full"
                >
                  Done
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <>
              <Alert className="bg-yellow-500/10 border-yellow-500/20">
                <AlertDescription className="text-yellow-400">
                  This will invalidate the user&apos;s current password and generate a new temporary
                  password.
                </AlertDescription>
              </Alert>

              <DialogFooter className="gap-2">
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
                  className="bg-(--galaxy-purple) hover:bg-(--galaxy-purple)/80 text-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Resetting...
                    </>
                  ) : (
                    'Reset Password'
                  )}
                </Button>
              </DialogFooter>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
