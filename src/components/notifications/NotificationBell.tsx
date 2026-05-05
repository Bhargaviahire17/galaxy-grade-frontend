'use client';

import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import { useNotificationsStore } from '@/stores/notifications.store';

export function NotificationBell() {
  const router = useRouter();
  const unreadCount = useNotificationsStore((s) => s.unreadCount);

  return (
    <button
      onClick={() => router.push('/notifications')}
      className="relative p-2 rounded-xl hover:bg-white/5 transition-all duration-200 group"
      aria-label="Notifications"
    >
      <Bell className={`w-5 h-5 transition-colors duration-200 ${
        unreadCount > 0 ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
      }`} />

      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1.5 rounded-full bg-gradient-to-r from-red-500 to-amber-500 text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-red-500/30 animate-in zoom-in duration-200">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}

      {unreadCount > 0 && (
        <span className="absolute inset-0 rounded-xl bg-amber-500/10 blur-sm" />
      )}
    </button>
  );
}
