'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Star, Award } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { StarDistributionData } from '@/services/dashboard.service';

interface StarDistributionChartProps {
  data: StarDistributionData[];
  isLoading?: boolean;
  className?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: StarDistributionData;
  }>;
}

const starColors = {
  silver: '#90A1B9',
  gold: '#F59E0B',
  platinum: '#E5E7EB',
};

const starGradients = {
  silver: ['#90A1B9', '#62748E'],
  gold: ['#F59E0B', '#D97706'],
  platinum: ['#E5E7EB', '#9CA3AF'],
};

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const color = starColors[item.type as keyof typeof starColors];
    return (
      <div className="bg-[#0B1120]/95 border border-[#314158]/50 rounded-lg p-3 backdrop-blur-lg shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <Star className="h-4 w-4" style={{ color }} fill={color} />
          <p className="text-sm font-semibold text-white capitalize">
            {item.type} Stars
          </p>
        </div>
        <p className="text-sm text-[#90A1B9]">Count: {item.count}</p>
        <p className="text-sm" style={{ color }}>Percentage: {item.percentage}%</p>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ payload }: { payload?: Array<{ value: string; color: string; payload: StarDistributionData }> }) => {
  if (!payload) return null;

  return (
    <div className="flex flex-wrap gap-4 justify-center mt-4">
      {payload.map((entry, index) => (
        <div 
          key={index}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10"
        >
          <Star className="h-3 w-3" style={{ color: entry.color }} fill={entry.color} />
          <span className="text-xs text-[#90A1B9] capitalize">{entry.value}</span>
          <span className="text-xs text-white font-medium">{entry.payload.percentage}%</span>
        </div>
      ))}
    </div>
  );
};

export function StarDistributionChart({ data, isLoading, className }: StarDistributionChartProps) {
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
            <Award className="h-5 w-5 text-[#F59E0B]" />
            Star Distribution
          </CardTitle>
          <CardDescription className="text-[#90A1B9]">
            Distribution of star awards by type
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

  // Calculate totals
  const totalStars = data.reduce((sum, item) => sum + item.count, 0);

  // Order: Gold, Silver, Platinum
  const orderedData = [
    data.find(d => d.type === 'gold'),
    data.find(d => d.type === 'silver'),
    data.find(d => d.type === 'platinum'),
  ].filter(Boolean) as StarDistributionData[];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <Card 
        className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent backdrop-blur-lg overflow-hidden"
        style={{ boxShadow: '0 4px 24px rgba(245,158,11,0.1)' }}
      >
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-white font-[family-name:var(--font-orbitron)]">
                <Award className="h-5 w-5 text-[#F59E0B]" />
                Star Distribution
              </CardTitle>
              <CardDescription className="text-[#90A1B9] mt-1">
                Distribution of star awards by type
              </CardDescription>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#62748E]">Total Stars</p>
              <p className="text-lg font-semibold text-[#F59E0B]">{totalStars.toLocaleString()}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <defs>
                  {orderedData.map((entry, index) => {
                    const colors = starGradients[entry.type as keyof typeof starGradients];
                    return (
                      <linearGradient key={`gradient-${index}`} id={`gradient-${entry.type}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={colors[0]} />
                        <stop offset="100%" stopColor={colors[1]} />
                      </linearGradient>
                    );
                  })}
                </defs>
                <Pie
                  data={orderedData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="count"
                  nameKey="type"
                  animationDuration={1000}
                  animationBegin={400}
                >
                  {orderedData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={`url(#gradient-${entry.type})`}
                      stroke="rgba(15,23,42,0.8)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Custom Legend */}
          <div className="mt-2 flex flex-wrap gap-3 justify-center">
            {orderedData.map((item) => (
              <motion.div 
                key={item.type}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.6 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10"
              >
                <Star 
                  className="h-4 w-4" 
                  style={{ color: starColors[item.type as keyof typeof starColors] }} 
                  fill={starColors[item.type as keyof typeof starColors]} 
                />
                <span className="text-xs text-[#90A1B9] capitalize">{item.type}</span>
                <span className="text-xs text-white font-medium">{item.count}</span>
                <span className="text-xs text-[#62748E]">({item.percentage}%)</span>
              </motion.div>
            ))}
          </div>
        </CardContent>
        
        {/* Subtle glow effect */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F59E0B]/5 to-transparent pointer-events-none" />
      </Card>
    </motion.div>
  );
}

export default StarDistributionChart;
