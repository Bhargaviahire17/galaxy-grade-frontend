'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertCircle, CheckCircle2, Rocket } from 'lucide-react';
import GalaxyBackground from '@/components/ui/GalaxyBackground';
import { cn } from '@/lib/utils';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError('Please enter your email address');
      return;
    }

    setIsSubmitting(true);
    const result = await authApi.forgotPassword(trimmed);
    setIsSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent p-4">
      <GalaxyBackground />
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#6366F1]/20 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#8B5CF6]/20 rounded-full blur-[128px]" />
      </div>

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
            {submitted ? 'Check Your Email' : 'Forgot Password?'}
          </CardTitle>
          <CardDescription className="text-[#90A1B9] font-space-grotesk">
            {submitted
              ? 'If that email exists, a reset link has been sent.'
              : 'Enter your email and we\'ll send you a reset link'}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          {submitted ? (
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="h-16 w-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
              <Button
                onClick={() => router.push('/login')}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold font-rajdhani text-lg"
              >
                Back to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2">
              <div className="space-y-2">
                <label className="text-sm text-[#90A1B9] font-space-grotesk">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(null); }}
                  placeholder="user@company.com"
                  className="bg-[#1E293B]/50 border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#6366F1] h-12 rounded-xl"
                  disabled={isSubmitting}
                  autoFocus
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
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
                  <><Loader2 className="h-5 w-5 animate-spin" /><span>Sending...</span></>
                ) : (
                  'Send Reset Link'
                )}
              </Button>

              <button
                type="button"
                onClick={() => router.push('/login')}
                className="w-full text-sm text-[#64748b] hover:text-[#94a3b8] transition-colors font-space-grotesk text-center pt-1"
              >
                Back to Login
              </button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
