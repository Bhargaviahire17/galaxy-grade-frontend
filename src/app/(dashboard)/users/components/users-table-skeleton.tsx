'use client';

import { Skeleton } from '@/components/ui/skeleton';

export function UsersTableSkeleton() {
  return (
    <div className="bg-[#0B1120]/60 border border-[#314158]/40 backdrop-blur-sm rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#314158]/40 bg-[#0F172A]/60">
        <Skeleton className="h-4 w-64 bg-[#1E293B]" />
      </div>
      <div className="divide-y divide-[#314158]/20">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="px-4 py-3 flex items-center gap-4">
            <Skeleton className="h-9 w-9 rounded-full bg-[#1E293B] shrink-0" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-3.5 w-32 bg-[#1E293B]" />
              <Skeleton className="h-3 w-48 bg-[#1E293B]" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full bg-[#1E293B]" />
            <Skeleton className="h-4 w-24 bg-[#1E293B]" />
            <Skeleton className="h-5 w-14 rounded-full bg-[#1E293B]" />
            <Skeleton className="h-7 w-20 bg-[#1E293B]" />
          </div>
        ))}
      </div>
    </div>
  );
}
