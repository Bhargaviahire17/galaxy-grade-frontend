'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/auth.store';
import type { UserRole } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  allowedRoles,
  redirectTo = '/login',
}: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated, requiresPasswordChange, hasHydrated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait for hydration and loading to complete
    if (!hasHydrated || isLoading) return;

    // Not authenticated - redirect to login
    if (!isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    // First login - must change password
    if (requiresPasswordChange) {
      router.push('/change-password');
      return;
    }

    // Check role-based access
    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
      router.push('/dashboard');
      return;
    }
  }, [hasHydrated, isLoading, isAuthenticated, requiresPasswordChange, user, allowedRoles, router, redirectTo]);

  if (!hasHydrated || isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0B1120]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#6366F1]" />
          <p className="text-[#90A1B9]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || requiresPasswordChange) {
    return null;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}

// Role-specific route wrappers
export function AdminRoute({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={['ADMIN']}>{children}</ProtectedRoute>;
}

export function HeadRoute({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={['HEAD', 'ADMIN']}>{children}</ProtectedRoute>;
}

export function LeadRoute({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={['LEAD', 'HEAD', 'ADMIN']}>{children}</ProtectedRoute>;
}

export function EmployeeRoute({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute allowedRoles={['EMPLOYEE', 'LEAD', 'HEAD', 'ADMIN']}>{children}</ProtectedRoute>;
}

export default ProtectedRoute;
