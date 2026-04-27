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
      <Card className={cn('glass-card overflow-hidden', className)}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="h-4 w-24 bg-muted/50 rounded animate-pulse" />
              <div className="h-8 w-16 bg-muted/50 rounded animate-pulse" />
            </div>
            <div className="h-12 w-12 bg-muted/50 rounded-xl animate-pulse" />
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
    <Card className={cn('glass-card overflow-hidden', className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
            {trend && TrendIcon && (
              <div className="flex items-center gap-1">
                <TrendIcon
                  className={cn(
                    'h-4 w-4',
                    trend.value > 0 && 'text-green-500',
                    trend.value < 0 && 'text-red-500',
                    trend.value === 0 && 'text-muted-foreground'
                  )}
                />
                <span
                  className={cn(
                    'text-xs font-medium',
                    trend.value > 0 && 'text-green-500',
                    trend.value < 0 && 'text-red-500',
                    trend.value === 0 && 'text-muted-foreground'
                  )}
                >
                  {trend.value > 0 ? '+' : ''}{trend.value}% {trend.label}
                </span>
              </div>
            )}
          </div>
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-xl',
              styles.iconBg
            )}
          >
            <Icon className={cn('h-6 w-6', styles.iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default StatCard;
