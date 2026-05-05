'use client';

import { useAuth } from '@/hooks/use-auth';
import { useModalStore } from '@/stores/modal-store';
import { usePageHeaderContext } from './page-header-context';
import { Button } from '@/components/ui/button';
import { Rocket, User } from 'lucide-react';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Navbar() {
  const { user } = useAuth();
  const { openQuickLaunch } = useModalStore();
  const { title, description, badge, actions } = usePageHeaderContext();

  const canQuickLaunch = user && ['ADMIN', 'SUPER_ADMIN', 'HEAD', 'LEAD'].includes(user.role);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1120]/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left — Page title injected by active page */}
        <div className="flex items-center gap-3 min-w-0 pl-10 lg:pl-0">
          {title && (
            <>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-white font-orbitron tracking-tight truncate">
                  {title}
                </h1>
                {badge}
              </div>
              {description && (
                <span className="hidden sm:inline text-sm text-[#90A1B9] truncate">{description}</span>
              )}
            </>
          )}
        </div>

        {/* Right — Page actions + persistent controls */}
        <div className="flex items-center gap-3 shrink-0">
          {actions}

          {canQuickLaunch && (
            <Button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openQuickLaunch();
              }}
              className={cn(
                'bg-linear-to-r from-[#6366F1] to-[#8B5CF6]',
                'hover:from-[#5558E0] hover:to-[#7C3AED]',
                'text-white shadow-[0_4px_20px_rgba(99,102,241,0.4)]',
                'hover:shadow-[0_4px_30px_rgba(99,102,241,0.6)]',
                'transition-all duration-300'
              )}
            >
              <Rocket className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Quick Launch</span>
            </Button>
          )}

          <NotificationBell />

          <Link href="/profile">
            <Button
              variant="ghost"
              size="icon"
              className="text-[#90A1B9] hover:text-white hover:bg-[#1E293B]/60"
            >
              <User className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
