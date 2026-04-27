'use client';

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Star, TrendingUp, Zap, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MappedXPData, MappedLevelData, MappedStarsData } from '@/hooks/useEmployeeDashboard';

interface XPProgressSectionProps {
  xp: MappedXPData | null;
  level: MappedLevelData | null;
  stars: MappedStarsData | null;
  isLoading?: boolean;
}

const gradeColors: Record<string, string> = {
  'Nebula': 'from-gray-400 to-gray-600',
  'Comet': 'from-blue-400 to-blue-600',
  'Star': 'from-yellow-400 to-yellow-600',
  'Supernova': 'from-orange-400 to-red-600',
  'Galaxy': 'from-purple-400 to-pink-600',
  'Universe': 'from-cyan-400 via-purple-500 to-pink-500',
};

const gradeIcons: Record<string, string> = {
  'Nebula': '🌫️',
  'Comet': '☄️',
  'Star': '⭐',
  'Supernova': '💥',
  'Galaxy': '🌌',
  'Universe': '✨',
};

export function XPProgressSection({ xp, level, stars, isLoading = false }: XPProgressSectionProps) {
  if (isLoading) {
    return (
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg">
        <CardHeader className="pb-2">
          <div className="h-6 w-32 bg-[#1E293B] rounded animate-pulse" />
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-[#1E293B] animate-pulse" />
            <div className="space-y-2">
              <div className="h-4 w-24 bg-[#1E293B] rounded animate-pulse" />
              <div className="h-8 w-16 bg-[#1E293B] rounded animate-pulse" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 w-full bg-[#1E293B] rounded-full animate-pulse" />
            <div className="flex justify-between">
              <div className="h-3 w-20 bg-[#1E293B] rounded animate-pulse" />
              <div className="h-3 w-20 bg-[#1E293B] rounded animate-pulse" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const grade = level?.grade || 'Nebula';
  const gradeGradient = gradeColors[grade] || 'from-gray-400 to-gray-600';
  const gradeIcon = gradeIcons[grade] || '⭐';
  const currentLevel = level?.currentLevel || 1;
  const totalXP = xp?.totalXP || 0;
  
  // Calculate XP Percentage as requested in STEP 3
  // (xp.currentXP / level.nextLevelXP) * 100
  const currentXP = xp?.currentXP || 0;
  const nextLevelXP = level?.nextLevelXP || 1000;
  const progressPercentage = (currentXP / nextLevelXP) * 100;
  
  const xpToNext = xp?.xpToNextLevel || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
    >
      <Card className="rounded-2xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-lg overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#6366F1]" />
              Level Progress
            </CardTitle>
            <Badge
              className={cn(
                'bg-linear-to-r text-white border-0',
                gradeGradient
              )}
            >
              <span className="mr-1">{gradeIcon}</span>
              {grade}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Level Display */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div 
                className={cn(
                  'flex h-16 w-16 items-center justify-center rounded-full bg-linear-to-br text-white font-bold text-2xl shadow-lg',
                  gradeGradient
                )}
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 400, damping: 10 }}
              >
                {currentLevel}
              </motion.div>
              <div>
                <p className="text-sm text-[#90A1B9]">Current Level</p>
                <p className="text-2xl font-bold text-white font-orbitron">
                  Level {currentLevel}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-[#90A1B9]">Total XP</p>
              <p className="text-2xl font-bold gradient-text">
                {totalXP.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#90A1B9]">Progress to Level {currentLevel + 1}</span>
              <span className="font-medium text-[#6366F1]">{Math.round(progressPercentage)}%</span>
            </div>
            <div className="relative">
              <Progress 
                value={progressPercentage} 
                className="h-4 bg-[#1E293B]"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-[10px] font-medium text-white/80 drop-shadow">
                  {currentXP.toLocaleString()} / {nextLevelXP.toLocaleString()} XP
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-[#62748E]">
              <span>Level {currentLevel}</span>
              <span className="flex items-center gap-1 text-[#7C86FF]">
                <TrendingUp className="h-3 w-3" />
                {xpToNext.toLocaleString()} XP needed
              </span>
              <span>Level {currentLevel + 1}</span>
            </div>
          </div>


          {/* Stars Summary */}
          <div className="grid grid-cols-3 gap-3">
            <motion.div 
              className="flex flex-col items-center p-3 rounded-xl bg-[#1E293B]/50 border border-yellow-500/20"
              whileHover={{ scale: 1.02, borderColor: 'rgba(234, 179, 8, 0.4)' }}
              transition={{ duration: 0.2 }}
            >
              <Star className="h-5 w-5 star-gold mb-1" />
              <span className="text-lg font-bold text-white">{stars?.goldStars || 0}</span>
              <span className="text-xs text-[#90A1B9]">Gold</span>
            </motion.div>
            <motion.div 
              className="flex flex-col items-center p-3 rounded-xl bg-[#1E293B]/50 border border-gray-400/20"
              whileHover={{ scale: 1.02, borderColor: 'rgba(156, 163, 175, 0.4)' }}
              transition={{ duration: 0.2 }}
            >
              <Star className="h-5 w-5 star-silver mb-1" />
              <span className="text-lg font-bold text-white">{stars?.silverStars || 0}</span>
              <span className="text-xs text-[#90A1B9]">Silver</span>
            </motion.div>
            <motion.div 
              className="flex flex-col items-center p-3 rounded-xl bg-[#1E293B]/50 border border-purple-200/20"
              whileHover={{ scale: 1.02, borderColor: 'rgba(233, 213, 255, 0.4)' }}
              transition={{ duration: 0.2 }}
            >
              <Star className="h-5 w-5 star-platinum mb-1" />
              <span className="text-lg font-bold text-white">{stars?.platinumStars || 0}</span>
              <span className="text-xs text-[#90A1B9]">Platinum</span>
            </motion.div>
          </div>

          {/* XP Stats */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-[#6366F1]/10">
                <Zap className="h-4 w-4 text-[#6366F1]" />
              </div>
              <div>
                <p className="text-xs text-[#62748E]">Weekly XP</p>
                <p className="text-sm font-semibold text-white">+{(xp?.weeklyXP || 0).toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-[#C27AFF]/10">
                <Trophy className="h-4 w-4 text-[#C27AFF]" />
              </div>
              <div>
                <p className="text-xs text-[#62748E]">Monthly XP</p>
                <p className="text-sm font-semibold text-white">+{(xp?.monthlyXP || 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default XPProgressSection;
