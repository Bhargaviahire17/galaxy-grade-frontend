import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, type LoginResult } from '@/lib/api/auth';
import type { 
  User, 
  UserRole, 
  LoginCredentials, 
  ChangePasswordData,
  FirstLoginPasswordData
} from '@/lib/types';

interface AuthState {
  // State
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  requiresPasswordChange: boolean;
  tempUserId: string | null;
  error: string | null;
  hasHydrated: boolean;
  
  // Actions
  login: (credentials: LoginCredentials) => Promise<{ 
    success: boolean; 
    requiresPasswordChange?: boolean;
    error?: string;
    user?: User;
  }>;
  logout: () => void;
  fetchCurrentUser: () => Promise<void>;
  changePassword: (data: ChangePasswordData) => Promise<{ success: boolean; error?: string }>;
  firstLoginPasswordChange: (data: FirstLoginPasswordData) => Promise<{ 
    success: boolean; 
    error?: string;
    user?: User;
  }>;
  clearError: () => void;
  setHasHydrated: (value: boolean) => void;
  
  // Role check
  hasRole: (roles: UserRole | UserRole[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get): AuthState => ({
      // Initial state
      user: null,
      token: null,
      isLoading: true,
      isAuthenticated: false,
      requiresPasswordChange: false,
      tempUserId: null,
      error: null,
      hasHydrated: false,

      // 🔐 LOGIN - Connects to backend
      login: async (credentials: LoginCredentials) => {
        console.log('🚀 STORE: Starting login process');
        set({ isLoading: true, error: null });
        
        try {
          const response = await authApi.login(credentials);
          console.log('📦 STORE: API response:', response);
          
          if (response.error) {
            console.error('❌ STORE: API returned error:', response.error);
            set({ isLoading: false, error: response.error });
            return { success: false, error: response.error };
          }
          
          if (!response.data) {
            const error = 'Invalid response from server';
            console.error('❌ STORE: No data in response');
            set({ isLoading: false, error });
            return { success: false, error };
          }
          
          // Check if first login response (needs password change)
          const data = response.data as LoginResult;
          if ('userId' in data) {
            set({ 
              isLoading: false,
              requiresPasswordChange: true,
              tempUserId: data.userId,
              isAuthenticated: false,
            });
            return { 
              success: true, 
              requiresPasswordChange: true,
            };
          }
          
          // Normal login success
          const authData = data;
          console.log('✅ STORE: Login successful, setting state:', {
            user: authData.user.email,
            token: authData.access_token?.slice(0, 20) + '...',
            role: authData.user.role
          });

          set({
            user: authData.user,
            token: authData.access_token,
            isAuthenticated: true,
            isLoading: false,
            requiresPasswordChange: false,
            error: null,
          });
          
          console.log('✅ STORE: State updated, returning success');
          return { 
            success: true, 
            user: authData.user,
          };
          
        } catch (error) {
          const errorMessage = (error as Error).message || 'Login failed';
          set({ isLoading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      // 🚪 LOGOUT - Clear local state only (no API call to prevent 401 loops)
      logout: () => {
        // Clear local state immediately without API call
        // API logout is stateless (JWT), so server-side cleanup isn't needed
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          requiresPasswordChange: false,
          tempUserId: null,
          error: null,
          isLoading: false,
        });
      },

      // 👤 FETCH CURRENT USER (for page refresh) - Always resolves loading
      fetchCurrentUser: async () => {
        const token = get().token;
        if (!token) {
          set({ isLoading: false });
          return;
        }
        
        set({ isLoading: true });
        
        try {
          const response = await authApi.getCurrentUser();
          
          if (response.error || !response.data) {
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
              error: response.error || 'Session expired',
            });
            return;
          }

          // Runtime validation: reject malformed user objects before storing
          const data = response.data;
          if (
            typeof data.id !== 'string' || !data.id ||
            typeof data.name !== 'string' || !data.name.trim() ||
            typeof data.email !== 'string' || !data.email ||
            typeof data.role !== 'string' || !data.role
          ) {
            console.error('[fetchCurrentUser] Malformed user payload from /auth/me:', data);
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
              error: 'Invalid session data. Please log in again.',
            });
            return;
          }
          
          const needsPasswordChange = !!(data.isFirstLogin || data.forcePasswordChange);

          set({
            user: data,
            isAuthenticated: true,
            isLoading: false,
            requiresPasswordChange: needsPasswordChange,
            tempUserId: needsPasswordChange ? data.id : null,
            error: null,
          });
        } catch (error) {
          console.error('Failed to fetch current user:', error);
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: 'Failed to restore session',
          });
        }
      },

      // 🔐 CHANGE PASSWORD (logged-in user)
      changePassword: async (data: ChangePasswordData) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await authApi.changePassword(data);
          
          if (response.error) {
            set({ isLoading: false, error: response.error });
            return { success: false, error: response.error };
          }
          
          set({ isLoading: false });
          return { success: true };
        } catch (error) {
          const errorMessage = (error as Error).message || 'Password change failed';
          set({ isLoading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      // 🔐 FIRST LOGIN PASSWORD CHANGE
      firstLoginPasswordChange: async (data: FirstLoginPasswordData) => {
        set({ isLoading: true, error: null });
        
        // Add tempUserId from store state if not provided
        const tempUserId = get().tempUserId;
        const userId = data.userId || tempUserId;
        
        if (!userId) {
          set({ isLoading: false, error: 'User ID not found' });
          return { success: false, error: 'User ID not found' };
        }
        
        const payload: FirstLoginPasswordData = {
          userId,
          newPassword: data.newPassword,
        };
        
        try {
          const response = await authApi.firstLoginPasswordChange(payload);
          
          if (response.error) {
            set({ isLoading: false, error: response.error });
            return { success: false, error: response.error };
          }
          
          // Password change successful - response includes token and user
          if (response.data?.access_token) {
            set({
              token: response.data.access_token,
              user: response.data.user,
              isAuthenticated: true,
              requiresPasswordChange: false,
              tempUserId: null,
              isLoading: false,
            });
            
            return { 
              success: true,
              user: response.data.user,
            };
          }
          
          // Fallback: fetch current user if no token in response
          await get().fetchCurrentUser();
          
          set({
            requiresPasswordChange: false,
            tempUserId: null,
            isLoading: false,
          });
          
          return { 
            success: true,
            user: get().user || undefined,
          };
        } catch (error) {
          const errorMessage = (error as Error).message || 'Password change failed';
          set({ isLoading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
      },

      // 🧹 CLEAR ERROR
      clearError: () => set({ error: null }),

      // 💧 HYDRATION
      setHasHydrated: (value: boolean) => set({ hasHydrated: value, isLoading: false }),

      // 🎭 ROLE CHECK
      hasRole: (roles: UserRole | UserRole[]) => {
        const { user } = get();
        if (!user) return false;
        const roleArray = Array.isArray(roles) ? roles : [roles];
        return roleArray.includes(user.role);
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        console.log('💧 HYDRATION: Storage rehydrated', state);
        if (state) {
          console.log('💧 HYDRATION: User from storage:', state.user);
          console.log('💧 HYDRATION: Token from storage:', state.token ? 'present' : 'null');
          console.log('💧 HYDRATION: isAuthenticated:', state.isAuthenticated);
          state.setHasHydrated(true);
          
          // If we have a token but no user, try to fetch the user
          if (state.token && !state.user) {
            console.log('💧 HYDRATION: Token exists but user is null, fetching user...');
            state.fetchCurrentUser();
          }
        } else {
          console.log('💧 HYDRATION: No state found in storage');
        }
      },
    }
  )
);

// Hook for components - wraps Zustand store
export const useAuth = () => {
  const store = useAuthStore();
  return {
    user: store.user,
    token: store.token,
    isLoading: store.isLoading,
    isAuthenticated: store.isAuthenticated,
    requiresPasswordChange: store.requiresPasswordChange,
    tempUserId: store.tempUserId,
    error: store.error,
    hasHydrated: store.hasHydrated,
    login: store.login,
    logout: store.logout,
    fetchCurrentUser: store.fetchCurrentUser,
    changePassword: store.changePassword,
    firstLoginPasswordChange: store.firstLoginPasswordChange,
    clearError: store.clearError,
    hasRole: store.hasRole,
  };
};

// Debug: Log storage contents
if (typeof window !== 'undefined') {
  const storage = localStorage.getItem('auth-storage');
  console.log('📦 localStorage auth-storage:', storage ? JSON.parse(storage) : 'not found');
}
