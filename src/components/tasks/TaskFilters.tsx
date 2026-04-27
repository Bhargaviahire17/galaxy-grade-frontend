'use client';

import { cn } from '@/lib/utils';

type FilterTab = 'all' | 'pending' | 'in_progress' | 'completed';

interface TaskFiltersProps {
  activeTab: FilterTab;
  onChange: (tab: FilterTab) => void;
  counts?: {
    all: number;
    pending: number;
    in_progress: number;
    completed: number;
  };
}

export function TaskFilters({ activeTab, onChange, counts }: TaskFiltersProps) {
  const tabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'completed', label: 'Completed' },
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const count = counts?.[tab.id] ?? 0;

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              'px-5 py-2 rounded-lg text-sm font-medium transition-all duration-300',
              'font-space-grotesk tracking-wide',
              isActive
                ? 'bg-[#6366F1] text-white shadow-[0_4px_20px_rgba(99,102,241,0.4)]'
                : 'bg-[#1E293B]/60 text-[#90A1B9] hover:bg-[#1E293B] hover:text-white border border-[#314158]/50'
            )}
          >
            {tab.label}
            {count > 0 && (
              <span
                className={cn(
                  'ml-2 px-1.5 py-0.5 rounded-full text-xs',
                  isActive ? 'bg-white/20 text-white' : 'bg-[#0B1120] text-[#90A1B9]'
                )}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
