'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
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
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-[#0F172A] border-[#314158] text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Edit Organization</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="edit-name" className="text-[#90A1B9]">Name</Label>
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              className="bg-[#1E293B] border-[#314158] text-white focus:border-blue-500/50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-domain" className="text-[#90A1B9]">Domain</Label>
            <Input
              id="edit-domain"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              required
              minLength={3}
              pattern="^[a-z0-9-]+$"
              title="Lowercase letters, numbers, and hyphens only"
              className="bg-[#1E293B] border-[#314158] text-white focus:border-blue-500/50"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-status" className="text-[#90A1B9]">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as 'ACTIVE' | 'SUSPENDED')}>
              <SelectTrigger id="edit-status" className="bg-[#1E293B] border-[#314158] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1E293B] border-[#314158] text-white">
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="border-white/10 text-white hover:bg-white/5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-500 text-white"
            >
              {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</> : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
