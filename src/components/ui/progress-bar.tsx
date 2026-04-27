'use client';

import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'gradient' | 'xp';
  className?: string;
}

const sizeConfig = {
  sm: {
    height: 'h-1.5',
    text: 'text-xs',
  },
  md: {
    height: 'h-2.5',
    text: 'text-sm',
  },
  lg: {
    height: 'h-4',
    text: 'text-base',
  },
};

export function ProgressBar({
  value,
  max = 100,
  label,
  showPercentage = true,
  size = 'md',
  variant = 'default',
  className,
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const sizeStyles = sizeConfig[size];

  const getVariantStyles = () => {
    switch (variant) {
      case 'gradient':
        return 'bg-gradient-to-r from-[#6366F1] to-[#C27AFF]';
      case 'xp':
        return 'bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#FCD34D]';
      default:
        return 'bg-[#6366F1]';
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-2">
          {label && (
            <span className={cn('text-[#90A1B9] font-medium', sizeStyles.text)}>
              {label}
            </span>
          )}
          {showPercentage && (
            <span className={cn('text-white font-semibold', sizeStyles.text)}>
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}
      <div
        className={cn(
          'w-full bg-[#1E293B] rounded-full overflow-hidden',
          sizeStyles.height
        )}
      >
        <div
          className={cn(
            'h-full transition-all duration-500 ease-out rounded-full',
            getVariantStyles()
          )}
          style={{ width: `${percentage}%` }}
        >
          {/* Glow effect for gradient variants */}
          {(variant === 'gradient' || variant === 'xp') && (
            <div className="w-full h-full bg-white/20 animate-pulse" />
          )}
        </div>
      </div>
    </div>
  );
}

// XP Progress Bar with level info
interface XPProgressBarProps {
  currentXP: number;
  level: number;
  nextLevelXP: number;
  className?: string;
}

export function XPProgressBar({
  currentXP,
  level,
  nextLevelXP,
  className,
}: XPProgressBarProps) {
  const progress = (currentXP / nextLevelXP) * 100;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-sm text-[#90A1B9]">Level {level}</span>
          <span className="text-xs text-[#62748E]">→</span>
          <span className="text-sm text-[#6366F1] font-medium">Level {level + 1}</span>
        </div>
        <span className="text-sm text-white font-semibold">
          {currentXP.toLocaleString()} / {nextLevelXP.toLocaleString()} XP
        </span>
      </div>
      <ProgressBar
        value={currentXP}
        max={nextLevelXP}
        variant="xp"
        size="lg"
        showPercentage={false}
      />
      <p className="text-xs text-[#62748E]">
        {Math.round(nextLevelXP - currentXP).toLocaleString()} XP needed for next level
      </p>
    </div>
  );
}

export default ProgressBar;
