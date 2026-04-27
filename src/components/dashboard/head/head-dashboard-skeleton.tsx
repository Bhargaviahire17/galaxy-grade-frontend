'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function HeadDashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <Skeleton className="h-16 w-full bg-[#1E293B] rounded-2xl" />
      </motion.div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
          >
            <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24 bg-[#1E293B]" />
                    <Skeleton className="h-10 w-20 bg-[#1E293B]" />
                    <Skeleton className="h-3 w-16 bg-[#1E293B]" />
                  </div>
                  <Skeleton className="h-12 w-12 rounded-xl bg-[#1E293B]" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 + i * 0.1 }}
          >
            <div className="bg-[#0B1120]/60 border border-[#314158]/50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-lg bg-[#1E293B]" />
                <div className="space-y-1">
                  <Skeleton className="h-7 w-14 bg-[#1E293B]" />
                  <Skeleton className="h-3 w-20 bg-[#1E293B]" />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Middle Section: Recent Activity + Stars by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[0.8, 0.9].map((delay, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay }}
          >
            <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
              <CardHeader>
                <Skeleton className="h-6 w-40 bg-[#1E293B]" />
              </CardHeader>
              <CardContent className="space-y-3">
                {[1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-14 w-full bg-[#1E293B] rounded-xl" />
                ))}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Top Explorers */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 1.0 }}
      >
        <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
          <CardHeader>
            <Skeleton className="h-6 w-36 bg-[#1E293B]" />
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-5 w-5 bg-[#1E293B]" />
                <Skeleton className="h-10 w-10 rounded-full bg-[#1E293B]" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-32 bg-[#1E293B]" />
                  <Skeleton className="h-3 w-20 bg-[#1E293B]" />
                </div>
                <Skeleton className="h-6 w-16 bg-[#1E293B] rounded-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default HeadDashboardSkeleton;
