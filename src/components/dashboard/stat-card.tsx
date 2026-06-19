'use client';

import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
  variant?: 'default' | 'primary' | 'accent' | 'gold' | 'pink';
  className?: string;
  isLoading?: boolean;
}

const variantStyles = {
  default: {
    iconBg: 'bg-muted',
    iconColor: 'text-muted-foreground',
  },
  primary: {
    iconBg: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  accent: {
    iconBg: 'bg-accent/10',
    iconColor: 'text-accent',
  },
  gold: {
    iconBg: 'bg-[var(--star-gold)]/10',
    iconColor: 'text-[var(--star-gold)]',
  },
  pink: {
    iconBg: 'bg-[var(--galaxy-pink)]/10',
    iconColor: 'text-[var(--galaxy-pink)]',
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
  className,
  isLoading = false,
}: StatCardProps) {
  const styles = variantStyles[variant];

  if (isLoading) {
    return (
      <Card className={cn('rounded-3xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-xl overflow-hidden h-[140px]', className)}>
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

  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend.value > 0) return TrendingUp;
    if (trend.value < 0) return TrendingDown;
    return Minus;
  };

  const TrendIcon = getTrendIcon();

  return (
    <Card className={cn('rounded-3xl border border-white/10 bg-[#0B1120]/80 backdrop-blur-xl overflow-hidden transition-all duration-300 hover:border-primary/40 hover:shadow-[0_0_30px_rgba(99,102,241,0.18)] hover:bg-primary/5 group cursor-default relative h-[140px]', className)}>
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
              {trend && TrendIcon && (
                <div className="flex items-center gap-1 mt-1">
                  <TrendIcon
                    className={cn(
                      'h-3 w-3',
                      trend.value > 0 && 'text-green-400',
                      trend.value < 0 && 'text-red-400',
                      trend.value === 0 && 'text-[#62748E]'
                    )}
                  />
                  <span
                    className={cn(
                      'text-xs',
                      trend.value > 0 && 'text-green-400',
                      trend.value < 0 && 'text-red-400',
                      trend.value === 0 && 'text-[#62748E]'
                    )}
                  >
                    {trend.value > 0 ? '+' : ''}{trend.value}% {trend.label}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br',
              variant === 'primary' && 'from-[#6366F1] to-[#C27AFF]',
              variant === 'accent' && 'from-[#10B981] to-[#34D399]',
              variant === 'gold' && 'from-yellow-400 to-orange-500',
              variant === 'pink' && 'from-[var(--galaxy-pink)] to-[#FF6B9D]',
              !variant || variant === 'default' && 'from-[#6366F1] to-[#C27AFF]'
            )}
          >
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
      
      {/* Subtle glow effect on hover */}
      <div className="absolute inset-0 bg-linear-to-br from-[#6366F1]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </Card>
  );
}

export default StatCard;
