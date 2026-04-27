'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth.store';
import type { UserRole } from '@/lib/types';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[];
  fallback?: React.ReactNode;
}

export function RoleGuard({ children, allowedRoles, fallback }: RoleGuardProps) {
  const { user, isLoading, isAuthenticated, hasHydrated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait for hydration to complete before making auth decisions
    if (!hasHydrated || isLoading) return;

    if (!isAuthenticated) {
      router.push('/login');
    } else if (user && !allowedRoles.includes(user.role)) {
      // Redirect to dashboard if user doesn't have permission
      router.push('/dashboard');
    }
  }, [hasHydrated, isLoading, isAuthenticated, user, allowedRoles, router]);

  // Block rendering until hydration completes to prevent false "Access Denied"
  if (!hasHydrated || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6366F1]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (user && !allowedRoles.includes(user.role)) {
    return fallback || (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-6">
        <div className="text-6xl mb-4">🚫</div>
        <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
        <p className="text-[#90A1B9]">
          You don&apos;t have permission to access this page.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

// Pre-configured guards for each role
export function AdminGuard({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>{children}</RoleGuard>;
}

export function HeadGuard({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['HEAD', 'ADMIN']}>{children}</RoleGuard>;
}

export function LeadGuard({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['LEAD', 'HEAD', 'ADMIN']}>{children}</RoleGuard>;
}

export function ManagerGuard({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={['ADMIN', 'HEAD', 'LEAD']}>{children}</RoleGuard>;
}
