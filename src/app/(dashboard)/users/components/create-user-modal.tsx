'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUsers } from '@/stores/users.store';
import { useAuth } from '@/stores/auth.store';
import { getAvailableRoles, ROLE_DISPLAY } from '@/services/user.service';
import type { UserRole } from '@/lib/types';
import {
  Loader2,
  Crown, Shield, Users, User, AlertCircle, CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─── Constants ────────────────────────────────────────────────────────────────

const ROLE_ICONS: Partial<Record<UserRole, React.ElementType>> = {
  ADMIN: Crown,
  HEAD: Shield,
  LEAD: Users,
  EMPLOYEE: User,
};

/** Roles that require a manager, and which manager roles are valid */
const MANAGER_RULES: Partial<Record<UserRole, { roles: UserRole[]; hint: string }>> = {
  EMPLOYEE: { roles: ['LEAD', 'HEAD'], hint: 'Must be a Lead or Head' },
  LEAD:     { roles: ['HEAD'],         hint: 'Must be a Head' },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

interface RoleSelectProps {
  value: UserRole;
  roles: UserRole[];
  onChange: (role: UserRole) => void;
}

function RoleSelect({ value, roles, onChange }: RoleSelectProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as UserRole)}>
      <SelectTrigger className="bg-[#0B1120] border-[#314158]/60 hover:border-[#314158] focus:border-[#6366F1] transition-colors h-11 px-4 rounded-xl">
        <SelectValue placeholder="Select role" />
      </SelectTrigger>
      <SelectContent
        side="bottom"
        align="start"
        sideOffset={4}
        className="max-h-60 w-full min-w-[var(--radix-select-trigger-width)] overflow-y-auto"
      >
        {roles.map((role) => {
          const Icon = ROLE_ICONS[role] ?? User;
          const display = ROLE_DISPLAY[role];
          if (!display) return null;
          return (
            <SelectItem key={role} value={role} className="py-2.5 px-3 cursor-pointer">
              <div className="flex items-center gap-3 w-full">
                <Icon className="h-4 w-4 shrink-0" style={{ color: display.color }} />
                <span className="font-medium">{display.label}</span>
              </div>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

interface ManagerSelectProps {
  value: string;
  managers: Array<{ id: string; name: string; role: UserRole }>;
  hint: string;
  onChange: (id: string) => void;
}

function ManagerSelect({ value, managers, hint, onChange }: ManagerSelectProps) {
  const hasManagers = managers.length > 0;

  return (
    <Select value={value} onValueChange={onChange} disabled={!hasManagers}>
      <SelectTrigger
        className={cn(
          'bg-[#0B1120] border-[#314158]/60 hover:border-[#314158] focus:border-[#6366F1] transition-colors h-11 px-4 rounded-xl',
          !hasManagers && 'opacity-60 cursor-not-allowed',
        )}
      >
        <SelectValue placeholder={hasManagers ? 'Select manager' : `No eligible managers — ${hint.toLowerCase()}`} />
      </SelectTrigger>
      <SelectContent
        side="bottom"
        align="start"
        sideOffset={4}
        className="max-h-60 w-full min-w-[var(--radix-select-trigger-width)] overflow-y-auto"
      >
        {hasManagers ? (
          managers.map((m) => {
            const display = ROLE_DISPLAY[m.role];
            return (
              <SelectItem key={m.id} value={m.id} className="py-2.5 px-3 cursor-pointer">
                <div className="flex items-center justify-between gap-3 w-full">
                  <span className="font-medium truncate">{m.name}</span>
                  {display && (
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0"
                      style={{ color: display.color, background: `${display.color}20` }}
                    >
                      {display.label}
                    </span>
                  )}
                </div>
              </SelectItem>
            );
          })
        ) : (
          <div className="px-4 py-6 text-center">
            <AlertCircle className="h-5 w-5 mx-auto mb-2 opacity-50" />
            <p className="text-sm text-muted-foreground">No eligible managers found</p>
            <p className="text-xs text-muted-foreground/70 mt-1">{hint}</p>
          </div>
        )}
      </SelectContent>
    </Select>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

export function CreateUserModal() {
  const { user: currentUser } = useAuth();
  const {
    isCreateModalOpen,
    closeCreateModal,
    createUser,
    isMutating,
    getManagers,
    error: storeError,
  } = useUsers();

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'EMPLOYEE' as UserRole,
    managerId: '',
  });
  const [localError, setLocalError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Derived state
  const availableRoles = currentUser ? getAvailableRoles(currentUser.role) : [];
  const managerRule = MANAGER_RULES[form.role];
  const requiresManager = !!managerRule;
  const eligibleManagers = requiresManager
    ? getManagers().filter((m) => managerRule.roles.includes(m.role))
    : [];

  // Validation
  const isValid =
    form.name.trim().length > 0 &&
    form.email.trim().length > 0 &&
    (!requiresManager || form.managerId !== '');

  const resetForm = () => {
    setForm({ name: '', email: '', role: 'EMPLOYEE', managerId: '' });
    setLocalError(null);
  };

  const reset = () => {
    resetForm();
    setShowSuccess(false);
  };

  const handleClose = () => {
    reset();
    closeCreateModal();
  };

  const handleRoleChange = (role: UserRole) => {
    // Clear manager if new role doesn't require one
    setForm((prev) => ({
      ...prev,
      role,
      managerId: MANAGER_RULES[role] ? prev.managerId : '',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isMutating) return;

    setLocalError(null);

    const result = await createUser({
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      managerId: form.managerId || undefined,
    });

    if (result.success) {
      closeCreateModal();
      resetForm();
      setShowSuccess(true);
    } else if (result.error) {
      setLocalError(result.error);
    }
  };

  // Reset when modal opens (but not if success modal is showing)
  useEffect(() => {
    if (isCreateModalOpen && !showSuccess) reset();
  }, [isCreateModalOpen]);

  return (
    <>
      <Dialog open={isCreateModalOpen} onOpenChange={handleClose}>
      <DialogContent className="w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col bg-[rgba(17,24,39,0.95)] border border-[rgba(99,102,241,0.2)] backdrop-blur-xl p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-white/10">
          <DialogTitle className="gradient-text text-xl">Create New User</DialogTitle>
          <DialogDescription className="text-muted-foreground mt-1">
            Add a new team member to your organization
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <DialogBody className="flex-1 overflow-y-auto space-y-5 py-6 px-6 min-h-0">

              {/* Error */}
              {(localError || storeError) && (
                <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-400 leading-relaxed">{localError || storeError}</p>
                </div>
              )}

              {/* ── Identity Section ── */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold text-[#62748E] uppercase tracking-widest">
                  Identity
                </h3>

                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-xs font-semibold text-[#90A1B9] uppercase tracking-widest">
                    Full Name <span className="text-red-400 normal-case tracking-normal">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Jane Smith"
                    required
                    autoComplete="off"
                    className="bg-[#0B1120] border-[#314158]/60 hover:border-[#314158] focus:border-[#6366F1] transition-colors h-11 px-4 rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-semibold text-[#90A1B9] uppercase tracking-widest">
                    Email Address <span className="text-red-400 normal-case tracking-normal">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="jane@company.com"
                    required
                    autoComplete="off"
                    className="bg-[#0B1120] border-[#314158]/60 hover:border-[#314158] focus:border-[#6366F1] transition-colors h-11 px-4 rounded-xl"
                  />
                </div>
              </div>

              {/* ── Role & Manager Section ── */}
              <div className="space-y-4 pt-5 border-t border-white/5">
                <h3 className="text-xs font-semibold text-[#62748E] uppercase tracking-widest">
                  Role & Reporting
                </h3>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#90A1B9] uppercase tracking-widest">
                    Role <span className="text-red-400 normal-case tracking-normal">*</span>
                  </Label>
                  <RoleSelect
                    value={form.role}
                    roles={availableRoles}
                    onChange={handleRoleChange}
                  />
                </div>

                {requiresManager && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs font-semibold text-[#90A1B9] uppercase tracking-widest">
                        Manager <span className="text-red-400 normal-case tracking-normal">*</span>
                      </Label>
                      <span className="text-xs text-[#62748E]">{managerRule.hint}</span>
                    </div>
                    <ManagerSelect
                      value={form.managerId}
                      managers={eligibleManagers}
                      hint={managerRule.hint}
                      onChange={(id) => setForm({ ...form, managerId: id })}
                    />
                    {requiresManager && !form.managerId && eligibleManagers.length > 0 && (
                      <p className="text-xs text-amber-400/80 flex items-center gap-1.5 pt-0.5">
                        <AlertCircle className="h-3 w-3 shrink-0" />
                        Manager is required for this role
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* ── Info note ── */}
              <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <AlertCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="text-sm text-blue-400/80 leading-relaxed">
                  Login credentials will be sent to the user&apos;s email address automatically.
                </p>
              </div>
            </DialogBody>

            <DialogFooter className="px-6 py-5 border-t border-white/10 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isMutating}
                className="border-[#314158] text-[#90A1B9] hover:text-white hover:border-[#6366F1]/50 hover:bg-white/5 transition-colors"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!isValid || isMutating}
                className={cn(
                  'bg-[#6366F1] hover:bg-[#5558E3] text-white transition-colors',
                  (!isValid || isMutating) && 'opacity-50 cursor-not-allowed',
                )}
              >
                {isMutating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create User'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Success confirmation modal ── */}
      <Dialog open={showSuccess} onOpenChange={(open) => { if (!open) setShowSuccess(false); }}>
        <DialogContent className="w-full max-w-md bg-[rgba(17,24,39,0.95)] border border-[rgba(99,102,241,0.2)] backdrop-blur-xl p-0">
          <DialogHeader className="px-8 pt-8 pb-0">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </div>
              <DialogTitle className="text-white text-xl">User Created Successfully 🚀</DialogTitle>
            </div>
            <DialogDescription className="text-[#90A1B9] text-sm leading-relaxed">
              Credentials have been sent to the user&apos;s email address.
            </DialogDescription>
          </DialogHeader>
          <div className="px-8 py-6">
            <div className="flex items-start gap-3 rounded-xl bg-blue-500/10 border border-blue-500/20 p-4">
              <AlertCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-sm text-blue-300 leading-relaxed">
                The user should check their inbox and sign in using the temporary password received by email.
              </p>
            </div>
          </div>
          <DialogFooter className="px-8 pb-8">
            <Button onClick={() => setShowSuccess(false)} variant="primary">Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
