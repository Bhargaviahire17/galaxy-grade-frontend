'use client';

import { mutate } from 'swr';

/**
 * Comprehensive cache invalidation utility for Galaxy Grade
 * Use this after any action that affects user stats (XP, stars, levels, tasks)
 */
export const cacheInvalidation = {
  /**
   * Invalidate all caches after task approval
   * This ensures star counts, XP, and levels are updated immediately
   */
  async afterTaskApproval(): Promise<void> {
    console.log('🔄 Invalidating caches after task approval...');
    
    // Profile cache (contains star counts and XP)
    await mutate('/profile/me');
    
    // Dashboard cache (contains aggregated stats)
    await mutate('/analytics/dashboard/employee');
    
    // Task-related caches
    await mutate(key => typeof key === 'string' && key.startsWith('/tasks'));
    
    // XP and stars caches
    await mutate('/xp/me');
    await mutate('/stars/my-stats');
    await mutate('/levels/my-level');
    
    // Leaderboard cache
    await mutate(key => typeof key === 'string' && key.includes('leaderboard'));
    
    console.log('✅ Cache invalidation complete');
  },

  /**
   * Invalidate caches after star award
   */
  async afterStarAward(): Promise<void> {
    console.log('🔄 Invalidating caches after star award...');
    
    await mutate('/profile/me');
    await mutate('/analytics/dashboard/employee');
    await mutate('/stars/my-stats');
    await mutate(key => typeof key === 'string' && key.includes('leaderboard'));
    
    console.log('✅ Star award cache invalidation complete');
  },

  /**
   * Invalidate caches after XP change
   */
  async afterXPChange(): Promise<void> {
    console.log('🔄 Invalidating caches after XP change...');
    
    await mutate('/profile/me');
    await mutate('/analytics/dashboard/employee');
    await mutate('/xp/me');
    await mutate('/levels/my-level');
    await mutate(key => typeof key === 'string' && key.includes('leaderboard'));
    
    console.log('✅ XP change cache invalidation complete');
  },

  /**
   * Invalidate caches after level up
   */
  async afterLevelUp(): Promise<void> {
    console.log('🔄 Invalidating caches after level up...');
    
    await mutate('/profile/me');
    await mutate('/analytics/dashboard/employee');
    await mutate('/levels/my-level');
    await mutate(key => typeof key === 'string' && key.includes('leaderboard'));
    
    console.log('✅ Level up cache invalidation complete');
  },

  /**
   * Invalidate all user-related caches (nuclear option)
   */
  async invalidateAll(): Promise<void> {
    console.log('🔄 Invalidating ALL user caches...');
    
    // Profile and dashboard
    await mutate('/profile/me');
    await mutate('/analytics/dashboard/employee');
    
    // Stats
    await mutate('/xp/me');
    await mutate('/stars/my-stats');
    await mutate('/levels/my-level');
    await mutate('/tasks/stats');
    
    // Tasks
    await mutate(key => typeof key === 'string' && key.startsWith('/tasks'));
    
    // Analytics and leaderboards
    await mutate(key => typeof key === 'string' && key.includes('analytics'));
    await mutate(key => typeof key === 'string' && key.includes('leaderboard'));
    
    console.log('✅ Complete cache invalidation finished');
  }
};

export default cacheInvalidation;