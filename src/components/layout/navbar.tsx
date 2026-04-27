'use client';

import { useAuth } from '@/hooks/use-auth';
import { useModalStore } from '@/stores/modal-store';
import { Button } from '@/components/ui/button';
import { Rocket, User } from 'lucide-react';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Navbar() {
  const { user } = useAuth();
  const { openQuickLaunch } = useModalStore();

  // Only admin, head, and lead can see Quick Launch
  const canQuickLaunch = user && ['ADMIN', 'SUPER_ADMIN', 'HEAD', 'LEAD'].includes(user.role);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full',
        'bg-[#0B1120]/80 backdrop-blur-xl',
        ''
      )}
    >
      <div className="flex h-16 items-center justify-between px-6">
        {/* Left - could add breadcrumbs here */}
        <div />

        {/* Right - Actions */}
        <div className="flex items-center gap-3">
          {/* Quick Launch Button - Only for certain roles */}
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
              <Rocket className="h-4 w-4 mr-2" />
              Quick Launch
            </Button>
          )}

          {/* Notifications */}
          <NotificationBell />

          {/* Profile */}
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
