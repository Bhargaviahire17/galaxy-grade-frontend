'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useRef, Suspense } from 'react';
import { useAuth } from '@/stores/auth.store';
import { Button } from '@/components/ui/button';
import { GalaxyBackground } from '@/components/ui/GalaxyBackground';
import { Input } from '@/components/ui/input';
import { Rocket, Loader2, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

// Subtle static radial glow — no animation, no dynamic values
function RadialGlow({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={cn(
        'absolute rounded-full blur-[120px] pointer-events-none',
        'bg-purple-600/20',
        className
      )}
      style={style}
    />
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetSuccess = searchParams.get('reset') === 'success';
  const { login, isAuthenticated, isLoading: authLoading, requiresPasswordChange, user, error, clearError } = useAuth();

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [domain, setDomain] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Page-exit transition state
  const [isExiting, setIsExiting] = useState(false);
  const redirectPathRef = useRef<string>('/dashboard');

  // Trigger the exit transition then navigate
  const triggerExit = (path: string) => {
    redirectPathRef.current = path;
    setIsExiting(true);
  };

  // When isExiting flips to true, wait for CSS transition then push route
  useEffect(() => {
    if (!isExiting) return;
    const timer = setTimeout(() => {
      router.push(redirectPathRef.current);
    }, 420); // slightly longer than the 400ms CSS transition
    return () => clearTimeout(timer);
  }, [isExiting, router]);

  // Handle redirect after successful login
  useEffect(() => {
    if (isAuthenticated && user) {
      triggerExit('/dashboard');
    }
    if (requiresPasswordChange) {
      triggerExit('/change-password');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user, requiresPasswordChange]);

  // Clear errors when form changes
  useEffect(() => {
    if (error) clearError();
    if (formError) setFormError(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email, password, domain]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || authLoading) return;

    setFormError(null);
    setIsSubmitting(true);

    if (!email || !password) {
      setFormError('Please fill in both email and password');
      setIsSubmitting(false);
      return;
    }

    const trimmedDomain = domain.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setFormError('Please enter a valid email address');
      setIsSubmitting(false);
      return;
    }

    if (trimmedDomain) {
      const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9](?:\.[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9])*$/;
      if (!domainRegex.test(trimmedDomain)) {
        setFormError('Please enter a valid domain (e.g., apptware.com)');
        setIsSubmitting(false);
        return;
      }
    }

    try {
      const result = await login({ email, password, ...(trimmedDomain ? { domain: trimmedDomain } : {}) });
      if (!result.success && result.error) {
        setFormError(result.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = authLoading || isSubmitting || isExiting;

  return (
    <div
      id="login-page-root"
      className={cn(
        'relative min-h-screen grid grid-cols-1 lg:grid-cols-[60%_40%] overflow-hidden',
        'page-transition',
        isExiting && 'page-transition--exit'
      )}
    >
      <GalaxyBackground />
      {/* Controlled overlay — lets stars breathe while keeping UI readable */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#020617]/60 to-black/50 z-0 pointer-events-none" />
      {/* LEFT SIDE - Brand Section (60%) */}
      <div className="relative hidden lg:flex flex-col justify-center items-center p-12 overflow-hidden bg-[#060b1a]/30">
        {/* Static decorative glows */}
        <RadialGlow className="top-0 left-0 w-[500px] h-[500px] opacity-60" />
        <RadialGlow className="bottom-0 right-0 w-[400px] h-[400px] opacity-50" />
        <RadialGlow className="top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-purple-500/10" />

        {/* Top-left branding */}
        <div className="absolute top-8 left-8 z-20">
          <div className="flex items-center gap-3">
            <Image
              src="/icon.webp"
              alt="Galaxy Grade"
              width={36}
              height={36}
              className="rounded-lg shadow-[0_0_16px_rgba(124,92,255,0.5)]"
              priority
            />
            <span className="font-orbitron font-semibold text-xl text-white drop-shadow-[0_0_12px_rgba(139,92,246,0.6)]">
              Galaxy Grade
            </span>
          </div>
        </div>

        {/* Glassmorphism branding card */}
        <div className="relative z-10 flex flex-col items-center p-10 rounded-2xl bg-[#0f172a]/40 backdrop-blur-md border border-white/5">
          {/* Static icon */}
          <div className="relative mb-8">
            <Rocket
              className="w-20 h-20 text-[#e6ebff]"
              strokeWidth={1.5}
              style={{ filter: 'drop-shadow(0 0 18px rgba(124,92,255,0.45))' }}
            />
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-10 bg-gradient-to-t from-purple-600/50 via-purple-400/30 to-transparent rounded-full blur-md opacity-50" />
          </div>

          <h1 className="text-4xl xl:text-5xl font-bold text-center text-[#e6ebff] font-orbitron leading-tight mb-4">
            Workflows, gamified
            <br />
            <span className="bg-gradient-to-r from-[#a855f7]/80 via-[#7c5cff] to-[#a855f7]/80 bg-clip-text text-transparent">
              across the galaxy
            </span>
          </h1>

          <p className="text-lg text-center text-[#94a3b8] font-space-grotesk max-w-md">
            Assign missions, earn XP, and track performance in real-time.
          </p>

          {/* Feature badges */}
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {['XP System', 'Quests', 'Leaderboards', 'Achievements'].map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#0f172a]/50 backdrop-blur-sm border border-[#7c5cff]/20 transition-all duration-300 hover:bg-[#7c5cff]/20 hover:border-[#7c5cff]/40 hover:shadow-[0_0_20px_rgba(124,92,255,0.3)] cursor-default"
              >
                <Sparkles className="w-4 h-4 text-[#7c5cff]/70" />
                <span className="text-sm text-[#94a3b8] font-medium">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Divider glow */}
      <div className="hidden lg:block absolute left-[60%] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#7c5cff]/30 to-transparent pointer-events-none z-20" />

      {/* RIGHT SIDE - Form Section (40%) */}
      <div className="relative flex flex-col justify-center items-center p-6 lg:p-12 bg-[#060b1a]/20">
        {/* Radial glow behind card */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />

        {/* Login Card */}
        <div
          className={cn(
            'w-full max-w-[420px] relative z-10',
            'rounded-2xl',
            'transition-all duration-500 ease-out'
          )}
        >
          {/* Card background */}
          <div className="absolute inset-0 rounded-2xl bg-[rgba(15,23,42,0.6)] backdrop-blur-xl" />
          <div className="absolute inset-0 rounded-2xl border border-[#7c5cff]/20" />
          <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-[#7c5cff]/20 via-transparent to-[#a855f7]/20 blur-md opacity-50" />
          <div className="absolute -inset-[1px] rounded-2xl bg-gradient-to-r from-[#7c5cff]/30 via-[#a855f7]/20 to-[#7c5cff]/30 blur-xl opacity-0 hover:opacity-100 transition-opacity duration-500 -z-10" />

          <div className="relative p-8">
            {/* Mobile logo */}
            <div className="lg:hidden flex justify-center mb-6">
              <Image
                src="/icon.webp"
                alt="Galaxy Grade"
                width={56}
                height={56}
                className="rounded-xl shadow-[0_0_30px_rgba(124,92,255,0.4)]"
                priority
              />
            </div>

            <h2 className="text-center text-2xl font-bold font-orbitron tracking-wide mb-2 text-[#e6ebff]">
              Welcome Back
            </h2>
            <p className="text-center text-sm text-[#94a3b8] font-space-grotesk mb-8">
              Sign in to continue your journey through the stars
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-sm text-[#94a3b8] font-space-grotesk font-medium">
                  Email Address
                </label>
                <Input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@company.com"
                  className={cn(
                    'h-12 rounded-xl',
                    'bg-[#0f172a]/60',
                    'border-0',
                    'text-[#e6ebff] placeholder:text-[#64748b]',
                    'transition-all duration-300',
                    'focus:ring-2 focus:ring-[#7c5cff]/40 focus:shadow-[0_0_20px_rgba(124,92,255,0.15)]',
                    'focus:bg-[#0f172a]/80',
                    'hover:bg-[#0f172a]/70'
                  )}
                  disabled={isLoading}
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-sm text-[#94a3b8] font-space-grotesk font-medium">
                  Password
                </label>
                <Input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={cn(
                    'h-12 rounded-xl',
                    'bg-[#0f172a]/60',
                    'border-0',
                    'text-[#e6ebff] placeholder:text-[#64748b]',
                    'transition-all duration-300',
                    'focus:ring-2 focus:ring-[#7c5cff]/40 focus:shadow-[0_0_20px_rgba(124,92,255,0.15)]',
                    'focus:bg-[#0f172a]/80',
                    'hover:bg-[#0f172a]/70'
                  )}
                  disabled={isLoading}
                />
              </div>

              {/* Domain (optional) */}
              <div className="space-y-1.5">
                <label className="text-sm text-[#94a3b8] font-space-grotesk font-medium">
                  Organization Domain{' '}
                  <span className="text-[#64748b] font-normal">(Optional)</span>
                </label>
                <Input
                  id="login-domain"
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="apptware.com"
                  className={cn(
                    'h-12 rounded-xl',
                    'bg-[#0f172a]/60',
                    'border-0',
                    'text-[#e6ebff] placeholder:text-[#64748b]',
                    'transition-all duration-300',
                    'focus:ring-2 focus:ring-[#7c5cff]/40 focus:shadow-[0_0_20px_rgba(124,92,255,0.15)]',
                    'focus:bg-[#0f172a]/80',
                    'hover:bg-[#0f172a]/70'
                  )}
                  disabled={isLoading}
                />
                <p className="text-xs text-[#64748b] font-space-grotesk">
                  Not required for global administrators
                </p>
              </div>

              {/* Reset success banner */}
              {resetSuccess && (
                <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-xl">
                  <CheckCircle2 className="h-4 w-4 text-green-400 shrink-0" />
                  <p className="text-sm text-green-400 font-space-grotesk">Password updated successfully. Please log in.</p>
                </div>
              )}

              {/* Error */}
              {(formError || error) && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl">
                  <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />
                  <p className="text-sm text-red-400 font-space-grotesk">{formError || error}</p>
                </div>
              )}

              {/* Submit */}
              <div className="flex justify-end">
                <a
                  href="/forgot-password"
                  className="text-xs text-[#7c5cff] hover:text-[#a855f7] transition-colors font-space-grotesk"
                >
                  Forgot Password?
                </a>
              </div>

              <Button
                id="login-submit-btn"
                type="submit"
                disabled={isLoading}
                className={cn(
                  'w-full h-14 rounded-xl mt-2',
                  'bg-gradient-to-r from-[#7c5cff] to-[#a855f7]',
                  'text-[#e6ebff] font-semibold font-rajdhani text-lg tracking-wide',
                  'shadow-lg shadow-[#7c5cff]/25',
                  'transition-all duration-300',
                  'hover:shadow-[0_0_40px_rgba(124,92,255,0.5)]',
                  'hover:scale-[1.02]',
                  'hover:-translate-y-0.5',
                  'active:scale-[0.98]',
                  'disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:translate-y-0',
                  'flex items-center justify-center gap-2'
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Launching...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="h-5 w-5" />
                    <span>Launch into Galaxy</span>
                  </>
                )}
              </Button>
            </form>

            {/* Footer */}
            <div className="pt-8 text-center">
              <p className="text-xs text-[#64748b] font-space-grotesk">
                Secure enterprise authentication{' '}
                <span className="text-[#7c5cff]">Powered by Galaxy Grade</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
