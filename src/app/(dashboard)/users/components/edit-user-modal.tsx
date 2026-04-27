'use client';

import { useEffect, useState } from 'react';
import { useUsers, ROLE_DISPLAY, ROLE_HIERARCHY } from '@/stores/users.store';
import { useAuth } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
  ChevronDown, 
  Users, 
  AlertCircle, 
  CheckCircle2, 
  Mail,
  User,
  Shield,
  Power
} from 'lucide-react';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

export function EditUserModal() {
  const { 
    isEditModalOpen, 
    closeEditModal, 
    editingUser, 
    updateUser, 
    getManagers,
    toggleUserStatus 
  } = useUsers();
  const { user: currentUser } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'EMPLOYEE' as UserRole,
    managerId: '',
    isActive: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const managers = getManagers();

  // Get available roles based on current user's role
  const getAvailableRoles = (): UserRole[] => {
    if (!currentUser) return [];
    const allRoles: UserRole[] = ['ADMIN', 'HEAD', 'LEAD', 'EMPLOYEE'];
    const currentLevel = ROLE_HIERARCHY[currentUser.role];
    return allRoles.filter(role => ROLE_HIERARCHY[role] <= currentLevel);
  };

  // Filter managers based on role hierarchy
  const availableManagers = managers.filter(m => {
    if (!currentUser || !editingUser) return false;
    // Can't be own manager
    if (m.id === editingUser.id) return false;
    const currentHierarchy = ROLE_HIERARCHY[currentUser.role];
    const managerHierarchy = ROLE_HIERARCHY[m.role];
    return managerHierarchy > ROLE_HIERARCHY[formData.role] || m.id === currentUser.id;
  });

  // Check if user can edit this user (can't edit users with same or higher role)
  const canEditUser = (): boolean => {
    if (!currentUser || !editingUser) return false;
    if (currentUser.role === 'ADMIN') return true;
    const currentLevel = ROLE_HIERARCHY[currentUser.role];
    const targetLevel = ROLE_HIERARCHY[editingUser.role];
    return currentLevel > targetLevel;
  };

  useEffect(() => {
    if (editingUser) {
      setFormData({
        name: editingUser.name || '',
        email: editingUser.email || '',
        role: editingUser.role || 'EMPLOYEE',
        managerId: editingUser.managerId || '',
        isActive: editingUser.isActive ?? true,
      });
      setFormError(null);
      setSuccessMessage(null);
    }
  }, [editingUser]);

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setFormError('Name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setFormError('Email is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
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

    const updateData = {
      name: formData.name,
      email: formData.email,
      role: formData.role,
      managerId: formData.managerId || undefined,
    };

    const result = await updateUser(editingUser.id, updateData);
    setIsSubmitting(false);

    if (result.success) {
      setSuccessMessage('User updated successfully');
      setTimeout(() => {
        closeEditModal();
        setSuccessMessage(null);
      }, 1500);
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
      setFormData(prev => ({ ...prev, isActive: newStatus }));
      setSuccessMessage(`User ${newStatus ? 'activated' : 'deactivated'} successfully`);
      setTimeout(() => setSuccessMessage(null), 2000);
    } else {
      setFormError(result.error || 'Failed to update status');
    }
  };

  if (!editingUser) return null;

  const canEdit = canEditUser();
  const isSelf = currentUser?.id === editingUser.id;

  return (
    <Dialog open={isEditModalOpen} onOpenChange={closeEditModal}>
      <DialogContent className="max-h-[90vh] overflow-hidden flex flex-col bg-[#0B1120] border-[#314158]/50 text-white max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#8B5CF6]/20 flex items-center justify-center">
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

        {/* Status Bar */}
        <div className="flex items-center justify-between p-3 bg-[#1E293B]/40 rounded-lg">
          <div className="flex items-center gap-2">
            <div className={cn(
              "h-2 w-2 rounded-full",
              formData.isActive ? "bg-emerald-400" : "bg-red-400"
            )} />
            <span className="text-sm text-[#90A1B9]">
              Status: {formData.isActive ? 'Active' : 'Inactive'}
            </span>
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
          <Alert className="bg-amber-500/10 border-amber-500/30">
            <AlertCircle className="h-4 w-4 text-amber-400" />
            <AlertDescription className="text-amber-200 text-sm">
              You cannot deactivate your own account
            </AlertDescription>
          </Alert>
        )}

        {!canEdit && (
          <Alert className="bg-red-500/10 border-red-500/30">
            <AlertCircle className="h-4 w-4 text-red-400" />
            <AlertDescription className="text-red-400 text-sm">
              You cannot edit users with the same or higher role level
            </AlertDescription>
          </Alert>
        )}

        {formError && (
          <Alert variant="destructive" className="bg-red-500/10 border-red-500/30">
            <AlertCircle className="h-4 w-4 text-red-400" />
            <AlertDescription className="text-red-400 text-sm">
              {formError}
            </AlertDescription>
          </Alert>
        )}

        {successMessage && (
          <Alert className="bg-emerald-500/10 border-emerald-500/30">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <AlertDescription className="text-emerald-400 text-sm">
              {successMessage}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 px-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name" className="text-sm text-[#90A1B9] flex items-center gap-2">
              <User className="h-3.5 w-3.5" />
              Full Name
            </Label>
            <Input
              id="edit-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-[#1E293B]/60 border-[#314158]/50 text-white placeholder:text-[#62748E]"
              disabled={!canEdit}
              required
            />
          </div>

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
              className="bg-[#1E293B]/60 border-[#314158]/50 text-white placeholder:text-[#62748E]"
              disabled={!canEdit}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-role" className="text-sm text-[#90A1B9] flex items-center gap-2">
              <Shield className="h-3.5 w-3.5" />
              Role
            </Label>
            <div className="relative">
              <select
                id="edit-role"
                value={formData.role}
                onChange={(e) => {
                  const newRole = e.target.value as UserRole;
                  setFormData({ ...formData, role: newRole, managerId: '' });
                }}
                disabled={!canEdit}
                className={cn(
                  "w-full px-3 py-2 rounded-md bg-[#1E293B]/60 border border-[#314158]/50 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]",
                  !canEdit && "opacity-50 cursor-not-allowed"
                )}
              >
                {getAvailableRoles().map((role) => (
                  <option key={role} value={role}>
                    {ROLE_DISPLAY[role].label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E] pointer-events-none" />
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={cn("text-xs", ROLE_DISPLAY[formData.role].badge)}>
                {ROLE_DISPLAY[formData.role].label}
              </Badge>
            </div>
          </div>

          {formData.role !== 'ADMIN' && availableManagers.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="edit-manager" className="text-sm text-[#90A1B9] flex items-center gap-2">
                <Users className="h-3.5 w-3.5" />
                Manager
              </Label>
              <div className="relative">
                <select
                  id="edit-manager"
                  value={formData.managerId}
                  onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                  disabled={!canEdit}
                  className={cn(
                    "w-full px-3 py-2 rounded-md bg-[#1E293B]/60 border border-[#314158]/50 text-white appearance-none focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50 focus:border-[#8B5CF6]",
                    !canEdit && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <option value="">-- No Manager --</option>
                  {availableManagers.map((manager) => (
                    <option key={manager.id} value={manager.id}>
                      {manager.name} ({ROLE_DISPLAY[manager.role].label})
                    </option>
                  ))}
                </select>
                <Users className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E] pointer-events-none" />
              </div>
              {editingUser.manager && !formData.managerId && (
                <p className="text-xs text-amber-400">
                  Current manager: {editingUser.manager.name} will be removed
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4 px-6 pb-4">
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
