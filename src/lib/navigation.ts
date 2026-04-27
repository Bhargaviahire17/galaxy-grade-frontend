import type { UserRole } from '@/lib/types';
import {
  LayoutDashboard,
  Rocket,
  Zap,
  User,
  Shield,
  Users,
  Bell,
  Building2,
  LogOut,
  Command,
  LayoutGrid,
  Globe,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  roles: UserRole[];
  badge?: number;
}

// Role-based navigation configuration as specified
export const NAVIGATION: Record<string, NavItem[]> = {
  SUPER_ADMIN: [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid, roles: ['SUPER_ADMIN'] },
    { title: 'Tenants', href: '/super-admin/tenants', icon: Globe, roles: ['SUPER_ADMIN'] },
    { title: 'My Profile', href: '/profile', icon: User, roles: ['SUPER_ADMIN'] },
    { title: 'System Logs', href: '/logs', icon: Shield, roles: ['SUPER_ADMIN'] },
    { title: 'Notifications', href: '/notifications', icon: Bell, roles: ['SUPER_ADMIN'] },
  ],

  ADMIN: [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN'] },
    { title: 'Constellation', href: '/constellation', icon: Rocket, roles: ['ADMIN'] },
    { title: 'My Profile', href: '/profile', icon: User, roles: ['ADMIN'] },
    { title: 'User Management', href: '/users', icon: Users, roles: ['ADMIN'] },
    { title: 'Organization', href: '/org', icon: Building2, roles: ['ADMIN'] },
    { title: 'Command Center', href: '/command-center', icon: Command, roles: ['ADMIN'] },
    { title: 'Notifications', href: '/notifications', icon: Bell, roles: ['ADMIN'] },
  ],

  HEAD: [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['HEAD'] },
    { title: 'Constellation', href: '/constellation', icon: Rocket, roles: ['HEAD'] },
    { title: 'Quest Log', href: '/quest-log', icon: Zap, roles: ['HEAD']},
    { title: 'My Profile', href: '/profile', icon: User, roles: ['HEAD'] },
    { title: 'Team', href: '/teams', icon: Users, roles: ['HEAD'] },
    { title: 'Organization', href: '/org', icon: Building2, roles: ['HEAD'] },
    { title: 'Notifications', href: '/notifications', icon: Bell, roles: ['HEAD'] },
  ],

  LEAD: [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['LEAD'] },
    { title: 'Constellation', href: '/constellation', icon: Rocket, roles: ['LEAD'] },
    { title: 'Quest Log', href: '/quest-log', icon: Zap, roles: ['LEAD'] },
    { title: 'My Profile', href: '/profile', icon: User, roles: ['LEAD'] },
    { title: 'Team', href: '/teams', icon: Users, roles: ['LEAD'] },
    { title: 'Notifications', href: '/notifications', icon: Bell, roles: ['LEAD'] },
  ],

  EMPLOYEE: [
    { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['EMPLOYEE'] },
    { title: 'Constellation', href: '/constellation', icon: Rocket, roles: ['EMPLOYEE'] },
    { title: 'Quest Log', href: '/quest-log', icon: Zap, roles: ['EMPLOYEE'] },
    { title: 'My Profile', href: '/profile', icon: User, roles: ['EMPLOYEE'] },
    { title: 'Team', href: '/teams', icon: Users, roles: ['EMPLOYEE'] },
    { title: 'Notifications', href: '/notifications', icon: Bell, roles: ['EMPLOYEE'] },
  ],
};

// Helper function to get navigation by role
export function getNavigationByRole(role: UserRole): NavItem[] {
  const roleKey = role.toUpperCase() as keyof typeof NAVIGATION;
  return NAVIGATION[roleKey] || NAVIGATION.EMPLOYEE;
}

// Role display names for UI
export const roleDisplayNames: Record<UserRole, string> = {
  SUPER_ADMIN: 'System Overlord',
  ADMIN: 'Galaxy Controller',
  HEAD: 'Commander',
  LEAD: 'Mission Control',
  EMPLOYEE: 'Voyager',
};

// Role descriptions
export const roleDescriptions: Record<UserRole, string> = {
  SUPER_ADMIN: 'Global system administration and organization management',
  ADMIN: 'Full system access and control',
  HEAD: 'Company-level oversight and analytics',
  LEAD: 'Team management and task assignment',
  EMPLOYEE: 'Task execution and personal growth',
};

// Sidebar sections for grouping
export const SIDEBAR_SECTIONS = {
  navigation: ['Dashboard', 'Constellation', 'Quest Log', 'My Profile', 'Tenants'],
  management: ['User Management', 'Organization', 'Command Center', 'Analytics', 'Team', 'System Logs'],
  system: ['Notifications'],
};

export { LogOut };
