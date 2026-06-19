/**
 * Centralized Reward System Constants
 * Single source of truth for star types and XP values
 */

export enum StarType {
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM'
}

export const STAR_XP_MAP = {
  [StarType.SILVER]: 50,
  [StarType.GOLD]: 100,
  [StarType.PLATINUM]: 250
} as const;

export const VALID_STAR_TYPES = Object.values(StarType);

export const STAR_DISPLAY_CONFIG = {
  [StarType.SILVER]: {
    label: 'Silver',
    color: '#C0C0C0',
    glow: 'shadow-[0_0_24px_rgba(192,192,192,0.5)]',
    border: 'border-[#C0C0C0]',
    borderDim: 'border-[#C0C0C0]/30',
    bg: 'bg-[#C0C0C0]/10',
  },
  [StarType.GOLD]: {
    label: 'Gold',
    color: '#FFD700',
    glow: 'shadow-[0_0_24px_rgba(255,215,0,0.5)]',
    border: 'border-[#FFD700]',
    borderDim: 'border-[#FFD700]/30',
    bg: 'bg-[#FFD700]/10',
  },
  [StarType.PLATINUM]: {
    label: 'Platinum',
    color: '#E5E4E2',
    glow: 'shadow-[0_0_28px_rgba(229,228,226,0.6)]',
    border: 'border-[#E5E4E2]',
    borderDim: 'border-[#E5E4E2]/30',
    bg: 'bg-[#E5E4E2]/10',
  },
} as const;

export type ValidStarType = keyof typeof STAR_XP_MAP;

/**
 * Validates if a star type is valid
 */
export function isValidStarType(starType: string): starType is ValidStarType {
  return VALID_STAR_TYPES.includes(starType as StarType);
}

/**
 * Gets XP value for a star type with validation
 */
export function getXPForStarType(starType: string): number {
  if (!isValidStarType(starType)) {
    throw new Error(`Invalid star type: ${starType}. Valid types: ${VALID_STAR_TYPES.join(', ')}`);
  }
  return STAR_XP_MAP[starType];
}

/**
 * Gets display configuration for a star type
 */
export function getStarDisplayConfig(starType: string) {
  if (!isValidStarType(starType)) {
    throw new Error(`Invalid star type: ${starType}. Valid types: ${VALID_STAR_TYPES.join(', ')}`);
  }
  return STAR_DISPLAY_CONFIG[starType];
}
