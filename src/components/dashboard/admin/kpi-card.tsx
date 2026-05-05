'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus, type LucideIcon } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'purple';
  className?: string;
  delay?: number;
}

const variantStyles = {
  default: {
    gradient: 'from-white/5 to-white/5',
    iconBg: 'bg-white/10',
    iconColor: 'text-white',
    glowColor: 'rgba(255,255,255,0.1)',
  },
  primary: {
    gradient: 'from-[#6366F1]/20 to-[#7C86FF]/10',
    iconBg: 'bg-[#6366F1]/20',
    iconColor: 'text-[#6366F1]',
    glowColor: 'rgba(99,102,241,0.3)',
  },
  success: {
    gradient: 'from-[#22C55E]/20 to-[#22C55E]/10',
    iconBg: 'bg-[#22C55E]/20',
    iconColor: 'text-[#22C55E]',
    glowColor: 'rgba(34,197,94,0.3)',
  },
  warning: {
    gradient: 'from-[#F59E0B]/20 to-[#F59E0B]/10',
    iconBg: 'bg-[#F59E0B]/20',
    iconColor: 'text-[#F59E0B]',
    glowColor: 'rgba(245,158,11,0.3)',
  },
  purple: {
    gradient: 'from-[#C27AFF]/20 to-[#8B5CF6]/10',
    iconBg: 'bg-[#C27AFF]/20',
    iconColor: 'text-[#C27AFF]',
    glowColor: 'rgba(194,122,255,0.3)',
  },
};

export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
  className,
  delay = 0,
}: KPICardProps) {
  const styles = variantStyles[variant];

  const formatValue = (val: number | string) => {
    if (typeof val === 'number') {
      return val.toLocaleString();
    }
    return val;
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend.value > 0) return TrendingUp;
    if (trend.value < 0) return TrendingDown;
    return Minus;
  };

  const TrendIcon = getTrendIcon();
  const isPositive = trend && trend.value > 0;
  const isNegative = trend && trend.value < 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.1, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ 
        y: -4,
        transition: { duration: 0.2 }
      }}
    >
      <Card
        className={cn(
          'relative overflow-hidden rounded-2xl',
          'bg-[#0B1120]/60 bg-gradient-to-br',
          styles.gradient,
          'border border-[#314158]/40',
          'backdrop-blur-sm',
          'transition-all duration-300',
          'hover:border-[#314158]/80',
          className
        )}
        style={{
          boxShadow: `0 4px 24px ${styles.glowColor}`,
        }}
      >
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-[#90A1B9]">{title}</p>
              <p className="text-3xl font-bold text-white font-[family-name:var(--font-orbitron)]">
                {formatValue(value)}
              </p>
              {subtitle && (
                <p className="text-xs text-[#62748E]">{subtitle}</p>
              )}
              {trend && TrendIcon && (
                <div className="flex items-center gap-1.5 mt-2">
                  <TrendIcon
                    className={cn(
                      'h-4 w-4',
                      isPositive && 'text-[#22C55E]',
                      isNegative && 'text-[#EF4444]',
                      !isPositive && !isNegative && 'text-[#90A1B9]'
                    )}
                  />
                  <span
                    className={cn(
                      'text-xs font-medium',
                      isPositive && 'text-[#22C55E]',
                      isNegative && 'text-[#EF4444]',
                      !isPositive && !isNegative && 'text-[#90A1B9]'
                    )}
                  >
                    {isPositive ? '+' : ''}{trend.value}% {trend.label}
                  </span>
                </div>
              )}
            </div>
            <motion.div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-xl',
                styles.iconBg,
                'backdrop-blur-sm'
              )}
              whileHover={{ 
                scale: 1.1,
                rotate: 5,
                transition: { duration: 0.2 }
              }}
            >
              <Icon className={cn('h-6 w-6', styles.iconColor)} />
            </motion.div>
          </div>
        </CardContent>

        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
      </Card>
    </motion.div>
  );
}

export default KPICard;
