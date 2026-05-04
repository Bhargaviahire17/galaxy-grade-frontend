'use client';

import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogOverlay } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tenant, UpdateTenantDto } from '@/services/tenants.service';

interface EditTenantModalProps {
  tenant: Tenant | null;
  open: boolean;
  onClose: () => void;
  onSave: (id: string, data: UpdateTenantDto) => Promise<{ success: boolean; error?: string }>;
}

export function EditTenantModal({ tenant, open, onClose, onSave }: EditTenantModalProps) {
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'SUSPENDED'>('ACTIVE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle ESC key and outside click
  const handleOpenChange = useCallback((o: boolean) => {
    if (!o && !isSubmitting) {
      onClose();
    }
  }, [onClose, isSubmitting]);

  useEffect(() => {
    if (tenant) {
      setName(tenant.name);
      setDomain(tenant.domain);
      setStatus(tenant.status as 'ACTIVE' | 'SUSPENDED');
      setError(null);
    }
  }, [tenant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenant) return;

    setIsSubmitting(true);
    setError(null);

    const payload: UpdateTenantDto = {};
    if (name !== tenant.name) payload.name = name.trim();
    if (domain !== tenant.domain) payload.domain = domain.trim().toLowerCase();
    if (status !== tenant.status) payload.status = status;

    if (Object.keys(payload).length === 0) {
      onClose();
      setIsSubmitting(false);
      return;
    }

    const result = await onSave(tenant.id, payload);
    setIsSubmitting(false);

    if (result.success) {
      onClose();
    } else {
      setError(result.error || 'Failed to update tenant');
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {/* Custom overlay with darker backdrop and blur */}
      <DialogOverlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogContent
        className={cn(
          // Base positioning and sizing
          'fixed top-[50%] left-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%]',
          // Galaxy UI dark theme styling
          'bg-[#0B1120] border border-white/10 text-white',
          // Spacing and shape
          'rounded-xl p-0',
          // Modal elevation - stronger shadow
          'shadow-2xl shadow-black/40',
          // Animation - smooth open/close
          'data-[state=open]:animate-in data-[state=closed]:animate-out',
          'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
          'data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]',
          'data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]',
          'duration-200 ease-out'
        )}
      >
        {/* Header - increased spacing below title */}
        <DialogHeader className="px-6 pt-6 pb-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold text-white tracking-tight">
              Edit Organization
            </DialogTitle>
          </div>
        </DialogHeader>

        {/* Form - consistent spacing p-6 */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Organization Name Field */}
          <div className="space-y-2">
            <Label
              htmlFor="edit-name"
              className="text-sm font-medium text-slate-400"
            >
              Organization Name
            </Label>
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter organization name"
              required
              minLength={2}
              disabled={isSubmitting}
              className={cn(
                'w-full px-4 py-2.5 rounded-lg',
                'bg-[#1E293B]/80 border border-white/10',
                'text-white placeholder:text-slate-500',
                'focus:outline-none focus:ring-2 focus:ring-purple-500/70 focus:border-purple-500/50',
                'transition-all duration-200',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            />
          </div>

          {/* Domain Field with helper text */}
          <div className="space-y-2">
            <Label
              htmlFor="edit-domain"
              className="text-sm font-medium text-slate-400"
            >
              Domain
            </Label>
            <div className="relative">
              <Input
                id="edit-domain"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="your-org"
                required
                minLength={3}
                pattern="^[a-z0-9-]+$"
                title="Lowercase letters, numbers, and hyphens only"
                disabled={isSubmitting}
                className={cn(
                  'w-full px-4 py-2.5 pr-32 rounded-lg',
                  'bg-[#1E293B]/80 border border-white/10',
                  'text-white placeholder:text-slate-500',
                  'focus:outline-none focus:ring-2 focus:ring-purple-500/70 focus:border-purple-500/50',
                  'transition-all duration-200',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none">
                .galaxygrade.com
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Unique identifier for the organization
            </p>
          </div>

          {/* Status Dropdown */}
          <div className="space-y-2">
            <Label
              htmlFor="edit-status"
              className="text-sm font-medium text-slate-400"
            >
              Status
            </Label>
            <Select
              value={status}
              onValueChange={(v) => setStatus(v as 'ACTIVE' | 'SUSPENDED')}
              disabled={isSubmitting}
            >
              <SelectTrigger
                id="edit-status"
                className={cn(
                  'w-full px-4 py-2.5 rounded-lg',
                  'bg-[#1E293B]/80 border border-white/10',
                  'text-white',
                  'focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50',
                  'transition-all duration-200',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="bg-[#1E293B] border border-white/10 text-white rounded-lg">
                <SelectItem
                  value="ACTIVE"
                  className="text-white hover:bg-white/10 focus:bg-white/10 focus:text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </SelectItem>
                <SelectItem
                  value="SUSPENDED"
                  className="text-white hover:bg-white/10 focus:bg-white/10 focus:text-white cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Suspended
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Footer Actions - right-aligned buttons */}
          <DialogFooter className="flex flex-row justify-end gap-3 pt-2 sm:gap-3">
            {/* Cancel Button - Secondary muted style */}
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className={cn(
                'px-4 py-2 rounded-lg',
                'border-white/20 bg-transparent',
                'text-slate-300 hover:text-white hover:bg-white/10',
                'transition-all duration-200',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
            >
              Cancel
            </Button>

            {/* Save Button - uses design system primary variant */}
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
