/**
 * @file src/lib/safe-data.ts
 *
 * Central utility for crash-proof API data access.
 *
 * Rules:
 *  1. Every function is pure — no side effects.
 *  2. No `any`. Generics only.
 *  3. Defaults are typed from the shape itself, never hardcoded strings.
 *  4. Use these at the hook boundary, NOT scattered across components.
 */

// ─── Core Primitive ──────────────────────────────────────────────────────────

/**
 * Returns `data` when it is non-null/undefined, otherwise `defaults`.
 *
 * @example
 * const alerts = withDefaults(data?.alerts, EMPTY_ALERTS);
 */
export function withDefaults<T>(data: T | null | undefined, defaults: T): T {
  return data ?? defaults;
}

/**
 * Returns a safe array — never null/undefined, never throws on .length / .map.
 *
 * @example
 * const tasks = safeArray(data?.tasks);
 */
export function safeArray<T>(value: T[] | null | undefined): T[] {
  return Array.isArray(value) ? value : [];
}

/**
 * Returns a safe number — never NaN, never null.
 *
 * @example
 * const count = safeNumber(data?.totalUsers);
 */
export function safeNumber(value: number | null | undefined, fallback = 0): number {
  return typeof value === 'number' && !Number.isNaN(value) ? value : fallback;
}

/**
 * Returns a safe string — never null/undefined.
 */
export function safeString(value: string | null | undefined, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

// ─── Domain Defaults ─────────────────────────────────────────────────────────
// Typed directly from the service interfaces so they stay in sync automatically.

import type {
  Alerts,
  AdminDashboardPayload,
  StarLimitStatus,
  TopPerformer,
  LowActivityUser,
} from '@/services/dashboard.service';

import type {
  EmployeeDashboardResponse,
} from '@/services/employee-dashboard.service';

import type { UnifiedProfileResponse } from '@/services/profile.service';

// Admin dashboard
export const EMPTY_ALERTS: Alerts = {
  usersExceedingLimits: [],
  usersNearLimits: [],
  overdueTasksCount: 0,
  overdueTasks: [],
  inactiveUsersCount: 0,
};

export const EMPTY_ADMIN_DASHBOARD: AdminDashboardPayload = {
  totalUsers: 0,
  roleBreakdown: { admin: 0, head: 0, lead: 0, employee: 0 },
  activeUsers24h: 0,
  inactiveUsers7d: 0,
  inactiveUsers30d: 0,
  starsGivenThisQuarter: 0,
  totalStarsAllowed: 0,
  overdueTasksCount: 0,
  tasksCompleted: 0,
  orgStats: { teams: 0, heads: 0, leads: 0, employees: 0 },
  starLimits: [],
  alerts: EMPTY_ALERTS,
  topPerformers: [],
  lowActivityUsers: [],
  recentActivity: [],
  lastUpdated: new Date().toISOString(),
  quarterInfo: null,
};

// Employee dashboard
export const EMPTY_EMPLOYEE_DASHBOARD: EmployeeDashboardResponse = {
  tasks: [],
  stats: { total: 0, pending: 0, inProgress: 0, submitted: 0, approved: 0, rejected: 0 },
  xp: { total: 0, currentLevel: 1, xpInCurrentLevel: 0, xpToNextLevel: 1000, progressPercentage: 0 },
  stars: { total: 0, silver: 0, gold: 0, platinum: 0 },
  level: { current: 1, grade: 'Nebula', nextLevel: 2 },
  recentTasks: [],
};

// Profile
export const EMPTY_PROFILE_STATS: NonNullable<UnifiedProfileResponse['stats']> = {
  tasks: { total: 0, pending: 0, inProgress: 0, submitted: 0, completed: 0 },
  stars: { totalStars: 0, totalXP: 0, silverStars: 0, goldStars: 0, platinumStars: 0 },
  level: { level: 1, grade: 'Nebula', xp: 0, xpToNext: 1000, progress: 0, nextLevel: 2 },
  taskDetails: { overdue: 0, recentTasks: [] },
};

// ─── Composite Helpers ────────────────────────────────────────────────────────

/**
 * Returns safe alerts from an AdminDashboardPayload.
 * Use this instead of `data.alerts.usersExceedingLimits` directly.
 */
export function safeAlerts(payload: AdminDashboardPayload | null | undefined): Alerts {
  return withDefaults(payload?.alerts, EMPTY_ALERTS);
}

/**
 * Returns safe profile stats from a UnifiedProfileResponse.
 */
export function safeProfileStats(
  response: UnifiedProfileResponse | null | undefined
): NonNullable<UnifiedProfileResponse['stats']> {
  return withDefaults(response?.stats, EMPTY_PROFILE_STATS);
}
