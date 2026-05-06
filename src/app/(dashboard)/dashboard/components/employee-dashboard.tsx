'use client';

import { motion } from 'framer-motion';
import { useEmployeeDashboard } from '@/hooks/useEmployeeDashboard';
import { EmployeeDashboardSkeleton } from '@/components/dashboard/employee/employee-dashboard-skeleton';
import { EmployeeDashboardError } from '@/components/dashboard/employee/employee-dashboard-error';
import { KPICards } from '@/components/dashboard/employee/kpi-cards';
import { XPProgressSection } from '@/components/dashboard/employee/xp-progress-section';
import { TodayFocus } from '@/components/dashboard/employee/today-focus';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';

export function EmployeeDashboard() {
  // Wrap hook call in try-catch to catch any runtime errors
  let hookResult;
  try {
    hookResult = useEmployeeDashboard();
  } catch (err) {
    console.error("🚨 EmployeeDashboard hook error:", err);
    return (
      <EmployeeDashboardError
        error={err instanceof Error ? err.message : "Dashboard initialization failed"}
        onRetry={() => window.location.reload()}
      />
    );
  }

  const { data, loading, error, refetch } = hookResult;


  if (loading) {
    return <EmployeeDashboardSkeleton />;
  }

  if (error) {
    return (
      <EmployeeDashboardError
        error={error}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader pageTitle="Dashboard" />

      <div className="space-y-6">
        {/* KPI Cards Row */}
        <KPICards
          level={data.level}
          xp={data.xp}
          stars={data.stars}
          stats={data.stats}
          isLoading={loading}
        />

        {/* Main Content Grid - XP Progress + Today's Focus */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* XP Progress Card */}
          <XPProgressSection
            xp={data.xp}
            level={data.level}
            stars={data.stars}
            isLoading={loading}
          />

          {/* Today's Focus */}
          <div className="lg:col-span-2">
            <TodayFocus
              dueToday={data.todayFocus.dueToday}
              overdue={data.todayFocus.overdue}
              highPriority={data.todayFocus.highPriority}
              isLoading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDashboard;
