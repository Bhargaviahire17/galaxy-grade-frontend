'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3, Users } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { LevelDistributionData } from '@/services/dashboard.service';

interface LevelDistributionChartProps {
  data: LevelDistributionData[];
  isLoading?: boolean;
  className?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: LevelDistributionData;
  }>;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="bg-[#0B1120]/95 border border-[#314158]/50 rounded-lg p-3 backdrop-blur-lg shadow-xl">
        <p className="text-sm font-semibold text-white mb-1">Level {item.level}</p>
        <p className="text-sm text-[#90A1B9]">Users: {item.count}</p>
        <p className="text-sm text-[#6366F1]">Percentage: {item.percentage}%</p>
      </div>
    );
  }
  return null;
};

const getLevelColor = (level: number): string => {
  const colors: Record<number, string> = {
    1: '#62748E',
    2: '#7C86FF',
    3: '#6366F1',
    4: '#8B5CF6',
    5: '#C27AFF',
    6: '#F59E0B',
    7: '#EC4899',
    8: '#22C55E',
    9: '#10B981',
    10: '#6366F1',
  };
  return colors[level] || '#6366F1';
};

export function LevelDistributionChart({ data, isLoading, className }: LevelDistributionChartProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-lg">
        <CardHeader>
          <Skeleton className="h-6 w-48 bg-[#1E293B]" />
          <Skeleton className="h-4 w-32 bg-[#1E293B]" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[250px] w-full bg-[#1E293B]" />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white font-[family-name:var(--font-orbitron)]">
            <BarChart3 className="h-5 w-5 text-[#7C86FF]" />
            Level Distribution
          </CardTitle>
          <CardDescription className="text-[#90A1B9]">
            User distribution across levels
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] flex items-center justify-center text-[#90A1B9]">
            No data available
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate average level
  const totalUsers = data.reduce((sum, item) => sum + item.count, 0);
  const weightedLevelSum = data.reduce((sum, item) => sum + item.level * item.count, 0);
  const averageLevel = totalUsers > 0 ? (weightedLevelSum / totalUsers).toFixed(1) : '0';

  // Find most common level
  const mostCommonLevel = data.reduce((max, item) => item.count > max.count ? item : max, data[0]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <Card 
        className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent backdrop-blur-lg overflow-hidden"
        style={{ boxShadow: '0 4px 24px rgba(124,134,255,0.1)' }}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-white font-[family-name:var(--font-orbitron)]">
                <BarChart3 className="h-5 w-5 text-[#7C86FF]" />
                Level Distribution
              </CardTitle>
              <CardDescription className="text-[#90A1B9] mt-1">
                User distribution across experience levels
              </CardDescription>
            </div>
            <div className="flex gap-4 text-right">
              <div>
                <p className="text-xs text-[#62748E]">Avg Level</p>
                <p className="text-lg font-semibold text-[#7C86FF]">{averageLevel}</p>
              </div>
              <div>
                <p className="text-xs text-[#62748E]">Most Common</p>
                <p className="text-lg font-semibold text-[#C27AFF]">L{mostCommonLevel.level}</p>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke="rgba(49,65,88,0.3)" 
                  vertical={false}
                />
                <XAxis 
                  dataKey="level" 
                  stroke="#62748E"
                  fontSize={12}
                  tickFormatter={(value) => `L${value}`}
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
                <Bar 
                  dataKey="count" 
                  name="Users"
                  radius={[4, 4, 0, 0]}
                  animationDuration={1000}
                  animationBegin={300}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getLevelColor(entry.level)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Level Legend */}
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {data.slice(0, 5).map((item) => (
              <div 
                key={item.level}
                className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/5 border border-white/10"
              >
                <div 
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: getLevelColor(item.level) }}
                />
                <span className="text-xs text-[#90A1B9]">L{item.level}</span>
                <span className="text-xs text-white font-medium">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </CardContent>
        
        {/* Subtle glow effect */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#7C86FF]/5 to-transparent pointer-events-none" />
      </Card>
    </motion.div>
  );
}

export default LevelDistributionChart;
