'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useUsers } from '@/stores/users.store';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { UserCheck, AlertCircle, Users, CheckCircle2, X, Crown, Shield, User, Loader2, ChevronDown, Check, Ban } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserWithManager } from '@/services/user.service';
import type { UserRole } from '@/lib/types';

// ─── Role config ──────────────────────────────────────────────────────────────

const ROLE_CONFIG: Record<string, { label: string; color: string; bg: string; Icon: React.ElementType }> = {
  SUPER_ADMIN: { label: 'Super Admin', color: '#F59E0B', bg: 'rgba(245,158,11,0.15)', Icon: Crown  },
  ADMIN:       { label: 'Admin',       color: '#8B5CF6', bg: 'rgba(139,92,246,0.15)', Icon: Crown  },
  HEAD:        { label: 'Head',        color: '#3B82F6', bg: 'rgba(59,130,246,0.15)', Icon: Shield },
  LEAD:        { label: 'Lead',        color: '#10B981', bg: 'rgba(16,185,129,0.15)', Icon: Users  },
  EMPLOYEE:    { label: 'Employee',    color: '#6B7280', bg: 'rgba(107,114,128,0.15)',Icon: User   },
};

// ─── Role hierarchy rules ─────────────────────────────────────────────────────
// Returns which roles are eligible managers for a given target role.
// ADMIN/HEAD → no managers allowed
// LEAD       → HEAD only
// EMPLOYEE   → HEAD or LEAD

function getEligibleManagerRoles(targetRole: UserRole): UserRole[] {
  switch (targetRole) {
    case 'EMPLOYEE': return ['HEAD', 'LEAD'];
    case 'LEAD':     return ['HEAD'];
    default:         return []; // ADMIN, HEAD, SUPER_ADMIN cannot have managers
  }
}

function canHaveManager(role: UserRole): boolean {
  return role === 'EMPLOYEE' || role === 'LEAD';
}

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

// ─── Manager Dropdown ─────────────────────────────────────────────────────────

interface ManagerOption { id: string; name: string; email: string; role: UserRole; }

interface ManagerDropdownProps {
  value: string | null;
  options: ManagerOption[];
  onChange: (id: string | null) => void;
  emptyMessage?: string;
  disabled?: boolean;
}

function ManagerDropdown({ value, options, onChange, emptyMessage = 'No eligible managers', disabled = false }: ManagerDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((m) => m.id === value) ?? null;
  const selectedCfg = selected ? ROLE_CONFIG[selected.role] : null;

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

  const handleSelect = (id: string | null) => {
    onChange(id);
    setIsOpen(false);
  };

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
        {selected && selectedCfg ? (
          <>
            <selectedCfg.Icon className="h-3.5 w-3.5 shrink-0" style={{ color: selectedCfg.color }} />
            <span className="flex-1 font-medium truncate">{selected.name}</span>
            <span className="text-xs text-[#62748E] shrink-0">{selectedCfg.label}</span>
          </>
        ) : (
          <>
            <Users className="h-3.5 w-3.5 text-[#62748E] shrink-0" />
            <span className="flex-1 text-[#62748E]">Select manager...</span>
          </>
        )}
        <ChevronDown className={cn('h-3.5 w-3.5 text-[#62748E] transition-transform duration-200 shrink-0', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className={cn(
            'absolute z-[9999] top-full left-0 w-full mt-1',
            'bg-[#0B1120] border border-[#314158]/50 rounded-md shadow-lg overflow-hidden',
            'animate-in fade-in slide-in-from-top-1 duration-150',
          )}
        >
          <div className="max-h-56 overflow-y-auto">
            {/* No manager option */}
            <button
              type="button"
              role="option"
              aria-selected={!value}
              onMouseDown={(e) => { e.preventDefault(); handleSelect(null); }}
              className={cn(
                'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
                'transition-colors duration-150 focus:outline-none cursor-pointer',
                !value ? 'bg-[#6366F1]/20 text-white' : 'text-[#90A1B9] hover:bg-[#6366F1]/10 hover:text-white',
              )}
            >
              <Users className="h-3.5 w-3.5 text-[#62748E] shrink-0" />
              <span className="flex-1 font-medium">No Manager</span>
              {!value && <Check className="h-3.5 w-3.5 text-[#8B5CF6] shrink-0" />}
            </button>

            {options.length === 0 ? (
              <p className="text-sm text-[#62748E] text-center py-3 px-3">{emptyMessage}</p>
            ) : (
              options.map((option) => {
                const cfg = ROLE_CONFIG[option.role];
                const isSelected = value === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => { e.preventDefault(); handleSelect(option.id); }}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2 text-sm text-left',
                      'transition-colors duration-150 focus:outline-none cursor-pointer',
                      isSelected ? 'bg-[#6366F1]/20 text-white' : 'text-[#90A1B9] hover:bg-[#6366F1]/10 hover:text-white',
                    )}
                  >
                    <cfg.Icon className="h-3.5 w-3.5 shrink-0" style={{ color: cfg.color }} />
                    <span className="flex-1 font-medium truncate">{option.name}</span>
                    <span className="text-xs text-[#62748E] shrink-0">{cfg.label}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#8B5CF6] shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Current Manager Card ─────────────────────────────────────────────────────

function CurrentManagerCard({ manager }: { manager: UserWithManager['manager'] }) {
  if (!manager) {
    return (
      <div className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-[#1E293B]/30 border border-[#314158]/30">
        <div className="h-8 w-8 rounded-lg bg-[#1E293B] border border-[#314158]/40 flex items-center justify-center shrink-0">
          <Users className="h-4 w-4 text-[#62748E]" />
        </div>
        <span className="text-sm text-[#62748E] italic">No manager assigned</span>
      </div>
    );
  }

  const cfg = ROLE_CONFIG[manager.role] ?? ROLE_CONFIG['EMPLOYEE'];
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-[#1E293B]/40 border border-[#314158]/40">
      <Avatar className="h-8 w-8 shrink-0">
        <AvatarFallback
          className="text-xs font-semibold"
          style={{ background: cfg.bg, color: cfg.color }}
        >
          {getInitials(manager.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{manager.name}</p>
        <p className="text-xs text-[#62748E] truncate">{manager.email}</p>
      </div>
      <span
        className="text-xs font-medium px-2 py-0.5 rounded-full shrink-0"
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {cfg.label}
      </span>
    </div>
  );
}

// ─── Assign Manager Modal ─────────────────────────────────────────────────────

interface AssignManagerModalProps {
  user: UserWithManager | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AssignManagerModal({ user, isOpen, onClose }: AssignManagerModalProps) {
  const { assignManager, users } = useUsers();

  // Always reflect the latest user data from the store (so current manager updates after assignment)
  const liveUser = useMemo(
    () => (user ? (users.find((u) => u.id === user.id) ?? user) : null),
    [user, users],
  );

  const [selectedManagerId, setSelectedManagerId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Sync selection to current manager whenever modal opens or live user changes
  useEffect(() => {
    if (isOpen && liveUser) {
      setSelectedManagerId(liveUser.manager?.id ?? null);
      setFormError(null);
      setSuccess(false);
    }
  }, [isOpen, liveUser?.id, liveUser?.manager?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const eligibleRoles = useMemo(() => (liveUser ? getEligibleManagerRoles(liveUser.role as UserRole) : []), [liveUser]);

  const availableManagers = useMemo<ManagerOption[]>(() => {
    if (!liveUser || eligibleRoles.length === 0) return [];
    return users
      .filter(
        (m) =>
          m.id !== liveUser.id &&
          m.isActive &&
          eligibleRoles.includes(m.role as UserRole),
      )
      .map((m) => ({ id: m.id, name: m.name, email: m.email, role: m.role as UserRole }));
  }, [users, liveUser, eligibleRoles]);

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
    if (!liveUser) return;
    setIsSubmitting(true);
    setFormError(null);
    const result = await assignManager(liveUser.id, selectedManagerId);
    setIsSubmitting(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => handleOpenChange(false), 1500);
    } else {
      setFormError(result.error || 'Failed to assign manager');
    }
  };

  if (!liveUser) return null;

  const assignmentDisabled = !canHaveManager(liveUser.role as UserRole);
  const currentManagerId = liveUser.manager?.id ?? null;
  const isSelectionChanged = selectedManagerId !== currentManagerId;
  const canSubmit = isSelectionChanged && !isSubmitting && !assignmentDisabled;

  const helperText: Partial<Record<UserRole, string>> = {
    EMPLOYEE: 'Eligible managers: Heads and Leads',
    LEAD:     'Eligible managers: Heads only',
  };

  const emptyMessage =
    liveUser.role === 'EMPLOYEE' ? 'No active Heads or Leads found' :
    liveUser.role === 'LEAD'     ? 'No active Heads found' : 'No eligible managers';

  // ── Success state ──
  if (success) {
    const assignedName = selectedManagerId
      ? availableManagers.find((m) => m.id === selectedManagerId)?.name
      : null;
    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="bg-[#0B1120] border-[#314158]/50 text-white max-w-md p-0">
          <DialogHeader className="px-7 pt-7 pb-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <DialogTitle className="text-white">
                  {assignedName ? 'Manager Assigned' : 'Manager Removed'}
                </DialogTitle>
                <DialogDescription className="text-[#90A1B9]">
                  {assignedName
                    ? `${assignedName} is now managing ${liveUser.name}`
                    : `Manager removed from ${liveUser.name}`}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="bg-[#0B1120] border-[#314158]/50 text-white max-w-md p-0">
        {/* Header */}
        <DialogHeader className="px-7 pt-7 pb-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#6366F1]/20 flex items-center justify-center shrink-0">
              <UserCheck className="h-5 w-5 text-[#6366F1]" />
            </div>
            <div>
              <DialogTitle className="text-white">
                {liveUser.manager ? 'Change Manager' : 'Assign Manager'}
              </DialogTitle>
              <DialogDescription className="text-[#90A1B9]">
                {liveUser.manager
                  ? `Update reporting manager for ${liveUser.name}`
                  : `Select a manager for ${liveUser.name}`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-7 pt-2 pb-7 space-y-5">

          {/* Current Manager */}
          <div className="space-y-2">
            <Label className="text-sm text-[#90A1B9]">Current Manager</Label>
            <CurrentManagerCard manager={liveUser.manager ?? null} />
          </div>

          {/* Assignment disabled notice for ADMIN / HEAD */}
          {assignmentDisabled ? (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-md bg-amber-500/10 border border-amber-500/20">
              <Ban className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-amber-400/90">
                {liveUser.role === 'ADMIN'
                  ? 'Admin users cannot be assigned a manager.'
                  : 'Head users cannot be assigned a manager.'}
              </p>
            </div>
          ) : (
            <>
              {/* New Manager dropdown */}
              <div className="space-y-2">
                <Label className="text-sm text-[#90A1B9]">
                  {liveUser.manager ? 'New Manager' : 'Select Manager'}
                </Label>
                <ManagerDropdown
                  value={selectedManagerId}
                  options={availableManagers}
                  onChange={setSelectedManagerId}
                  emptyMessage={emptyMessage}
                />
              </div>

              {/* Helper text */}
              {helperText[liveUser.role as UserRole] && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-md bg-blue-500/10 border border-blue-500/20">
                  <AlertCircle className="h-3.5 w-3.5 text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-400/80">{helperText[liveUser.role as UserRole]}</p>
                </div>
              )}
            </>
          )}

          {/* Error */}
          {formError && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-md bg-red-500/10 border border-red-500/20">
              <AlertCircle className="h-3.5 w-3.5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-red-400">{formError}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-3 pt-3">
            {!assignmentDisabled && liveUser.manager && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelectedManagerId(null);
                }}
                disabled={isSubmitting || selectedManagerId === null}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 mr-auto disabled:opacity-40"
              >
                <X className="h-4 w-4 mr-2" />
                Remove
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
              className="border-[#314158] bg-[#1E293B]/60 text-white hover:bg-[#1E293B]"
            >
              Cancel
            </Button>
            {!assignmentDisabled && (
              <Button
                type="submit"
                disabled={!canSubmit}
                className={cn('bg-[#6366F1] hover:bg-[#5558E3] text-white', !canSubmit && 'opacity-50 cursor-not-allowed')}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    {liveUser.manager ? 'Updating...' : 'Assigning...'}
                  </>
                ) : (
                  <>
                    <UserCheck className="h-4 w-4 mr-2" />
                    {selectedManagerId ? (liveUser.manager ? 'Update' : 'Assign') : 'Remove'}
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
