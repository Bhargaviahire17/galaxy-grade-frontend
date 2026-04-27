'use client';

import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface SidebarItemProps {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
  isActive?: boolean;
}

export function SidebarItem({ title, href, icon: Icon, badge, isActive }: SidebarItemProps) {
  const router = useRouter();
  const pathname = usePathname();
  
  const active = isActive ?? (pathname === href || pathname.startsWith(`${href}/`));

  return (
    <button
      onClick={() => router.push(href)}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative',
        'font-space-grotesk',
        active
          ? 'bg-[#6366F1]/15 text-white border border-[#6366F1]/30 shadow-[0_0_20px_rgba(99,102,241,0.15)]'
          : 'text-[#90A1B9] hover:bg-[#1E293B]/60 hover:text-white hover:shadow-[0_0_15px_rgba(99,102,241,0.1)]'
      )}
    >
      {/* Active indicator line */}
      {active && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-[#6366F1] to-[#C27AFF] rounded-r-full" />
      )}
      
      <Icon 
        className={cn(
          'h-4 w-4 shrink-0 transition-colors',
          active ? 'text-[#6366F1]' : 'text-[#62748E] group-hover:text-[#90A1B9]'
        )} 
      />
      
      <span className="flex-1 text-left">{title}</span>
      
      {badge !== undefined && badge > 0 && (
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#6366F1] text-[10px] font-bold text-white shadow-[0_0_8px_rgba(99,102,241,0.5)]">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </button>
  );
}
