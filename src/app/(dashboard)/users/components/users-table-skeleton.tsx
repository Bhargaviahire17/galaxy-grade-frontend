'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';

export function UsersTableSkeleton() {
  return (
    <Card className="glass-card">
      <CardContent className="p-6">
        <div className="space-y-4">
          <Skeleton className="h-8 w-full bg-[#1E293B]" />
          <Skeleton className="h-12 w-full bg-[#1E293B]" />
          <Skeleton className="h-12 w-full bg-[#1E293B]" />
          <Skeleton className="h-12 w-full bg-[#1E293B]" />
          <Skeleton className="h-12 w-full bg-[#1E293B]" />
        </div>
      </CardContent>
    </Card>
  );
}
