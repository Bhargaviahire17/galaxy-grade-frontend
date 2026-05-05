'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Rocket, Loader2, AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import GalaxyBackground from '@/components/ui/GalaxyBackground';
import { cn } from '@/lib/utils';

export default function ChangePasswordPage() {
  const router = useRouter();
  const {
    firstLoginPasswordChange,
    isLoading,
    requiresPasswordChange,
    isAuthenticated,
    user,
    tempUserId,
    error,
    clearError
  } = useAuth();

  // Determine if this is a forced password reset or first login
  // This could be passed via query param or determined from state
  const [isForcedReset] = useState(() => {
    // Check URL query param or localStorage flag set during login
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('reason') === 'password_reset';
    }
    return false;
  });
  
  // Form state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Redirect if not requiring password change
  useEffect(() => {
    if (!requiresPasswordChange && isAuthenticated && user) {
      const roleDashboardMap: Record<string, string> = {
        admin: '/dashboard/admin',
        head: '/dashboard/head',
        lead: '/dashboard/lead',
        employee: '/dashboard',
      };
      router.push(roleDashboardMap[user.role] || '/dashboard');
    }
  }, [requiresPasswordChange, isAuthenticated, user, router]);

  // Clear errors when form changes
  useEffect(() => {
    if (error) clearError();
    if (formError) setFormError(null);
  }, [newPassword, confirmPassword]);

  const validatePassword = (password: string): { valid: boolean; error?: string } => {
    if (password.length < 8) {
      return { valid: false, error: 'Password must be at least 8 characters' };
    }
    
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    if (!hasUpperCase || !hasLowerCase || !hasNumbers || !hasSpecialChar) {
      return { 
        valid: false, 
        error: 'Password must contain uppercase, lowercase, number, and special character' 
      };
    }
    
    return { valid: true };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (!newPassword || !confirmPassword) {
      setFormError('Please fill in all fields');
      return;
    }

    const validation = validatePassword(newPassword);
    if (!validation.valid) {
      setFormError(validation.error || 'Invalid password');
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    // Attempt password change
    const result = await firstLoginPasswordChange({ newPassword });
    
    if (result.success) {
      setSuccess(true);
      // Redirect after short delay
      setTimeout(() => {
        if (result.user) {
          const roleDashboardMap: Record<string, string> = {
            admin: '/dashboard/admin',
            head: '/dashboard/head',
            lead: '/dashboard/lead',
            employee: '/dashboard',
          };
          router.push(roleDashboardMap[result.user.role] || '/dashboard');
        }
      }, 2000);
    } else if (result.error) {
      setFormError(result.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent p-4">
      <GalaxyBackground />
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6366F1]/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6]/20 rounded-full blur-[128px]" />
      </div>

      <Card className={cn(
          'w-full max-w-[500px] mx-4',
          'bg-[#0B1120]/70 backdrop-blur-xl',
          'rounded-2xl',
          'border border-[#6366F1]/20',
          'shadow-[0_0_40px_rgba(99,102,241,0.15)]',
          'transition-all duration-500 ease-out',
          'hover:-translate-y-1',
          'hover:shadow-[0_0_60px_rgba(99,102,241,0.25)]',
          'hover:border-[#6366F1]/40',
          'relative z-10'
        )}>
        <CardHeader className="text-center pb-1">
          {/* Logo */}
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-2xl bg-linear-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.4)]">
              <Rocket className="h-8 w-8 text-white" />
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold text-white font-orbitron tracking-wide">
            {success 
              ? 'Password Updated!' 
              : isForcedReset 
                ? 'Password Reset Required' 
                : 'Change Password'}
          </CardTitle>
          <CardDescription className="text-[#90A1B9] font-space-grotesk">
            {success 
              ? 'Redirecting to your dashboard...' 
              : isForcedReset
                ? 'Your password has been reset by an administrator. Please set a new password to continue.'
                : 'Set a new password for your account'}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-3">
          {success ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <div className="h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
              <p className="text-white text-center">
                Your password has been changed successfully.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Info Alert */}
              <div className={cn(
                "p-3 border rounded-lg flex items-start gap-2",
                isForcedReset 
                  ? "bg-amber-500/10 border-amber-500/30" 
                  : "bg-[#6366F1]/10 border-[#6366F1]/30"
              )}>
                {isForcedReset ? (
                  <Lock className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                ) : (
                  <Rocket className="h-4 w-4 text-[#6366F1] mt-0.5 shrink-0" />
                )}
                <p className="text-sm text-[#90A1B9]">
                  {isForcedReset 
                    ? "Your administrator has reset your password for security reasons. You must create a new password before accessing your account."
                    : "This is your first login. Please set a secure password to continue."}
                </p>
              </div>

              {/* New Password Field */}
              <div className="space-y-2">
                <label className="text-sm text-[#90A1B9] font-space-grotesk">
                  New Password
                </label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="bg-[#1E293B]/50 border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#6366F1]"
                  disabled={isLoading}
                />
                <ul className="text-xs text-[#62748E] space-y-1">
                  <li className={cn(newPassword.length >= 8 && 'text-green-400')}>
                    • At least 8 characters
                  </li>
                  <li className={cn(/[A-Z]/.test(newPassword) && 'text-green-400')}>
                    • One uppercase letter
                  </li>
                  <li className={cn(/[a-z]/.test(newPassword) && 'text-green-400')}>
                    • One lowercase letter
                  </li>
                  <li className={cn(/\d/.test(newPassword) && 'text-green-400')}>
                    • One number
                  </li>
                  <li className={cn(/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) && 'text-green-400')}>
                    • One special character
                  </li>
                </ul>
              </div>

              {/* Confirm Password Field */}
              <div className="space-y-2">
                <label className="text-sm text-[#90A1B9] font-space-grotesk">
                  Confirm Password
                </label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="bg-[#1E293B]/50 border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#6366F1]"
                  disabled={isLoading}
                />
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-red-400">Passwords do not match</p>
                )}
              </div>

              {/* Error Display */}
              {(formError || error) && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                  <p className="text-sm text-red-400">{formError || error}</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className={cn(
                'w-full h-12 rounded-xl',
                'bg-linear-to-r from-[#6366F1] to-[#C27AFF]',
                'text-white font-semibold font-rajdhani text-lg',
                'shadow-lg shadow-[#6366F1]/30',
                'transition-all duration-300',
                'hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]',
                'hover:scale-[1.02]',
                'hover:brightness-110',
                'disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100',
                'flex items-center justify-center gap-2'
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Set Password & Continue'
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
