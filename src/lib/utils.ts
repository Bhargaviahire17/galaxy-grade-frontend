import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely parse and validate a date value
 * Returns null if invalid
 */
function parseDateSafe(dateValue?: string | Date | null): Date | null {
  if (!dateValue) return null;
  
  const date = new Date(dateValue);
  
  if (isNaN(date.getTime())) return null;
  
  return date;
}

/**
 * Format date to localized date string (e.g., "Apr 20, 2026")
 * Returns "—" if invalid or missing
 */
export function formatDate(dateValue?: string | Date | null): string {
  const date = parseDateSafe(dateValue);
  
  if (!date) return '—';
  
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format date to localized date + time string (e.g., "Apr 20, 2026, 3:45 PM")
 * Returns "—" if invalid or missing
 */
export function formatDateTime(dateValue?: string | Date | null): string {
  const date = parseDateSafe(dateValue);
  
  if (!date) return '—';
  
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format date to time string (e.g., "3:45 PM")
 * Returns "—" if invalid or missing
 */
export function formatTime(dateValue?: string | Date | null): string {
  const date = parseDateSafe(dateValue);
  
  if (!date) return '—';
  
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format a date to relative time (e.g., "2 hours ago", "just now")
 * Returns "—" if invalid or missing
 */
export function formatDistanceToNow(dateValue?: string | Date | null): string {
  const date = parseDateSafe(dateValue);
  
  if (!date) return '—';
  
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 30) {
    return 'just now';
  }
  
  if (seconds < 60) {
    return `${seconds}s ago`;
  }
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }
  
  const weeks = Math.floor(days / 7);
  if (weeks < 4) {
    return `${weeks}w ago`;
  }
  
  const months = Math.floor(days / 30);
  if (months < 12) {
    return `${months}mo ago`;
  }
  
  const years = Math.floor(days / 365);
  return `${years}y ago`;
}
