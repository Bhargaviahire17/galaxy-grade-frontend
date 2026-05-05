'use client';

import { RefreshCw, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

// ─── Error Fallback ───────────────────────────────────────────────────────────

interface ErrorFallbackProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorFallback({ message, onRetry }: ErrorFallbackProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center py-12">
      <AlertCircle className="h-12 w-12 text-[#EF4444]" />
      <p className="text-[#90A1B9] max-w-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366F1] hover:bg-[#5558E3] text-white rounded-lg transition-colors text-sm"
        >
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      )}
    </div>
  );
}

// ─── Generic Loading Skeleton ─────────────────────────────────────────────────

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-24 bg-[#1E293B]/60 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Skeleton className="h-64 bg-[#1E293B]/60 rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 bg-[#1E293B]/60 rounded-xl" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-48 bg-[#1E293B]/60 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

// ─── AsyncBoundary ────────────────────────────────────────────────────────────

/**
 * Enforces the container+content pattern for all async data rendering.
 *
 * Usage:
 * ```tsx
 * <AsyncBoundary loading={loading} error={error} data={data} onRetry={refetch}>
 *   {(safeData) => <MyContent data={safeData} />}
 * </AsyncBoundary>
 * ```
 *
 * - While loading  → renders `skeleton` (or default DashboardSkeleton)
 * - On error       → renders ErrorFallback with retry button
 * - When data null → renders skeleton (handles race conditions)
 * - When data ready → renders children with guaranteed non-null data
 */
interface AsyncBoundaryProps<T> {
  loading: boolean;
  error: string | null;
  data: T | null | undefined;
  onRetry?: () => void;
  skeleton?: React.ReactNode;
  children: (data: T) => React.ReactNode;
}

export function AsyncBoundary<T>({
  loading,
  error,
  data,
  onRetry,
  skeleton,
  children,
}: AsyncBoundaryProps<T>) {
  const skeletonNode = skeleton ?? <DashboardSkeleton />;

  if (loading) return <>{skeletonNode}</>;

  if (error && !data) {
    return <ErrorFallback message={error} onRetry={onRetry} />;
  }

  if (!data) return <>{skeletonNode}</>;

  return <>{children(data)}</>;
}
