'use client';

import { useEffect, useState, useRef } from 'react';
import { useUsers, ROLE_HIERARCHY } from '@/stores/users.store';
import { useAuth } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  UserCog,
  AlertCircle,
  CheckCircle2,
  Mail,
  User,
  Shield,
  Crown,
  Users,
  ChevronDown,
  Check,
} from 'lucide-react';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

// ─── Role config ──────────────────────────────────────────────────────────────

const ROLE_CONFIG: Record<UserRole, { label: string; color: string; Icon: React.ElementType }> = {
  SUPER_ADMIN: { label: 'Super Admin', color: '#F59E0B', Icon: Crown  },
  ADMIN:       { label: 'Admin',       color: '#8B5CF6', Icon: Crown  },
  HEAD:        { label: 'Head',        color: '#3B82F6', Icon: Shield },
  LEAD:        { label: 'Lead',        color: '#10B981', Icon: Users  },
  EMPLOYEE:    { label: 'Employee',    color: '#6B7280', Icon: User   },
};

// ─── Role dropdown ────────────────────────────────────────────────────────────

interface RoleDropdownProps {
  value: UserRole;
  options: UserRole[];
  onChange: (role: UserRole) => void;
  disabled?: boolean;
}

function RoleDropdown({ value, options, onChange, disabled = false }: RoleDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = ROLE_CONFIG[value];

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((o) => !o)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={cn(
          'w-full flex items-center gap-2 px-3 h-10 rounded-md text-left text-sm',
          'bg-[#1E293B]/60 border border-[#314158]/50 text-white',
          'transition-colors duration-200',
          'focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]',
          disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-[#314158] hover:bg-[#1E293B]/80',
        )}
      >
        <selected.Icon className="h-3.5 w-3.5 shrink-0" style={{ color: selected.color }} />
        <span className="flex-1 font-medium">{selected.label}</span>
        <ChevronDown
          className={cn('h-3.5 w-3.5 text-[#62748E] transition-transform duration-200 shrink-0', isOpen && 'rotate-180')}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={cn(
            'absolute top-full left-0 right-0 mt-1 z-50',
            'bg-[#0B1120] border border-[#314158]/50 rounded-md shadow-lg overflow-hidden',
            'animate-in fade-in slide-in-from-top-1 duration-150',
          )}
        >
          {options.map((role) => {
            const cfg = ROLE_CONFIG[role];
            const isSelected = value === role;
            return (
              <button
                key={role}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => { onChange(role); setIsOpen(false); }}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
                  'transition-colors duration-150 focus:outline-none',
                  isSelected ? 'bg-[#6366F1]/20 text-white' : 'text-[#90A1B9] hover:bg-[#6366F1]/10 hover:text-white',
                )}
              >
                <cfg.Icon className="h-3.5 w-3.5 shrink-0" style={{ color: cfg.color }} />
                <span className="flex-1 font-medium">{cfg.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-[#8B5CF6] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Edit User Modal ───────────────────────────────────────────────────────────

export function EditUserModal() {
  const { isEditModalOpen, closeEditModal, editingUser, updateUser, toggleUserStatus } = useUsers();
  const { user: currentUser } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'EMPLOYEE' as UserRole,
    isActive: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const getAvailableRoles = (): UserRole[] => {
    if (!currentUser) return [];
    const allRoles: UserRole[] = ['ADMIN', 'HEAD', 'LEAD', 'EMPLOYEE'];
    const currentLevel = ROLE_HIERARCHY[currentUser.role];
    return allRoles.filter((role) => ROLE_HIERARCHY[role] <= currentLevel);
  };

  const canEditUser = (): boolean => {
    if (!currentUser || !editingUser) return false;
    if (currentUser.role === 'ADMIN') return true;
    return ROLE_HIERARCHY[currentUser.role] > ROLE_HIERARCHY[editingUser.role];
  };

  useEffect(() => {
    if (editingUser) {
      setFormData({
        name: editingUser.name || '',
        email: editingUser.email || '',
        role: editingUser.role || 'EMPLOYEE',
        isActive: editingUser.isActive ?? true,
      });
      setFormError(null);
      setSuccessMessage(null);
    }
  }, [editingUser]);

  const validateForm = (): boolean => {
    if (!formData.name.trim()) { setFormError('Name is required'); return false; }
    if (!formData.email.trim()) { setFormError('Email is required'); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setFormError('Please enter a valid email address');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !canEditUser()) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSuccessMessage(null);

    const result = await updateUser(editingUser.id, {
      name: formData.name,
      email: formData.email,
      role: formData.role,
    });
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMessage('User updated successfully');
      setTimeout(() => { closeEditModal(); setSuccessMessage(null); }, 1500);
    } else {
      setFormError(result.error || 'Failed to update user');
    }
  };

  const handleToggleStatus = async () => {
    if (!editingUser || !canEditUser()) return;
    setIsTogglingStatus(true);
    const newStatus = !formData.isActive;
    const result = await toggleUserStatus(editingUser.id, newStatus);
    setIsTogglingStatus(false);
    if (result.success) {
      setFormData((prev) => ({ ...prev, isActive: newStatus }));
      setSuccessMessage(`User ${newStatus ? 'activated' : 'deactivated'} successfully`);
      setTimeout(() => setSuccessMessage(null), 2000);
    } else {
      setFormError(result.error || 'Failed to update status');
    }
  };

  if (!editingUser) return null;

  const canEdit = canEditUser();
  const isSelf = currentUser?.id === editingUser.id;
  const availableRoles = getAvailableRoles();

  return (
    <Dialog open={isEditModalOpen} onOpenChange={closeEditModal}>
      <DialogContent className="bg-[#0B1120] border-[#314158]/50 text-white max-w-md p-0">
        {/* Header */}
        <DialogHeader className="px-7 pt-7 pb-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#8B5CF6]/20 flex items-center justify-center shrink-0">
              <UserCog className="h-5 w-5 text-[#8B5CF6]" />
            </div>
            <div>
              <DialogTitle className="text-white">Edit User</DialogTitle>
              <DialogDescription className="text-[#90A1B9]">
                Manage user details and permissions
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="px-7 space-y-3">
          {/* Status Bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#1E293B]/40 rounded-xl border border-[#314158]/30">
            <div className="flex items-center gap-2">
              <div className={cn('h-2 w-2 rounded-full', formData.isActive ? 'bg-emerald-400' : 'bg-red-400')} />
              <span className="text-sm text-[#90A1B9]">{formData.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.isActive}
                onCheckedChange={handleToggleStatus}
                disabled={isTogglingStatus || !canEdit || isSelf}
              />
              {isTogglingStatus && (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}
            </div>
          </div>

          {isSelf && (
            <Alert className="bg-amber-500/10 border-amber-500/30 py-2.5">
              <AlertCircle className="h-4 w-4 text-amber-400" />
              <AlertDescription className="text-amber-200 text-sm">
                You cannot deactivate your own account
              </AlertDescription>
            </Alert>
          )}

          {!canEdit && (
            <Alert className="bg-red-500/10 border-red-500/30 py-2.5">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-400 text-sm">
                You cannot edit users with the same or higher role level
              </AlertDescription>
            </Alert>
          )}

          {formError && (
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/30 py-2.5">
              <AlertCircle className="h-4 w-4 text-red-400" />
              <AlertDescription className="text-red-400 text-sm">{formError}</AlertDescription>
            </Alert>
          )}

          {successMessage && (
            <Alert className="bg-emerald-500/10 border-emerald-500/30 py-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <AlertDescription className="text-emerald-400 text-sm">{successMessage}</AlertDescription>
            </Alert>
          )}
        </div>

        <form onSubmit={handleSubmit} className="px-7 pt-5 pb-7 space-y-5">
          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="edit-name" className="text-sm text-[#90A1B9] flex items-center gap-2">
              <User className="h-3.5 w-3.5" />
              Full Name
            </Label>
            <Input
              id="edit-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-[#1E293B]/60 border-[#314158]/50 text-white placeholder:text-[#62748E] focus-visible:ring-[#8B5CF6]/50 focus-visible:border-[#8B5CF6]"
              disabled={!canEdit}
              required
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="edit-email" className="text-sm text-[#90A1B9] flex items-center gap-2">
              <Mail className="h-3.5 w-3.5" />
              Email Address
            </Label>
            <Input
              id="edit-email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-[#1E293B]/60 border-[#314158]/50 text-white placeholder:text-[#62748E] focus-visible:ring-[#8B5CF6]/50 focus-visible:border-[#8B5CF6]"
              disabled={!canEdit}
              required
            />
          </div>

          {/* Role */}
          <div className="space-y-2">
            <Label className="text-sm text-[#90A1B9] flex items-center gap-2">
              <Shield className="h-3.5 w-3.5" />
              Role
            </Label>
            <RoleDropdown
              value={formData.role}
              onChange={(role) => setFormData({ ...formData, role })}
              options={availableRoles}
              disabled={!canEdit}
            />
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={closeEditModal}
              disabled={isSubmitting}
              className="border-[#314158] bg-[#1E293B]/60 text-white hover:bg-[#1E293B]"
            >
              Cancel
            </Button>
            {canEdit && (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
