'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertCircle, CheckCircle2, Rocket } from 'lucide-react';
import GalaxyBackground from '@/components/ui/GalaxyBackground';
import { cn } from '@/lib/utils';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) setError('Reset token is missing. Please request a new reset link.');
  }, [token]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => router.push('/login?reset=success'), 2500);
      return () => clearTimeout(timer);
    }
  }, [success, router]);

  const validatePassword = (pw: string) => {
    if (pw.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(pw)) return 'Password must contain an uppercase letter';
    if (!/[a-z]/.test(pw)) return 'Password must contain a lowercase letter';
    if (!/\d/.test(pw)) return 'Password must contain a number';
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(pw)) return 'Password must contain a special character';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError('Reset token is missing.');
      return;
    }

    const pwError = validatePassword(password);
    if (pwError) { setError(pwError); return; }
    if (password !== confirmPassword) { setError('Passwords do not match'); return; }

    setIsSubmitting(true);
    const result = await authApi.resetPassword(token, password);
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSuccess(true);
  };

  return (
    <Card className={cn(
      'w-full max-w-[440px] mx-4',
      'bg-[#0B1120]/70 backdrop-blur-xl',
      'rounded-2xl border border-[#6366F1]/20',
      'shadow-[0_0_40px_rgba(99,102,241,0.15)]',
      'relative z-10'
    )}>
      <CardHeader className="text-center pb-1">
        <div className="flex justify-center mb-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.4)]">
            <Rocket className="h-8 w-8 text-white" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold text-white font-orbitron tracking-wide">
          {success ? 'Password Updated!' : 'Reset Password'}
        </CardTitle>
        <CardDescription className="text-[#90A1B9] font-space-grotesk">
          {success ? 'Redirecting to login...' : 'Enter your new password below'}
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-4">
        {success ? (
          <div className="flex flex-col items-center gap-4 py-6">
            <div className="h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
            </div>
            <p className="text-white text-center font-space-grotesk">
              Password updated successfully.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-[#90A1B9] font-space-grotesk">New Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(null); }}
                placeholder="Enter new password"
                className="bg-[#1E293B]/50 border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#6366F1] h-12 rounded-xl"
                disabled={isSubmitting || !token}
              />
              <ul className="text-xs text-[#62748E] space-y-1">
                <li className={cn(password.length >= 8 && 'text-green-400')}>• At least 8 characters</li>
                <li className={cn(/[A-Z]/.test(password) && 'text-green-400')}>• One uppercase letter</li>
                <li className={cn(/[a-z]/.test(password) && 'text-green-400')}>• One lowercase letter</li>
                <li className={cn(/\d/.test(password) && 'text-green-400')}>• One number</li>
                <li className={cn(/[!@#$%^&*(),.?":{}|<>]/.test(password) && 'text-green-400')}>• One special character</li>
              </ul>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-[#90A1B9] font-space-grotesk">Confirm Password</label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setError(null); }}
                placeholder="Confirm new password"
                className="bg-[#1E293B]/50 border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#6366F1] h-12 rounded-xl"
                disabled={isSubmitting || !token}
              />
              {confirmPassword && password !== confirmPassword && (
                <p className="text-xs text-red-400">Passwords do not match</p>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={isSubmitting || !token}
              className={cn(
                'w-full h-12 rounded-xl',
                'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6]',
                'text-white font-semibold font-rajdhani text-lg',
                'shadow-lg shadow-[#6366F1]/30',
                'transition-all duration-300 hover:shadow-[0_0_30px_rgba(99,102,241,0.5)]',
                'hover:scale-[1.02] disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100',
                'flex items-center justify-center gap-2'
              )}
            >
              {isSubmitting ? (
                <><Loader2 className="h-5 w-5 animate-spin" /><span>Resetting...</span></>
              ) : (
                'Reset Password'
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent p-4">
      <GalaxyBackground />
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6366F1]/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6]/20 rounded-full blur-[128px]" />
      </div>
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
