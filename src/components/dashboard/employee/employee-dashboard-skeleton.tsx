'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function EmployeeDashboardSkeleton() {
  return (
    <div className="space-y-6 p-6">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                    <Skeleton className="h-8 w-16 bg-[#1E293B]" />
                    <Skeleton className="h-3 w-20 bg-[#1E293B]" />
                  </div>
                  <Skeleton className="h-12 w-12 rounded-xl bg-[#1E293B]" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* XP Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-32 bg-[#1E293B]" />
                <Skeleton className="h-6 w-20 bg-[#1E293B] rounded-full" />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4">
                <Skeleton className="h-16 w-16 rounded-full bg-[#1E293B]" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24 bg-[#1E293B]" />
                  <Skeleton className="h-8 w-16 bg-[#1E293B]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-24 bg-[#1E293B]" />
                  <Skeleton className="h-4 w-12 bg-[#1E293B]" />
                </div>
                <Skeleton className="h-3 w-full bg-[#1E293B] rounded-full" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-20 bg-[#1E293B] rounded-lg" />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Today's Focus */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
          className="lg:col-span-2"
        >
          <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-32 bg-[#1E293B]" />
                <Skeleton className="h-8 w-24 bg-[#1E293B] rounded-md" />
              </div>
              <Skeleton className="h-4 w-48 bg-[#1E293B]" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-16 w-full bg-[#1E293B] rounded-xl" />
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Task Overview & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.6 }}
        >
          <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
            <CardHeader>
              <Skeleton className="h-6 w-32 bg-[#1E293B]" />
              <Skeleton className="h-4 w-48 bg-[#1E293B]" />
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#1E293B]/30">
                    <Skeleton className="h-10 w-10 rounded-lg bg-[#1E293B]" />
                    <div>
                      <Skeleton className="h-6 w-8 bg-[#1E293B] mb-1" />
                      <Skeleton className="h-3 w-16 bg-[#1E293B]" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.7 }}
        >
          <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
            <CardHeader>
              <Skeleton className="h-6 w-32 bg-[#1E293B]" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Skeleton className="h-10 w-10 rounded-full bg-[#1E293B]" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-full bg-[#1E293B]" />
                      <Skeleton className="h-3 w-24 bg-[#1E293B]" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default EmployeeDashboardSkeleton;
