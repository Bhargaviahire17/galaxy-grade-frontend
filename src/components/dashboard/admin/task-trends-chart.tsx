'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { TaskTrendData } from '@/services/dashboard.service';

interface TaskTrendsChartProps {
  data: TaskTrendData[];
  isLoading?: boolean;
  className?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0B1120]/95 border border-[#314158]/50 rounded-lg p-3 backdrop-blur-lg shadow-xl">
        <p className="text-sm font-medium text-white mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value} tasks
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function TaskTrendsChart({ data, isLoading, className }: TaskTrendsChartProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-lg">
        <CardHeader>
          <Skeleton className="h-6 w-48 bg-[#1E293B]" />
          <Skeleton className="h-4 w-32 bg-[#1E293B]" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full bg-[#1E293B]" />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white font-[family-name:var(--font-orbitron)]">
            <TrendingUp className="h-5 w-5 text-[#6366F1]" />
            Task Trends
          </CardTitle>
          <CardDescription className="text-[#90A1B9]">
            Task creation and completion over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-[#90A1B9]">
            No data available
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate totals for the summary
  const totalCreated = data.reduce((sum, item) => sum + item.created, 0);
  const totalCompleted = data.reduce((sum, item) => sum + item.completed, 0);
  const completionRate = totalCreated > 0 ? Math.round((totalCompleted / totalCreated) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <Card 
        className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent backdrop-blur-lg overflow-hidden"
        style={{ boxShadow: '0 4px 24px rgba(99,102,241,0.1)' }}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-white font-[family-name:var(--font-orbitron)]">
                <TrendingUp className="h-5 w-5 text-[#6366F1]" />
                Task Trends
              </CardTitle>
              <CardDescription className="text-[#90A1B9] mt-1">
                Task creation and completion over the last 30 days
              </CardDescription>
            </div>
            <div className="flex gap-4 text-right">
              <div>
                <p className="text-xs text-[#62748E]">Created</p>
                <p className="text-lg font-semibold text-[#6366F1]">{totalCreated}</p>
              </div>
              <div>
                <p className="text-xs text-[#62748E]">Completed</p>
                <p className="text-lg font-semibold text-[#22C55E]">{totalCompleted}</p>
              </div>
              <div>
                <p className="text-xs text-[#62748E]">Rate</p>
                <p className="text-lg font-semibold text-[#C27AFF]">{completionRate}%</p>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="createdGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="completedGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke="rgba(49,65,88,0.3)" 
                  vertical={false}
                />
                <XAxis 
                  dataKey="date" 
                  stroke="#62748E"
                  fontSize={12}
                  tickFormatter={(value) => {
                    const date = new Date(value);
                    return `${date.getDate()}/${date.getMonth() + 1}`;
                  }}
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(49,65,88,0.5)' }}
                />
                <YAxis 
                  stroke="#62748E"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: 'rgba(49,65,88,0.5)' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Area
                  type="monotone"
                  dataKey="created"
                  name="Created"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fill="url(#createdGradient)"
                  animationDuration={1000}
                />
                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#22C55E"
                  strokeWidth={2}
                  fill="url(#completedGradient)"
                  animationDuration={1000}
                  animationBegin={200}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
        
        {/* Subtle glow effect */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#6366F1]/5 to-transparent pointer-events-none" />
      </Card>
    </motion.div>
  );
}

export default TaskTrendsChart;
