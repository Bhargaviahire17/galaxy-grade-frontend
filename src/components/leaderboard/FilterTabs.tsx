'use client';

import { cn } from '@/lib/utils';

interface FilterTabsProps {
  activeTab: 'all_time' | 'quarter' | 'month';
  onChange: (tab: 'all_time' | 'quarter' | 'month') => void;
}

export function FilterTabs({ activeTab, onChange }: FilterTabsProps) {
  const tabs = [
    { id: 'all_time' as const, label: 'All Time' },
    { id: 'quarter' as const, label: 'This Quarter' },
    { id: 'month' as const, label: 'This Month' },
  ];

  return (
    <div className="flex items-center justify-center gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            'px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300',
            'font-space-grotesk tracking-wide',
            activeTab === tab.id
              ? 'bg-linear-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-[0_4px_20px_rgba(99,102,241,0.4)]'
              : 'bg-[#1E293B]/60 text-[#90A1B9] hover:bg-[#1E293B] hover:text-white border border-[#314158]/50'
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
