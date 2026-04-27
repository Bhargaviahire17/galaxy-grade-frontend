'use client';

import { cn } from '@/lib/utils';
import { Star } from 'lucide-react';
import type { StarType } from '@/lib/types';

interface StarOptionCardProps {
  type: StarType;
  xp: number;
  isSelected: boolean;
  onClick: () => void;
  remaining?: number;
}

const typeConfig = {
  platinum: {
    label: 'Platinum',
    bgColor: 'bg-[#E0E0E0]/10',
    borderColor: 'border-[#E0E0E0]/30',
    selectedBorder: 'border-[#E0E0E0]',
    iconColor: 'text-[#E0E0E0]',
    glowColor: 'shadow-[#E0E0E0]/20',
  },
  gold: {
    label: 'Gold',
    bgColor: 'bg-[#FFD700]/10',
    borderColor: 'border-[#FFD700]/30',
    selectedBorder: 'border-[#FFD700]',
    iconColor: 'text-[#FFD700]',
    glowColor: 'shadow-[#FFD700]/20',
  },
  silver: {
    label: 'Silver',
    bgColor: 'bg-[#C0C0C0]/10',
    borderColor: 'border-[#C0C0C0]/30',
    selectedBorder: 'border-[#C0C0C0]',
    iconColor: 'text-[#C0C0C0]',
    glowColor: 'shadow-[#C0C0C0]/20',
  },
};

export function StarOptionCard({ type, xp, isSelected, onClick, remaining }: StarOptionCardProps) {
  const config = typeConfig[type];

  return (
    <button
      onClick={onClick}
      disabled={remaining !== undefined && remaining <= 0}
      className={cn(
        'relative flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-300',
        'border-2 bg-[#0B1120]/60 backdrop-blur-sm',
        config.borderColor,
        config.bgColor,
        isSelected && [
          'bg-[#0B1120]/80',
          config.selectedBorder,
          `shadow-[0_0_20px_rgba(255,255,255,0.1)]`,
        ],
        remaining !== undefined && remaining <= 0 && 'opacity-50 cursor-not-allowed',
        'hover:shadow-[0_4px_20px_rgba(99,102,241,0.15)]'
      )}
    >
      <Star
        className={cn(
          'h-8 w-8 mb-2 transition-transform duration-300',
          config.iconColor,
          isSelected && 'scale-110'
        )}
        fill={isSelected ? 'currentColor' : 'none'}
      />
      <span className="text-white font-semibold text-sm font-orbitron">{config.label}</span>
      <span className="text-[#90A1B9] text-xs font-space-grotesk mt-1">{xp} XP</span>
    </button>
  );
}
