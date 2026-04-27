'use client';

import { ReactNode, useEffect, useRef } from 'react';
import { useAuth } from '@/stores/auth.store';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { fetchCurrentUser, hasHydrated } = useAuth();
  const hasFetched = useRef(false);

  // Fetch current user after store is hydrated (for page refreshes)
  // Only runs ONCE when hydration completes
  useEffect(() => {
    if (hasHydrated && !hasFetched.current) {
      hasFetched.current = true;
      fetchCurrentUser();
    }
  }, [hasHydrated]);

  return <>{children}</>;
}

export default AuthProvider;
