'use client';

import { cn } from '@/lib/utils';
import { CheckSquare, Clock, PlayCircle, CheckCircle2 } from 'lucide-react';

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

const tabs: { id: FilterTab; label: string; icon: typeof CheckSquare }[] = [
  { id: 'all', label: 'All', icon: CheckSquare },
  { id: 'pending', label: 'Pending', icon: Clock },
  { id: 'in_progress', label: 'In Progress', icon: PlayCircle },
  { id: 'completed', label: 'Completed', icon: CheckCircle2 },
];

export function TaskFilters({ activeTab, onChange, counts }: TaskFiltersProps) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-2 overflow-x-auto">
      <div className="flex items-center gap-2 min-w-max">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const count = counts?.[tab.id] ?? 0;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={cn(
                'h-11 px-5 rounded-2xl flex items-center gap-2 transition-all duration-200 whitespace-nowrap',
                isActive
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-lg shadow-[#8B5CF6]/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              )}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{tab.label}</span>
              <span
                className={cn(
                  'min-w-[22px] h-[22px] px-1.5 rounded-full flex items-center justify-center text-[11px] font-semibold',
                  isActive ? 'bg-black/20 text-white' : 'bg-white/10 text-slate-300'
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
