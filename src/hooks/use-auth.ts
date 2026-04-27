'use client';

import { createContext, useContext, useCallback, useState, useEffect } from 'react';
import useSWR from 'swr';
import { authApi } from '@/lib/api/auth';
import { apiClient } from '@/lib/api/client';
import { usersApi } from '@/lib/api/users';
import type { User, LoginCredentials, RegisterData, UserRole } from '@/lib/types';

// Demo users for testing without backend (5 roles)
const DEMO_USERS: Record<UserRole, User> = {
  SUPER_ADMIN: {
    id: '0',
    email: 'superadmin@galaxygrade.com',
    name: 'System Overlord',
    role: 'SUPER_ADMIN',
    avatar_url: '',
    level: 100,
    xp: 999999,
    total_stars: 9999,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: new Date().toISOString(),
    isActive: true,
    isFirstLogin: false,
  },
  ADMIN: {
    id: '1',
    email: 'admin@apptware.com',
    name: 'Admin User',
    role: 'ADMIN',
    avatar_url: '',
    department: 'Management',
    level: 20,
    xp: 9999,
    total_stars: 500,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: new Date().toISOString(),
    tenantId: 'demo-tenant',
    isActive: true,
    isFirstLogin: false,
  },
  HEAD: {
    id: '2',
    email: 'head@apptware.com',
    name: 'Head User',
    role: 'HEAD',
    avatar_url: '',
    department: 'Engineering',
    level: 15,
    xp: 7500,
    total_stars: 350,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: new Date().toISOString(),
    tenantId: 'demo-tenant',
    isActive: true,
    isFirstLogin: false,
  },
  LEAD: {
    id: '3',
    email: 'lead@apptware.com',
    name: 'Lead User',
    role: 'LEAD',
    avatar_url: '',
    department: 'Product',
    level: 10,
    xp: 4500,
    total_stars: 200,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: new Date().toISOString(),
    tenantId: 'demo-tenant',
    isActive: true,
    isFirstLogin: false,
  },
  EMPLOYEE: {
    id: '4',
    email: 'employee@apptware.com',
    name: 'Employee User',
    role: 'EMPLOYEE',
    avatar_url: '',
    department: 'Design',
    level: 5,
    xp: 1500,
    total_stars: 50,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: new Date().toISOString(),
    tenantId: 'demo-tenant',
    isActive: true,
    isFirstLogin: false,
  },
};

// Set to false to use real backend APIs (REQUIRED FOR PRODUCTION)
const DEMO_MODE = true;

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
  refreshUser: () => Promise<void>;
  isDemoMode: boolean;
  setUserByRole: (role: UserRole) => void; // For demo role switching
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  
  if (context !== undefined) {
    return context;
  }

  // Fallback for direct hook usage without provider
  return useAuthState();
}

export function useAuthState(): AuthContextType {
  const [demoUser, setDemoUser] = useState<User | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  // Set user by role (for demo switching)
  const setUserByRole = useCallback((role: UserRole) => {
    if (DEMO_MODE) {
      setDemoUser(DEMO_USERS[role]);
    }
  }, []);

  const {
    data: user,
    error,
    isLoading: swrLoading,
    mutate,
  } = useSWR<User | null>(
    !DEMO_MODE && localStorage.getItem('token') ? '/auth/me' : null,
    async () => {
      const response = await authApi.getCurrentUser();
      if (response.error) throw new Error(response.error);
      return response.data;
    },
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    }
  );

  const isLoading = DEMO_MODE ? demoLoading : swrLoading;
  const currentUser = DEMO_MODE ? demoUser : user;

  const login = useCallback(async (credentials: LoginCredentials) => {
    if (DEMO_MODE) {
      // Default to employee on regular login
      setDemoUser(DEMO_USERS.EMPLOYEE);
      return { success: true };
    }
    const response = await authApi.login(credentials);
    if (response.error) {
      return { success: false, error: response.error };
    }
    if (response.data && 'user' in response.data) {
      await mutate(response.data.user, false);
      return { success: true };
    }
    return { success: false, error: 'Unknown error' };
  }, [mutate]);

  const register = useCallback(async (data: RegisterData) => {
    if (DEMO_MODE) {
      setDemoUser({ ...DEMO_USERS.EMPLOYEE, name: data.name, email: data.email });
      return { success: true };
    }
    const response = await authApi.register(data);
    if (response.error) {
      return { success: false, error: response.error };
    }
    if (response.data) {
      await mutate(response.data.user, false);
      return { success: true };
    }
    return { success: false, error: 'Unknown error' };
  }, [mutate]);

  const logout = useCallback(async () => {
    if (DEMO_MODE) {
      setDemoUser(null);
      return;
    }
    await authApi.logout();
    await mutate(null, false);
  }, [mutate]);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    if (!currentUser?.id) {
      return { success: false, error: 'No user logged in' };
    }
    if (DEMO_MODE) {
      setDemoUser(prev => prev ? { ...prev, ...data } : null);
      return { success: true };
    }
    const response = await usersApi.updateUser(currentUser.id, data);
    if (response.error) {
      return { success: false, error: response.error };
    }
    if (response.data) {
      await mutate(response.data, false);
      return { success: true };
    }
    return { success: false, error: 'Unknown error' };
  }, [mutate, currentUser]);

  const hasRole = useCallback((roles: UserRole | UserRole[]) => {
    if (!currentUser) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(currentUser.role);
  }, [currentUser]);

  const refreshUser = useCallback(async () => {
    await mutate();
  }, [mutate]);

  return {
    user: currentUser ?? null,
    isLoading,
    isAuthenticated: !!currentUser,
    error: error?.message ?? null,
    login,
    register,
    logout,
    updateProfile,
    hasRole,
    refreshUser,
    isDemoMode: DEMO_MODE,
    setUserByRole,
  };
}

export default useAuth;
