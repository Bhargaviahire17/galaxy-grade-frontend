'use client';

import { useUsers, ROLE_DISPLAY } from '@/stores/users.store';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FilterDropdown } from '@/components/ui/filter-dropdown';
import { ManagerFilterDropdown } from '@/components/ui/manager-filter-dropdown';
import { Search, X, Users, Crown, Shield, Sparkles, User, Circle } from 'lucide-react';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const ROLE_FILTER_OPTIONS = [
  { value: 'ADMIN' as UserRole, label: 'Admin', icon: <Crown className="h-4 w-4" />, color: 'text-purple-400' },
  { value: 'HEAD' as UserRole, label: 'Head', icon: <Shield className="h-4 w-4" />, color: 'text-blue-400' },
  { value: 'LEAD' as UserRole, label: 'Lead', icon: <Sparkles className="h-4 w-4" />, color: 'text-emerald-400' },
  { value: 'EMPLOYEE' as UserRole, label: 'Employee', icon: <User className="h-4 w-4" />, color: 'text-gray-400' },
];

const STATUS_FILTER_OPTIONS = [
  { value: 'active' as const, label: 'Active', icon: <Circle className="h-2.5 w-2.5 fill-emerald-400 text-emerald-400" />, color: 'text-emerald-400' },
  { value: 'inactive' as const, label: 'Inactive', icon: <Circle className="h-2.5 w-2.5 fill-gray-400 text-gray-400" />, color: 'text-gray-400' },
];

export function UsersFilters() {
  const { filters, setFilters, clearFilters, getManagers, users } = useUsers();
  
  const managers = getManagers();
  const activeFilterCount = [
    filters.search,
    filters.role,
    filters.status && filters.status !== 'all',
    filters.managerId
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <div className="space-y-3">
      {/* Main Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#62748E]" />
          <Input
            placeholder="Search by name or email..."
            value={filters.search || ''}
            onChange={(e) => setFilters({ search: e.target.value })}
            className="pl-10 bg-[#0B1120]/60 border-[#314158]/50 text-white placeholder:text-[#62748E] focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1]/50"
          />
        </div>

        {/* Role Filter */}
        <FilterDropdown<UserRole>
          value={filters.role || null}
          onChange={(role) => setFilters({ role: role || undefined })}
          options={ROLE_FILTER_OPTIONS}
          placeholder="All Roles"
          allLabel="All Roles"
          allIcon={<Shield className="h-4 w-4 text-[#62748E]" />}
          icon={<Shield className="h-4 w-4 text-[#62748E]" />}
          width="min-w-40"
        />

        {/* Status Filter */}
        <FilterDropdown<'active' | 'inactive'>
          value={filters.status === 'all' ? null : filters.status || null}
          onChange={(status) => setFilters({ status: status || 'all' })}
          options={STATUS_FILTER_OPTIONS}
          placeholder="All Status"
          allLabel="All Status"
          allIcon={<Circle className="h-2.5 w-2.5 text-[#62748E]" />}
          icon={<Circle className="h-2.5 w-2.5 text-emerald-400" />}
          width="min-w-40"
        />

        {/* Manager Filter */}
        {managers.length > 0 && (
          <ManagerFilterDropdown
            value={filters.managerId || null}
            onChange={(managerId) => setFilters({ managerId: managerId || undefined })}
            options={managers.map((m) => ({
              id: m.id,
              name: m.name,
              email: m.email,
              role: m.role,
            }))}
            placeholder="All Managers"
            allLabel="All Managers"
            width="min-w-52"
          />
        )}

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="border-[#314158] bg-[#1E293B]/60 text-[#90A1B9] hover:bg-[#1E293B] hover:text-white"
          >
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      <AnimatePresence>
        {hasActiveFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2 flex-wrap"
          >
            <span className="text-xs text-[#62748E]">Active filters:</span>
            {filters.search && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <Badge variant="outline" className="text-xs border-[#314158] bg-[#1E293B]/60 text-[#90A1B9] hover:bg-[#1E293B] cursor-pointer transition-colors">
                  Search: &quot;{filters.search}&quot;
                </Badge>
              </motion.div>
            )}
            {filters.role && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <Badge 
                  variant="outline" 
                  className={cn("text-xs", ROLE_DISPLAY[filters.role].badge)}
                >
                  {ROLE_DISPLAY[filters.role].label}
                </Badge>
              </motion.div>
            )}
            {filters.status && filters.status !== 'all' && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <Badge 
                  variant="outline" 
                  className={cn(
                    "text-xs",
                    filters.status === 'active' 
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                      : "border-red-500/30 bg-red-500/10 text-red-400"
                  )}
                >
                  {filters.status === 'active' ? 'Active' : 'Inactive'}
                </Badge>
              </motion.div>
            )}
            {filters.managerId && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <Badge variant="outline" className="text-xs border-[#314158] bg-[#1E293B]/60 text-[#90A1B9]">
                  {managers.find(m => m.id === filters.managerId)?.name || 'Unknown'}
                </Badge>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#62748E]">
        <span>
          Showing {users.length} user{users.length !== 1 ? 's' : ''}
          {hasActiveFilters && ` (filtered from ${users.length} total)`}
        </span>
      </div>
    </div>
  );
}
