'use client';

import { cn } from '@/lib/utils';

interface ProgressBarProps {
  progress: number;
  className?: string;
}

export function ProgressBar({ progress, className }: ProgressBarProps) {
  return (
    <div className={cn('w-full h-2 bg-[#1E293B] rounded-full overflow-hidden', className)}>
      <div
        className="h-full bg-linear-to-r from-[#6366F1] to-[#C27AFF] rounded-full transition-all duration-500 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      />
    </div>
  );
}
