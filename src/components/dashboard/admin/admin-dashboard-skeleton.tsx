'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function AdminDashboardSkeleton() {
  return (
    <div className="space-y-6 p-6">
      {/* Header Skeleton */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Skeleton className="h-16 w-full bg-[#1E293B] rounded-2xl" />
      </motion.div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
          >
            <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg overflow-hidden">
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

      {/* Secondary Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 + i * 0.1 }}
          >
            <Card className="rounded-xl border border-white/10 bg-[#0B1120]/60 backdrop-blur-lg">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-lg bg-[#1E293B]" />
                  <div>
                    <Skeleton className="h-8 w-16 bg-[#1E293B] mb-1" />
                    <Skeleton className="h-3 w-20 bg-[#1E293B]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Trends Skeleton */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.8 }}
        >
          <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
            <CardHeader>
              <Skeleton className="h-6 w-48 bg-[#1E293B]" />
              <Skeleton className="h-4 w-32 bg-[#1E293B]" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[300px] w-full bg-[#1E293B]" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Level Distribution Skeleton */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.9 }}
        >
          <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
            <CardHeader>
              <Skeleton className="h-6 w-48 bg-[#1E293B]" />
              <Skeleton className="h-4 w-32 bg-[#1E293B]" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[250px] w-full bg-[#1E293B]" />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Star Distribution Skeleton */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 1.0 }}
        >
          <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
            <CardHeader>
              <Skeleton className="h-6 w-40 bg-[#1E293B]" />
              <Skeleton className="h-4 w-28 bg-[#1E293B]" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[200px] w-full bg-[#1E293B]" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Org Tree Skeleton */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 1.1 }}
          className="lg:col-span-2"
        >
          <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
            <CardHeader>
              <div className="flex justify-between">
                <Skeleton className="h-6 w-40 bg-[#1E293B]" />
                <Skeleton className="h-8 w-24 bg-[#1E293B] rounded-md" />
              </div>
              <Skeleton className="h-4 w-48 bg-[#1E293B]" />
              <div className="flex gap-4 mt-4 pt-4 border-t border-white/10">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Skeleton className="h-6 w-6 rounded-lg bg-[#1E293B]" />
                    <div>
                      <Skeleton className="h-3 w-12 bg-[#1E293B]" />
                      <Skeleton className="h-4 w-8 bg-[#1E293B] mt-1" />
                    </div>
                  </div>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Skeleton className="h-14 w-full bg-[#1E293B] rounded-xl" />
                <Skeleton className="h-14 w-[95%] bg-[#1E293B] rounded-xl ml-6" />
                <Skeleton className="h-14 w-[90%] bg-[#1E293B] rounded-xl ml-6" />
                <Skeleton className="h-14 w-[95%] bg-[#1E293B] rounded-xl" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default AdminDashboardSkeleton;
