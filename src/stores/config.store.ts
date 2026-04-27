import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface StarLimit {
  id: string;
  role: 'LEAD' | 'HEAD' | 'ADMIN' | 'EMPLOYEE';
  starType: 'SILVER' | 'GOLD' | 'PLATINUM';
  limitPerQuarter: number;
  tenantId: string;
}

export interface StarLimitsByRole {
  LEAD: {
    SILVER: number;
    GOLD: number;
    PLATINUM: number;
  };
  HEAD: {
    SILVER: number;
    GOLD: number;
    PLATINUM: number;
  };
  // Note: ADMIN and EMPLOYEE are excluded from limit configuration
  // Only HEAD and LEAD roles have configurable star limits
}

export interface StarUsageData {
  userId: string;
  name: string;
  email: string;
  role: string;
  // Platinum stats
  platinumUsed: number;
  platinumLimit: number;
  platinumRemaining: number;
  platinumPercentage: number;
  // Gold stats
  goldUsed: number;
  goldLimit: number;
  goldRemaining: number;
  goldPercentage: number;
  // Silver stats
  silverUsed: number;
  silverLimit: number;
  silverRemaining: number;
  silverPercentage: number;
  // Total stats
  totalUsed: number;
  totalLimit: number;
  remaining: number;
  quarterId?: string;
}

interface ConfigState {
  // Star Limits State
  starLimits: StarLimit[];
  organizedLimits: StarLimitsByRole | null;
  starUsage: StarUsageData[];
  
  // Loading States
  isLoadingLimits: boolean;
  isLoadingUsage: boolean;
  isSaving: boolean;
  
  // Fetch Tracking (prevents duplicate calls)
  hasFetchedLimits: boolean;
  hasFetchedUsage: boolean;
  lastFetchedQuarterId: string | null;
  
  // Error States
  limitsError: string | null;
  usageError: string | null;
  saveError: string | null;
  
  // Actions
  fetchStarLimits: (force?: boolean) => Promise<void>;
  fetchStarUsage: (quarterId?: string, force?: boolean) => Promise<void>;
  updateStarLimit: (role: string, starType: string, limit: number) => Promise<boolean>;
  bulkUpdateStarLimits: (limits: { role: string; starType: string; limitPerQuarter: number }[]) => Promise<boolean>;
  initializeDefaults: () => Promise<boolean>;
  clearErrors: () => void;
}

// Transform raw star limits array to organized format
// Only HEAD and LEAD roles have configurable limits
// ADMIN and EMPLOYEE are excluded from limit configuration
const transformLimits = (data: any[]) => {
  const result = {
    LEAD: { SILVER: 0, GOLD: 0, PLATINUM: 0 },
    HEAD: { SILVER: 0, GOLD: 0, PLATINUM: 0 },
  };

  if (!Array.isArray(data)) {
    console.warn('[transformLimits] Expected array, got:', typeof data);
    return result;
  }

  data.forEach((item) => {
    // Only process limits for HEAD and LEAD roles
    if (item.role === 'HEAD' || item.role === 'LEAD') {
      if (result[item.role as keyof typeof result]) {
        result[item.role as keyof typeof result][item.starType as 'SILVER' | 'GOLD' | 'PLATINUM'] = item.limitPerQuarter;
      }
    }
  });

  return result;
};

// API helper
const apiFetch = async (url: string, options?: RequestInit) => {
  const token = localStorage.getItem('auth-storage') 
    ? JSON.parse(localStorage.getItem('auth-storage')!).state?.token 
    : null;
  
  console.log(`[API] ${options?.method || 'GET'} ${url} - Token exists: ${!!token}`);
    
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    console.error(`[API] ${url} failed:`, error);
    throw new Error(error.message || `HTTP ${response.status}`);
  }

  return response.json();
};

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      // Initial State
      starLimits: [],
      organizedLimits: null,
      starUsage: [],
      isLoadingLimits: false,
      isLoadingUsage: false,
      isSaving: false,
      hasFetchedLimits: false,
      hasFetchedUsage: false,
      lastFetchedQuarterId: null,
      limitsError: null,
      usageError: null,
      saveError: null,

      // Fetch Star Limits
      fetchStarLimits: async (force = false) => {
        const { isLoadingLimits, hasFetchedLimits } = get();
        
        // Prevent duplicate requests unless forced
        if (isLoadingLimits) return;
        if (!force && hasFetchedLimits) return;
        
        set({ isLoadingLimits: true, limitsError: null });
        
        try {
          const response = await apiFetch('/config/star-limits');
          console.log('[ConfigStore] fetchStarLimits raw response:', response);
          
          // Unwrap API response: { success, data: { raw, organized }, timestamp, statusCode }
          const payload = response?.data || response;
          console.log('[ConfigStore] Extracted payload:', payload);
          
          let rawLimits: any[] = [];
          let organizedLimits = null;
          
          if (Array.isArray(payload)) {
            // Backend returned plain array - transform it
            console.log('[ConfigStore] Received plain array, transforming...');
            rawLimits = payload;
            organizedLimits = transformLimits(payload);
          } else if (payload?.raw && Array.isArray(payload.raw)) {
            // Backend returned wrapped format { raw, organized }
            console.log('[ConfigStore] Received wrapped format with raw.organized');
            rawLimits = payload.raw;
            organizedLimits = payload.organized || transformLimits(payload.raw);
          } else {
            console.warn('[ConfigStore] Unexpected response format:', payload);
          }
          
          console.log('[ConfigStore] RAW LIMITS:', rawLimits);
          console.log('[ConfigStore] ORGANIZED LIMITS:', organizedLimits);
          
          set({
            starLimits: rawLimits,
            organizedLimits: organizedLimits,
            isLoadingLimits: false,
            hasFetchedLimits: true,
          });
          
          // Auto-initialize if no limits exist
          if (rawLimits.length === 0) {
            console.log('[ConfigStore] No limits found in database');
          }
        } catch (error) {
          console.error('[ConfigStore] fetchStarLimits error:', error);
          set({
            limitsError: (error as Error).message || 'Failed to fetch star limits',
            isLoadingLimits: false,
            hasFetchedLimits: true, // Mark as fetched even on error to prevent loops
          });
        }
      },

      // Fetch Star Usage
      fetchStarUsage: async (quarterId?: string, force = false) => {
        const { isLoadingUsage, hasFetchedUsage, lastFetchedQuarterId } = get();
        
        // Prevent duplicate requests unless forced or quarter changed
        if (isLoadingUsage) return;
        if (!force && hasFetchedUsage && lastFetchedQuarterId === quarterId) return;
        
        set({ isLoadingUsage: true, usageError: null });
        
        try {
          const url = quarterId 
            ? `/analytics/star-usage?quarterId=${quarterId}` 
            : '/analytics/star-usage';
          const data = await apiFetch(url);
          
          // Safely extract array from various API response structures
          const usage = data?.data?.data || data?.data?.usage || data?.data || data || [];
          console.log('Star Usage:', usage);
          
          set({
            starUsage: Array.isArray(usage) ? usage : [],
            isLoadingUsage: false,
            hasFetchedUsage: true,
            lastFetchedQuarterId: quarterId || null,
          });
        } catch (error) {
          set({
            usageError: (error as Error).message || 'Failed to fetch star usage',
            isLoadingUsage: false,
            hasFetchedUsage: true, // Mark as fetched even on error to prevent loops
            lastFetchedQuarterId: quarterId || null,
          });
        }
      },

      // Update Single Star Limit
      updateStarLimit: async (role: string, starType: string, limit: number) => {
        set({ isSaving: true, saveError: null });
        
        try {
          await apiFetch('/config/star-limits', {
            method: 'PUT',
            body: JSON.stringify({
              role,
              starType,
              limitPerQuarter: limit,
            }),
          });
          
          // Refresh limits after update
          await get().fetchStarLimits();
          set({ isSaving: false });
          return true;
        } catch (error) {
          set({
            saveError: (error as Error).message || 'Failed to update star limit',
            isSaving: false,
          });
          return false;
        }
      },

      // Bulk Update Star Limits
      bulkUpdateStarLimits: async (limits) => {
        set({ isSaving: true, saveError: null });
        
        try {
          await apiFetch('/config/star-limits/bulk', {
            method: 'POST',
            body: JSON.stringify({ limits }),
          });
          
          // Refresh limits after update
          await get().fetchStarLimits();
          set({ isSaving: false });
          return true;
        } catch (error) {
          set({
            saveError: (error as Error).message || 'Failed to update star limits',
            isSaving: false,
          });
          return false;
        }
      },

      // Initialize Default Limits
      initializeDefaults: async () => {
        set({ isSaving: true, saveError: null });
        
        try {
          console.log('[ConfigStore] Calling initialize API...');
          const result = await apiFetch('/config/star-limits/initialize', {
            method: 'POST',
          });
          console.log('[ConfigStore] Initialize response:', result);
          
          // Refresh limits after initialization
          console.log('[ConfigStore] Refetching limits after init...');
          await get().fetchStarLimits();
          console.log('[ConfigStore] Refetch complete');
          
          set({ isSaving: false });
          return true;
        } catch (error) {
          console.error('[ConfigStore] initializeDefaults error:', error);
          set({
            saveError: (error as Error).message || 'Failed to initialize defaults',
            isSaving: false,
          });
          return false;
        }
      },

      // Clear Errors
      clearErrors: () => {
        set({
          limitsError: null,
          usageError: null,
          saveError: null,
        });
      },
    }),
    {
      name: 'config-storage',
      partialize: (state) => ({
        starLimits: state.starLimits,
        organizedLimits: state.organizedLimits,
      }),
    }
  )
);

// Hook for components
export const useConfig = () => {
  const store = useConfigStore();
  return {
    // State
    starLimits: store.starLimits,
    organizedLimits: store.organizedLimits,
    starUsage: store.starUsage,
    isLoadingLimits: store.isLoadingLimits,
    isLoadingUsage: store.isLoadingUsage,
    isSaving: store.isSaving,
    limitsError: store.limitsError,
    usageError: store.usageError,
    saveError: store.saveError,
    // Actions
    fetchStarLimits: store.fetchStarLimits,
    fetchStarUsage: store.fetchStarUsage,
    updateStarLimit: store.updateStarLimit,
    bulkUpdateStarLimits: store.bulkUpdateStarLimits,
    initializeDefaults: store.initializeDefaults,
    clearErrors: store.clearErrors,
  };
};
