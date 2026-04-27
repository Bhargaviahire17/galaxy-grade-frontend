'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAdminProfile } from '@/hooks/useAdminProfile';
import { profileService } from '@/services/profile.service';
import { 
  User, 
  Mail, 
  Building2, 
  Shield, 
  Clock, 
  Lock,
  AlertCircle,
  RefreshCw,
  Key,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow, format, isValid, parseISO } from 'date-fns';

interface SectionCardProps {
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
}

function SectionCard({ title, description, icon: Icon, children, className }: SectionCardProps) {
  return (
    <Card className={cn("glass-card rounded-xl border-[#314158]/30", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-[#6366F1]/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-[#6366F1]" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-white">{title}</CardTitle>
            {description && <CardDescription className="text-xs text-[#62748E]">{description}</CardDescription>}
          </div>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

// Safe date formatting functions with proper null handling
function formatDateRelative(date: string | null | undefined): string {
  if (!date) return 'Never';
  try {
    const parsed = typeof date === 'string' ? parseISO(date) : new Date(date);
    if (!isValid(parsed)) return 'Never';
    return formatDistanceToNow(parsed, { addSuffix: true });
  } catch {
    return 'Never';
  }
}

function formatDateFull(date: string | null | undefined): string {
  if (!date) return 'N/A';
  try {
    const parsed = typeof date === 'string' ? parseISO(date) : new Date(date);
    if (!isValid(parsed)) return 'N/A';
    return format(parsed, 'MMM d, yyyy h:mm a');
  } catch {
    return 'N/A';
  }
}

// Change Password Dialog Component
function ChangePasswordDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validatePassword = (password: string): boolean => {
    return password.length >= 8;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setResult({ success: false, message: 'New passwords do not match' });
      return;
    }
    
    if (!validatePassword(newPassword)) {
      setResult({ success: false, message: 'Password must be at least 8 characters' });
      return;
    }
    
    setIsSubmitting(true);
    setResult(null);
    
    const response = await profileService.changePassword(currentPassword, newPassword);
    
    if (response.data) {
      setResult({ success: true, message: 'Password changed successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => onOpenChange(false), 1500);
    } else {
      setResult({ success: false, message: response.error || 'Failed to change password' });
    }
    
    setIsSubmitting(false);
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onOpenChange(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setResult(null);
    }
  };

  const passwordsMatch = newPassword && confirmPassword && newPassword === confirmPassword;
  const passwordsMismatch = newPassword && confirmPassword && newPassword !== confirmPassword;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="p-0 overflow-hidden max-w-md w-full bg-[#0B1120] border border-white/10 rounded-2xl">
        {/* Header */}
        <div className="p-6 md:p-8 pb-0">
          <DialogHeader className="mb-4">
            <DialogTitle className="flex items-center gap-2 text-xl font-semibold text-white">
              <Key className="h-5 w-5 text-[#6366F1]" />
              Change Password
            </DialogTitle>
            <DialogDescription className="text-sm text-[#62748E]">
              Enter your current password and choose a new one.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 md:p-8 pt-0 space-y-6">
          <div className="flex flex-col gap-4">
            {/* Current Password */}
            <div className="space-y-1">
              <Label htmlFor="current" className="text-sm font-medium text-[#90A1B9]">
                Current Password
              </Label>
              <div className="relative">
                <Input
                  id="current"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-11 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-[#62748E] focus:ring-2 focus:ring-[#6366F1] focus:border-transparent pr-10"
                  placeholder="Enter current password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#62748E] hover:text-white transition-colors"
                >
                  {showCurrentPassword ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-1">
              <Label htmlFor="new" className="text-sm font-medium text-[#90A1B9]">
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="new"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-11 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder:text-[#62748E] focus:ring-2 focus:ring-[#6366F1] focus:border-transparent pr-10"
                  placeholder="Enter new password"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#62748E] hover:text-white transition-colors"
                >
                  {showNewPassword ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {newPassword && !validatePassword(newPassword) && (
                <p className="text-xs text-[#EF4444] mt-1">Password must be at least 8 characters</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1">
              <Label htmlFor="confirm" className="text-sm font-medium text-[#90A1B9]">
                Confirm New Password
              </Label>
              <div className="relative">
                <Input
                  id="confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={cn(
                    "h-11 px-4 py-2 rounded-lg bg-white/5 border text-white placeholder:text-[#62748E] focus:ring-2 focus:ring-[#6366F1] focus:border-transparent pr-10",
                    passwordsMatch ? "border-[#10B981]/50 focus:ring-[#10B981]" : "border-white/10",
                    passwordsMismatch && "border-[#EF4444]/50 focus:ring-[#EF4444]"
                  )}
                  placeholder="Confirm new password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#62748E] hover:text-white transition-colors"
                >
                  {showConfirmPassword ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {passwordsMismatch && (
                <p className="text-xs text-[#EF4444] mt-1">Passwords do not match</p>
              )}
              {passwordsMatch && (
                <p className="text-xs text-[#10B981] mt-1 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Passwords match
                </p>
              )}
            </div>
          </div>

          {/* Result Message */}
          {result && (
            <div className={cn(
              "flex items-center gap-2 p-3 rounded-lg text-sm",
              result.success ? "bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/20" : "bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20"
            )}>
              {result.success ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
              <span>{result.message}</span>
            </div>
          )}

          {/* Button Section */}
          <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-white/10">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              disabled={isSubmitting}
              className="text-[#90A1B9] hover:text-white hover:bg-white/5"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !currentPassword || !newPassword || !confirmPassword || passwordsMismatch || !validatePassword(newPassword)}
              className="px-5 py-2.5 rounded-lg bg-linear-to-r from-[#6366F1] to-[#8B5CF6] hover:from-[#5558E3] hover:to-[#7C3AED] text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <svg className="h-4 w-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Changing...
                </>
              ) : (
                'Change Password'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminProfile() {
  const { data, loading, error, refresh } = useAdminProfile();
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  if (error && !data) {
    return (
      <div className="glass-card rounded-xl border-[#EF4444]/30 bg-[#EF4444]/10 p-8 text-center">
        <AlertCircle className="h-12 w-12 text-[#EF4444] mx-auto mb-4" />
        <h3 className="text-lg font-bold text-white mb-2">Failed to Load Admin Profile</h3>
        <p className="text-[#90A1B9] mb-4">{error}</p>
        <Button onClick={refresh} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    );
  }

  const identity = data?.identity;
  const security = data?.security;

  return (
    <div className="space-y-4">
      {/* SECTION 1: Admin Identity */}
      <SectionCard 
        title="Admin Identity" 
        description="System administrator account information"
        icon={Shield}
        className="border-l-4 border-l-[#6366F1]"
      >
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-xl bg-linear-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shrink-0">
            <User className="h-8 w-8 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              {loading ? (
                <Skeleton className="h-6 w-40 bg-[#1E293B]" />
              ) : (
                <h2 className="text-xl font-bold text-white font-orbitron">{identity?.name}</h2>
              )}
              <Badge 
                variant={identity?.accountStatus === 'Active' ? 'default' : 'destructive'}
                className={cn(
                  "border",
                  identity?.accountStatus === 'Active' 
                    ? "bg-[#10B981]/20 text-[#10B981] border-[#10B981]/30" 
                    : "bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/30"
                )}
              >
                {identity?.accountStatus || 'Active'}
              </Badge>
              <Badge className="bg-[#6366F1]/20 text-[#6366F1] border-[#6366F1]/30">
                {identity?.role || 'ADMIN'}
              </Badge>
            </div>
            
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-[#90A1B9]">
                <Mail className="h-4 w-4 text-[#62748E]" />
                {loading ? <Skeleton className="h-4 w-32 bg-[#1E293B]" /> : identity?.email}
              </div>
              <div className="flex items-center gap-2 text-[#90A1B9]">
                <Building2 className="h-4 w-4 text-[#62748E]" />
                {loading ? <Skeleton className="h-4 w-32 bg-[#1E293B]" /> : identity?.organization}
              </div>
              <div className="flex items-center gap-2 text-[#90A1B9]">
                <Clock className="h-4 w-4 text-[#62748E]" />
                {loading ? (
                  <Skeleton className="h-4 w-32 bg-[#1E293B]" />
                ) : (
                  <span>Last login: <span className="text-white">{formatDateRelative(identity?.lastLoginAt)}</span></span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[#90A1B9]">
                <Shield className="h-4 w-4 text-[#62748E]" />
                {loading ? (
                  <Skeleton className="h-4 w-32 bg-[#1E293B]" />
                ) : (
                  <span>Created: <span className="text-white">{formatDateFull(identity?.createdAt)}</span></span>
                )}
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 2: Security & Access Control */}
      <SectionCard 
        title="Security & Access Control" 
        description="Account security settings"
        icon={Lock}
        className="border-l-4 border-l-[#EF4444]"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Change Password Button */}
          <Button 
            variant="outline" 
            className="w-full justify-start gap-2 h-auto py-3 border-[#314158]/50 hover:bg-[#1E293B]/60"
            onClick={() => setChangePasswordOpen(true)}
          >
            <div className="h-8 w-8 rounded-lg bg-[#EF4444]/10 flex items-center justify-center">
              <Key className="h-4 w-4 text-[#EF4444]" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-white">Change Password</p>
              <p className="text-xs text-[#62748E]">Update your credentials</p>
            </div>
          </Button>

          {/* Account Status */}
          <div className="p-3 rounded-lg bg-[#0B1120]/60 border border-[#314158]/30">
            <div className="flex items-center gap-3">
              <div className={cn(
                "h-8 w-8 rounded-lg flex items-center justify-center",
                security?.accountStatus === 'Active' ? "bg-[#10B981]/10" : "bg-[#EF4444]/10"
              )}>
                <Shield className={cn(
                  "h-4 w-4",
                  security?.accountStatus === 'Active' ? "text-[#10B981]" : "text-[#EF4444]"
                )} />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Account Status</p>
                <p className="text-xs text-[#62748E]">
                  {loading ? 'Loading...' : security?.accountStatus || 'Active'}
                </p>
              </div>
            </div>
          </div>

          {/* Last Login */}
          <div className="p-3 rounded-lg bg-[#0B1120]/60 border border-[#314158]/30">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-[#6366F1]/10 flex items-center justify-center">
                <Clock className="h-4 w-4 text-[#6366F1]" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Last Login</p>
                <p className="text-xs text-[#62748E]">
                  {loading ? 'Loading...' : formatDateFull(security?.lastLoginAt)}
                </p>
              </div>
            </div>
            {security?.forcePasswordChange && (
              <div className="mt-2 p-2 rounded bg-[#F59E0B]/10 border border-[#F59E0B]/30">
                <p className="text-xs text-[#F59E0B]">Password change required on first login</p>
              </div>
            )}
          </div>
        </div>
      </SectionCard>

      {/* Change Password Dialog */}
      <ChangePasswordDialog 
        open={changePasswordOpen} 
        onOpenChange={setChangePasswordOpen} 
      />

      {/* Data Freshness */}
      <div className="flex items-center justify-between text-xs text-[#62748E] px-1">
        <span>Last updated: {data?.lastUpdated ? formatDateRelative(data.lastUpdated) : 'Unknown'}</span>
        <Button variant="ghost" size="sm" onClick={refresh} className="h-6 gap-1 text-[#90A1B9] hover:text-white">
          <RefreshCw className="h-3 w-3" />
          Refresh
        </Button>
      </div>
    </div>
  );
}

export default AdminProfile;
