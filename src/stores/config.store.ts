import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from '@/stores/auth.store';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StarLimit {
  id: string;
  role: 'LEAD' | 'HEAD' | 'ADMIN' | 'EMPLOYEE';
  starType: 'SILVER' | 'GOLD' | 'PLATINUM';
  limitPerQuarter: number;
  tenantId: string;
}

export interface StarLimitsByRole {
  LEAD: { SILVER: number; GOLD: number; PLATINUM: number };
  HEAD: { SILVER: number; GOLD: number; PLATINUM: number };
}

export interface StarUsageData {
  userId: string;
  name: string;
  email: string;
  role: string;
  platinumUsed: number;
  platinumLimit: number;
  platinumRemaining: number;
  platinumPercentage: number;
  goldUsed: number;
  goldLimit: number;
  goldRemaining: number;
  goldPercentage: number;
  silverUsed: number;
  silverLimit: number;
  silverRemaining: number;
  silverPercentage: number;
  totalUsed: number;
  totalLimit: number;
  remaining: number;
  quarterId?: string;
}

export interface StarXpConfig {
  id: string;
  starType: 'SILVER' | 'GOLD' | 'PLATINUM';
  xpValue: number;
  tenantId: string;
}

export interface LevelConfig {
  id: string;
  level: number;
  name: string;
  xpRequired: number;
  tenantId: string | null;
}

// ─── State Interface ──────────────────────────────────────────────────────────

interface ConfigState {
  // Star Limits
  starLimits: StarLimit[];
  organizedLimits: StarLimitsByRole | null;
  starUsage: StarUsageData[];
  // Star XP
  starXpConfigs: StarXpConfig[];
  // Level Configs
  levelConfigs: LevelConfig[];

  // Loading
  isLoadingLimits: boolean;
  isLoadingUsage: boolean;
  isLoadingXp: boolean;
  isLoadingLevels: boolean;
  isSaving: boolean;

  // Fetch tracking
  hasFetchedLimits: boolean;
  hasFetchedUsage: boolean;
  hasFetchedXp: boolean;
  hasFetchedLevels: boolean;
  lastFetchedQuarterId: string | null;

  // Errors
  limitsError: string | null;
  usageError: string | null;
  xpError: string | null;
  levelsError: string | null;
  saveError: string | null;

  // Actions — Star Limits
  fetchStarLimits: (force?: boolean) => Promise<void>;
  fetchStarUsage: (quarterId?: string, force?: boolean) => Promise<void>;
  updateStarLimits: (payload: { head: { platinum: number; gold: number; silver: number }; lead: { platinum: number; gold: number; silver: number } }) => Promise<boolean>;
  initializeDefaults: () => Promise<boolean>;

  // Actions — Star XP
  fetchStarXpConfigs: (force?: boolean) => Promise<void>;
  updateStarXpConfigs: (payload: { platinum: number; gold: number; silver: number }) => Promise<boolean>;

  // Actions — Level Config
  fetchLevelConfigs: (force?: boolean) => Promise<void>;
  bulkUpsertLevelConfigs: (levels: { level: number; name: string; xpRequired: number }[]) => Promise<boolean>;
  deleteLevelConfig: (id: string) => Promise<boolean>;

  clearErrors: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const transformLimits = (data: any[]): StarLimitsByRole => {
  const result: StarLimitsByRole = {
    LEAD: { SILVER: 0, GOLD: 0, PLATINUM: 0 },
    HEAD: { SILVER: 0, GOLD: 0, PLATINUM: 0 },
  };
  if (!Array.isArray(data)) return result;
  data.forEach((item) => {
    if (item.role === 'HEAD' || item.role === 'LEAD') {
      result[item.role as keyof StarLimitsByRole][item.starType as 'SILVER' | 'GOLD' | 'PLATINUM'] = item.limitPerQuarter;
    }
  });
  return result;
};

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api').replace(/\/api\/?$/, '') + '/api';

const apiFetch = async (url: string, options?: RequestInit) => {
  const token = useAuthStore.getState().token;
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    // GlobalExceptionFilter wraps errors as { success: false, message, statusCode }
    const message = body?.message || body?.data?.message || `HTTP ${response.status}`;
    throw new Error(Array.isArray(message) ? message.join(', ') : message);
  }
  return response.json();
};

// ─── Store ────────────────────────────────────────────────────────────────────

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      starLimits: [],
      organizedLimits: null,
      starUsage: [],
      starXpConfigs: [],
      levelConfigs: [],
      isLoadingLimits: false,
      isLoadingUsage: false,
      isLoadingXp: false,
      isLoadingLevels: false,
      isSaving: false,
      hasFetchedLimits: false,
      hasFetchedUsage: false,
      hasFetchedXp: false,
      hasFetchedLevels: false,
      lastFetchedQuarterId: null,
      limitsError: null,
      usageError: null,
      xpError: null,
      levelsError: null,
      saveError: null,

      // ── Star Limits ──────────────────────────────────────────────────────

      fetchStarLimits: async (force = false) => {
        const { isLoadingLimits, hasFetchedLimits } = get();
        if (isLoadingLimits || (!force && hasFetchedLimits)) return;
        set({ isLoadingLimits: true, limitsError: null });
        try {
          const response = await apiFetch('/config/star-limits');
          // ResponseInterceptor wraps: { success, data: { raw, organized }, timestamp, path }
          const payload = response?.data ?? response;
          let rawLimits: any[] = [];
          let organizedLimits: StarLimitsByRole | null = null;
          if (Array.isArray(payload)) {
            rawLimits = payload;
            organizedLimits = transformLimits(payload);
          } else if (payload?.raw && Array.isArray(payload.raw)) {
            rawLimits = payload.raw;
            // organized from backend uses lowercase keys; normalize to uppercase
            const org = payload.organized || {};
            organizedLimits = {
              HEAD: {
                SILVER: org.HEAD?.silver ?? org.HEAD?.SILVER ?? 0,
                GOLD: org.HEAD?.gold ?? org.HEAD?.GOLD ?? 0,
                PLATINUM: org.HEAD?.platinum ?? org.HEAD?.PLATINUM ?? 0,
              },
              LEAD: {
                SILVER: org.LEAD?.silver ?? org.LEAD?.SILVER ?? 0,
                GOLD: org.LEAD?.gold ?? org.LEAD?.GOLD ?? 0,
                PLATINUM: org.LEAD?.platinum ?? org.LEAD?.PLATINUM ?? 0,
              },
            };
          }
          set({ starLimits: rawLimits, organizedLimits, isLoadingLimits: false, hasFetchedLimits: true });
        } catch (error) {
          set({ limitsError: (error as Error).message, isLoadingLimits: false, hasFetchedLimits: true });
        }
      },

      fetchStarUsage: async (quarterId?: string, force = false) => {
        const { isLoadingUsage, hasFetchedUsage, lastFetchedQuarterId } = get();
        if (isLoadingUsage || (!force && hasFetchedUsage && lastFetchedQuarterId === quarterId)) return;
        set({ isLoadingUsage: true, usageError: null, hasFetchedUsage: false });
        try {
          const url = quarterId ? `/analytics/star-usage?quarterId=${quarterId}` : '/analytics/star-usage';
          const data = await apiFetch(url);
          const usage = data?.data?.data || data?.data?.usage || data?.data || data || [];
          set({ starUsage: Array.isArray(usage) ? usage : [], isLoadingUsage: false, hasFetchedUsage: true, lastFetchedQuarterId: quarterId || null });
        } catch (error) {
          set({ usageError: (error as Error).message, isLoadingUsage: false, hasFetchedUsage: false, lastFetchedQuarterId: quarterId || null });
        }
      },

      updateStarLimits: async (payload) => {
        set({ isSaving: true, saveError: null });
        try {
          await apiFetch('/config/star-limits', { method: 'PUT', body: JSON.stringify(payload) });
          await get().fetchStarLimits(true);
          set({ isSaving: false });
          return true;
        } catch (error) {
          set({ saveError: (error as Error).message, isSaving: false });
          return false;
        }
      },

      initializeDefaults: async () => {
        set({ isSaving: true, saveError: null });
        try {
          await apiFetch('/config/star-limits/initialize', { method: 'POST' });
          await get().fetchStarLimits(true);
          set({ isSaving: false });
          return true;
        } catch (error) {
          set({ saveError: (error as Error).message, isSaving: false });
          return false;
        }
      },

      // ── Star XP ──────────────────────────────────────────────────────────

      fetchStarXpConfigs: async (force = false) => {
        const { isLoadingXp, hasFetchedXp } = get();
        if (isLoadingXp || (!force && hasFetchedXp)) return;
        set({ isLoadingXp: true, xpError: null });
        try {
          const response = await apiFetch('/config/star-xp');
          const payload = response?.data ?? response;
          const configs = payload?.configs ?? [];
          set({ starXpConfigs: Array.isArray(configs) ? configs : [], isLoadingXp: false, hasFetchedXp: true });
        } catch (error) {
          // hasFetchedXp stays false on error so next visit retries
          set({ xpError: (error as Error).message, isLoadingXp: false, hasFetchedXp: false });
        }
      },

      updateStarXpConfigs: async (payload) => {
        set({ isSaving: true, saveError: null });
        try {
          await apiFetch('/config/star-xp', { method: 'PUT', body: JSON.stringify(payload) });
          await get().fetchStarXpConfigs(true);
          set({ isSaving: false });
          return true;
        } catch (error) {
          set({ saveError: (error as Error).message, isSaving: false });
          return false;
        }
      },

      // ── Level Config ─────────────────────────────────────────────────────

      fetchLevelConfigs: async (force = false) => {
        const { isLoadingLevels, hasFetchedLevels } = get();
        if (isLoadingLevels || (!force && hasFetchedLevels)) return;
        set({ isLoadingLevels: true, levelsError: null });
        try {
          const response = await apiFetch('/config/levels');
          const payload = response?.data ?? response;
          const raw = payload?.levels ?? [];
          const levels: LevelConfig[] = Array.isArray(raw)
            ? raw.map(({ id, level, name, xpRequired, tenantId }: any) => ({ id, level, name, xpRequired, tenantId: tenantId ?? null }))
            : [];
          set({ levelConfigs: levels, isLoadingLevels: false, hasFetchedLevels: true });
        } catch (error) {
          // hasFetchedLevels stays false on error so next visit retries
          set({ levelsError: (error as Error).message, isLoadingLevels: false, hasFetchedLevels: false });
        }
      },

      bulkUpsertLevelConfigs: async (levels) => {
        set({ isSaving: true, saveError: null });
        try {
          await apiFetch('/config/levels', { method: 'PUT', body: JSON.stringify({ levels }) });
          await get().fetchLevelConfigs(true);
          set({ isSaving: false });
          return true;
        } catch (error) {
          set({ saveError: (error as Error).message, isSaving: false });
          return false;
        }
      },

      deleteLevelConfig: async (id) => {
        set({ isSaving: true, saveError: null });
        try {
          await apiFetch(`/config/levels/${id}`, { method: 'DELETE' });
          await get().fetchLevelConfigs(true);
          set({ isSaving: false });
          return true;
        } catch (error) {
          set({ saveError: (error as Error).message, isSaving: false });
          return false;
        }
      },

      clearErrors: () => set({ limitsError: null, usageError: null, xpError: null, levelsError: null, saveError: null }),
    }),
    {
      name: 'config-storage',
      partialize: (state) => ({
        starLimits: state.starLimits,
        organizedLimits: state.organizedLimits,
        starXpConfigs: state.starXpConfigs,
        levelConfigs: state.levelConfigs,
      }),
    }
  )
);

export const useConfig = () => {
  const store = useConfigStore();
  return {
    // Star Limits
    starLimits: store.starLimits,
    organizedLimits: store.organizedLimits,
    starUsage: store.starUsage,
    isLoadingLimits: store.isLoadingLimits,
    isLoadingUsage: store.isLoadingUsage,
    isSaving: store.isSaving,
    limitsError: store.limitsError,
    usageError: store.usageError,
    saveError: store.saveError,
    fetchStarLimits: store.fetchStarLimits,
    fetchStarUsage: store.fetchStarUsage,
    updateStarLimits: store.updateStarLimits,
    initializeDefaults: store.initializeDefaults,
    // Star XP
    starXpConfigs: store.starXpConfigs,
    isLoadingXp: store.isLoadingXp,
    xpError: store.xpError,
    fetchStarXpConfigs: store.fetchStarXpConfigs,
    updateStarXpConfigs: store.updateStarXpConfigs,
    // Level Config
    levelConfigs: store.levelConfigs,
    isLoadingLevels: store.isLoadingLevels,
    levelsError: store.levelsError,
    fetchLevelConfigs: store.fetchLevelConfigs,
    bulkUpsertLevelConfigs: store.bulkUpsertLevelConfigs,
    deleteLevelConfig: store.deleteLevelConfig,
    clearErrors: store.clearErrors,
  };
};
