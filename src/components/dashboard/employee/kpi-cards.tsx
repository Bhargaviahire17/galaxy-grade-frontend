'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Trophy, 
  Star, 
  Sparkles, 
  Target,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MappedLevelData, MappedXPData, MappedStarsData, MappedTaskStats } from '@/hooks/useEmployeeDashboard';

interface KPICardsProps {
  level: MappedLevelData | null;
  xp: MappedXPData | null;
  stars: MappedStarsData | null;
  stats: MappedTaskStats | null;
  isLoading?: boolean;
}

const gradeIcons: Record<string, string> = {
  'Nebula': '🌫️',
  'Comet': '☄️',
  'Star': '⭐',
  'Supernova': '💥',
  'Galaxy': '🌌',
  'Universe': '✨',
};

const gradeColors: Record<string, string> = {
  'Nebula': 'from-gray-400 to-gray-600',
  'Comet': 'from-blue-400 to-blue-600',
  'Star': 'from-yellow-400 to-yellow-600',
  'Supernova': 'from-orange-400 to-red-600',
  'Galaxy': 'from-purple-400 to-pink-600',
  'Universe': 'from-cyan-400 via-purple-500 to-pink-500',
};

function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  gradient,
  delay,
  isLoading = false,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: { value: number; label: string };
  gradient?: string;
  delay: number;
  isLoading?: boolean;
}) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg overflow-hidden h-[140px]">
        <CardContent className="p-6 h-full">
          <div className="flex items-start justify-between h-full">
            <div className="flex flex-col justify-between h-full flex-1">
              <div>
                <div className="h-4 w-24 bg-[#1E293B] rounded animate-pulse mb-1" />
                <div className="h-8 w-16 bg-[#1E293B] rounded animate-pulse mb-1" />
              </div>
              <div className="mt-auto">
                <div className="h-3 w-20 bg-[#1E293B] rounded animate-pulse" />
              </div>
            </div>
            <div className="h-12 w-12 rounded-xl bg-[#1E293B] animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg overflow-hidden hover:border-white/20 transition-colors group relative h-[140px]">
        <CardContent className="p-6 h-full">
          <div className="flex items-start justify-between h-full">
            <div className="flex flex-col justify-between h-full min-w-0 flex-1">
              <div>
                <p className="text-sm font-medium text-[#90A1B9] mb-1">{title}</p>
                <p className="text-2xl font-bold text-white font-orbitron mb-1">
                  {value}
                </p>
              </div>
              <div className="mt-auto">
                {subtitle && (
                  <div className="text-xs text-[#62748E] truncate">
                    <span>{subtitle}</span>
                  </div>
                )}
                {trend && (
                  <div className="flex items-center gap-1 mt-1">
                    <TrendingUp className="h-3 w-3 text-green-400" />
                    <span className="text-xs text-green-400">
                      +{trend.value} {trend.label}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br',
                gradient || 'from-[#6366F1] to-[#C27AFF]'
              )}
            >
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </CardContent>
        
        {/* Subtle glow effect on hover */}
        <div className="absolute inset-0 bg-linear-to-br from-[#6366F1]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      </Card>
    </motion.div>
  );
}

export function KPICards({ level, xp, stars, stats, isLoading = false }: KPICardsProps) {
  const grade = level?.grade || 'Nebula';
  const gradeIcon = gradeIcons[grade] || '⭐';
  const gradeGradient = gradeColors[grade] || 'from-gray-400 to-gray-600';

  const cards = [
    {
      title: 'Current Level',
      value: level?.currentLevel || 1,
      subtitle: `${gradeIcon} ${grade}`,
      icon: Trophy,
      gradient: gradeGradient,
      delay: 0,
    },
    {
      title: 'Total XP',
      value: (xp?.totalXP || 0).toLocaleString(),
      subtitle: `${xp?.xpToNextLevel || 0} XP to next level`,
      icon: Sparkles,
      gradient: 'from-[#6366F1] to-[#7C86FF]',
      delay: 0.1,
    },
    {
      title: 'Total Stars',
      value: stars?.totalStars || 0,
      subtitle: `${stars?.goldStars || 0}G · ${stars?.silverStars || 0}S · ${stars?.platinumStars || 0}P`,
      icon: Star,
      gradient: 'from-yellow-400 to-orange-500',
      delay: 0.2,
    },
    {
      title: 'Tasks Completed',
      value: stats?.completed || 0,
      subtitle: `${stats?.inProgress || 0} in progress · ${stats?.pending || 0} pending`,
      icon: Target,
      gradient: 'from-green-400 to-emerald-600',
      delay: 0.3,
    },
  ];


  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <KPICard
          key={card.title}
          {...card}
          isLoading={isLoading}
        />
      ))}
    </div>
  );
}

export default KPICards;
