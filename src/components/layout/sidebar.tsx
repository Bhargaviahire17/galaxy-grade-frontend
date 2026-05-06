'use client';

import { useRouter } from 'next/navigation';
import { Rocket, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SidebarItem } from './sidebar-item';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';
import { getNavigationByRole, roleDisplayNames, SIDEBAR_SECTIONS, type NavItem } from '@/lib/navigation';
import type { UserRole } from '@/lib/types';

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  // Get role-based navigation and group by sections
  const role = (user?.role || 'employee') as UserRole;
  const navItems = getNavigationByRole(role);

  // Group items by section
  const navigationItems = navItems.filter((item: NavItem) =>
    SIDEBAR_SECTIONS.navigation.includes(item.title)
  );
  const managementItems = navItems.filter((item: NavItem) =>
    SIDEBAR_SECTIONS.management.includes(item.title)
  );
  const systemItems = navItems.filter((item: NavItem) =>
    SIDEBAR_SECTIONS.system.includes(item.title)
  );

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Get user initials for avatar
  const getInitials = (name?: string | null) => {
    if (!name?.trim()) return '?';
    return name
      .trim()
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside
      className={cn(
        'w-64 flex flex-col h-full bg-[#0B1120]/95 backdrop-blur-xl border-r border-[#314158]/30',
        className
      )}
    >
      {/* Brand Section */}
      <div className="flex items-center h-16 px-6 border-b border-[#314158]/30 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-xl bg-linear-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              <Rocket className="h-5 w-5 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white font-orbitron tracking-wider">
              GALAXY GRADE
            </h1>
            <p className="text-[10px] text-[#62748E] uppercase tracking-widest font-space-grotesk">
              Apptware
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {/* NAVIGATION Section */}
        {navigationItems.length > 0 && (
          <div className="space-y-2">
            <h2 className="px-3 text-[10px] font-semibold text-[#62748E] uppercase tracking-[0.15em] font-space-grotesk">
              Navigation
            </h2>
            <nav className="space-y-1">
              {navigationItems.map((item: NavItem) => (
                <SidebarItem
                  key={item.href}
                  title={item.title}
                  href={item.href}
                  icon={item.icon}
                  badge={item.badge}
                />
              ))}
            </nav>
          </div>
        )}

        {/* MANAGEMENT Section */}
        {managementItems.length > 0 && (
          <div className="space-y-2">
            <h2 className="px-3 text-[10px] font-semibold text-[#62748E] uppercase tracking-[0.15em] font-space-grotesk">
              Management
            </h2>
            <nav className="space-y-1">
              {managementItems.map((item: NavItem) => (
                <SidebarItem
                  key={item.href}
                  title={item.title}
                  href={item.href}
                  icon={item.icon}
                  badge={item.badge}
                />
              ))}
            </nav>
          </div>
        )}

        {/* SYSTEM Section */}
        {systemItems.length > 0 && (
          <div className="space-y-2">
            <h2 className="px-3 text-[10px] font-semibold text-[#62748E] uppercase tracking-[0.15em] font-space-grotesk">
              System
            </h2>
            <nav className="space-y-1">
              {systemItems.map((item: NavItem) => (
                <SidebarItem
                  key={item.href}
                  title={item.title}
                  href={item.href}
                  icon={item.icon}
                  badge={item.badge}
                />
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Footer - User Profile */}
      <div className="p-4 border-t border-[#314158]/30">
        {!user ? (
          <div className="flex items-center gap-3 p-2">
            <div className="h-10 w-10 rounded-full bg-[#1E293B] animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 bg-[#1E293B] rounded animate-pulse" />
              <div className="h-2 w-16 bg-[#1E293B] rounded animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#1E293B]/40 transition-colors group">
            <Avatar className="h-10 w-10 border-2 border-[#6366F1]/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <AvatarImage src={user.avatar_url} alt={user.name} />
              <AvatarFallback className="bg-linear-to-br from-[#6366F1] to-[#8B5CF6] text-white text-sm font-bold font-orbitron">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate font-space-grotesk">
                {user.name || user.email}
              </p>
              <p className="text-xs text-[#62748E] font-space-grotesk">
                {roleDisplayNames[user.role]}
              </p>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#62748E] hover:text-white hover:bg-[#6366F1]/20"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}
